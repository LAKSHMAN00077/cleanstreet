import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import DeleteAccountModal from '../DeleteAccountModal';

const deleteMock = vi.fn();

vi.mock('../../../lib/api', () => ({
  api: { delete: (...args) => deleteMock(...args) },
}));

function renderModal(props = {}) {
  return render(
    <MemoryRouter>
      <DeleteAccountModal open onClose={vi.fn()} {...props} />
    </MemoryRouter>
  );
}

describe('DeleteAccountModal', () => {
  beforeEach(() => {
    deleteMock.mockReset();
  });

  it('keeps the delete button disabled until DELETE is typed', async () => {
    const user = userEvent.setup();
    renderModal();

    const button = screen.getByRole('button', { name: /delete my account/i });
    expect(button).toBeDisabled();

    await user.type(screen.getByLabelText(/type delete to confirm/i), 'DELETE');
    expect(button).toBeEnabled();
  });

  it('deletes the account and calls onDeleted after confirmation', async () => {
    const user = userEvent.setup();
    const onDeleted = vi.fn();
    deleteMock.mockResolvedValue({});
    renderModal({ onDeleted });

    await user.type(screen.getByLabelText(/type delete to confirm/i), 'DELETE');
    await user.click(screen.getByRole('button', { name: /delete my account/i }));

    expect(deleteMock).toHaveBeenCalledWith('/users/me');
    await vi.waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
  });

  it('shows the API error message when deletion fails', async () => {
    const user = userEvent.setup();
    deleteMock.mockRejectedValue({ response: { status: 500, data: { message: 'Server error' } } });
    renderModal();

    await user.type(screen.getByLabelText(/type delete to confirm/i), 'DELETE');
    await user.click(screen.getByRole('button', { name: /delete my account/i }));

    expect(await screen.findByText('Server error')).toBeInTheDocument();
  });
});
