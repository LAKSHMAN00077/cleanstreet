import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Register from '../Register';

const registerMock = vi.fn();

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    register: registerMock,
    loading: false,
    error: null,
    user: null,
  }),
}));

function renderRegister() {
  return render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  );
}

describe('Register page', () => {
  beforeEach(() => {
    registerMock.mockReset();
  });

  it('renders name, email and password fields', () => {
    renderRegister();
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
  });

  it('calls register with the entered details on submit', async () => {
    const user = userEvent.setup();
    registerMock.mockResolvedValue({ id: 'u1' });
    renderRegister();

    await user.type(screen.getByLabelText(/name/i), 'Ada Lovelace');
    await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'longenough1');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(registerMock).toHaveBeenCalledWith({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'longenough1',
    });
  });

  it('blocks submission when the password is under 8 characters', async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText(/name/i), 'Ada Lovelace');
    await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'short');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(registerMock).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must be at least 8 characters'
    );
  });

  it('shows a link to the login page', () => {
    renderRegister();
    expect(screen.getByRole('link', { name: /log in/i })).toHaveAttribute('href', '/login');
  });
});
