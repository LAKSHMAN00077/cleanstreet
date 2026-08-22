import { afterEach, describe, expect, it, vi, beforeEach } from 'vitest';
import { uploadReportImage } from '../cloudinary';

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

describe('uploadReportImage', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME = 'test-cloud';
    import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET = 'test-preset';
  });

  afterEach(() => {
    delete import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    delete import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  });

  it('throws upload_not_configured when env vars are missing', async () => {
    delete import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const file = new File(['x'], 'dump.jpg', { type: 'image/jpeg' });

    await expect(uploadReportImage(file)).rejects.toMatchObject({
      code: 'upload_not_configured',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('posts to cloudinary with the file and preset, returning the secure url', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ secure_url: 'https://res.cloudinary.com/test-cloud/img.jpg' }),
    });
    const file = new File(['x'], 'dump.jpg', { type: 'image/jpeg' });

    const url = await uploadReportImage(file);

    expect(url).toBe('https://res.cloudinary.com/test-cloud/img.jpg');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.cloudinary.com/v1_1/test-cloud/image/upload',
      expect.objectContaining({ method: 'POST' })
    );
    const body = fetchMock.mock.calls[0][1].body;
    expect(body.get('file')).toBe(file);
    expect(body.get('upload_preset')).toBe('test-preset');
  });

  it('throws when cloudinary responds with a non-ok status', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401 });
    const file = new File(['x'], 'dump.jpg', { type: 'image/jpeg' });

    await expect(uploadReportImage(file)).rejects.toThrow(/status 401/);
  });

  it('rethrows network failures after logging them', async () => {
    fetchMock.mockRejectedValue(new TypeError('network down'));
    const file = new File(['x'], 'dump.jpg', { type: 'image/jpeg' });
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(uploadReportImage(file)).rejects.toThrow('network down');
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
