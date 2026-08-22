import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Sidebar from '../Sidebar';

function renderSidebar(props = {}) {
  return render(
    <MemoryRouter>
      <Sidebar user={{ name: 'Ada' }} onLogout={vi.fn()} {...props} />
    </MemoryRouter>
  );
}

describe('Sidebar', () => {
  it('shows the signed-in user and navigation links', () => {
    renderSidebar();
    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My reports' })).toHaveAttribute(
      'href',
      '/dashboard'
    );
    expect(screen.getByRole('link', { name: 'New report' })).toHaveAttribute(
      'href',
      '/dashboard/new'
    );
  });

  it('calls onLogout when the log out button is clicked', async () => {
    const user = userEvent.setup();
    const onLogout = vi.fn();
    renderSidebar({ onLogout });

    await user.click(screen.getByRole('button', { name: /log out/i }));

    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
