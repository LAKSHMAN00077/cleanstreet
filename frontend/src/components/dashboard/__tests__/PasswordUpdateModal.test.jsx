import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PasswordUpdateModal from '../PasswordUpdateModal';

const patchMock = vi.fn();

vi.mock('../../../lib/api', () => ({
  api: { patch: (...args) => patchMock(...args) },
}));

describe('PasswordUpdateModal', () => {
  beforeEach(() => {
    patchMock.mockReset();
  });

  it('renders nothing when closed', () => {
    const { container } = render(<PasswordUpdateModal open={false} onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('rejects short passwords without calling the API', async () => {
    const user = userEvent.setup();
    render(<PasswordUpdateModal open onClose={vi.fn()} />);

    await user.type(screen.getByLabelText(/new password/i), 'short');
    await user.click(screen.getByRole('button', { name: /save/i }));

    expect(patchMock).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveTextContent(
      /at least 8 characters/i
    );
  });

  it('submits a valid password and shows success', async () => {
    const user = userEvent.setup();
    patchMock.mockResolvedValue({});
    render(<PasswordUpdateModal open onClose={vi.fn()} />);

    await user.type(screen.getByLabelText(/new password/i), 'longenough1');
    await user.click(screen.getByRole('button', { name: /save/i }));

    await screen.findByText('Password updated');
    expect(patchMock).toHaveBeenCalledWith('/auth/password', {
      currentPassword: 'longenough1',
      newPassword: 'longenough1',
    });
  });
});
