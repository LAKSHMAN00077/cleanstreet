import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReportsTable from '../ReportsTable';

const reports = [
  {
    _id: 'r1',
    title: 'Dumped bags',
    location: 'Main St',
    status: 'pending',
    reportedBy: { email: 'ada@example.com' },
  },
  {
    _id: 'r2',
    title: 'Mattress dump',
    location: 'Elm St',
    status: 'resolved',
    reportedBy: null,
  },
];

describe('ReportsTable', () => {
  it('shows an empty state when there are no reports', () => {
    render(<ReportsTable reports={[]} onStatusChange={vi.fn()} />);
    expect(screen.getByText(/no reports yet/i)).toBeInTheDocument();
  });

  it('renders one row per report with a status selector', () => {
    render(<ReportsTable reports={reports} onStatusChange={vi.fn()} />);

    expect(screen.getByText('Dumped bags')).toBeInTheDocument();
    expect(screen.getByText('ada@example.com')).toBeInTheDocument();
    expect(screen.getByText('Mattress dump')).toBeInTheDocument();
    expect(screen.getByText(/unknown/i)).toBeInTheDocument();
    expect(screen.getAllByRole('combobox')).toHaveLength(2);
  });

  it('calls onStatusChange when a status is selected', async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn().mockResolvedValue();
    render(<ReportsTable reports={reports} onStatusChange={onStatusChange} />);

    await user.selectOptions(screen.getAllByRole('combobox')[0], 'resolved');

    expect(onStatusChange).toHaveBeenCalledWith(reports[0], 'resolved');
  });

  it('does not crash when onStatusChange rejects', async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onStatusChange = vi.fn().mockRejectedValue({ response: { status: 500 } });
    render(<ReportsTable reports={[reports[0]]} onStatusChange={onStatusChange} />);

    await user.selectOptions(screen.getByRole('combobox'), 'rejected');

    expect(onStatusChange).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
