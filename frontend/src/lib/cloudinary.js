import { logger } from './logger';

function uploadConfig() {
  return {
    cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
    uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
  };
}

export async function uploadReportImage(file) {
  const { cloudName, uploadPreset } = uploadConfig();
  if (!cloudName || !uploadPreset) {
    const error = /** @type {any} */ (
      new Error(
        'Image upload is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.'
      )
    );
    error.code = 'upload_not_configured';
    throw error;
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      throw new Error(`Image upload failed with status ${response.status}`);
    }
    const data = await response.json();
    return data.secure_url;
  } catch (err) {
    logger.error('cloudinary_upload_failed', { reason: err.message });
    throw err;
  }
}
