import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Home from '../Home';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from '../../context/AuthContext';

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );
}

describe('Home page', () => {
  it('shows sign-up actions for signed-out visitors', () => {
    useAuth.mockReturnValue({ user: null });
    renderHome();

    expect(screen.getByRole('link', { name: /get started/i })).toHaveAttribute(
      'href',
      '/register'
    );
    expect(screen.getByRole('link', { name: /log in/i })).toHaveAttribute('href', '/login');
  });

  it('shows dashboard actions for signed-in users', () => {
    useAuth.mockReturnValue({ user: { id: 'u1' } });
    renderHome();

    expect(screen.getByRole('link', { name: /go to dashboard/i })).toHaveAttribute(
      'href',
      '/dashboard'
    );
    expect(screen.queryByRole('link', { name: /get started/i })).not.toBeInTheDocument();
  });
});
