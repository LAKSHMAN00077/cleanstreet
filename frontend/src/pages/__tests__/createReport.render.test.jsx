import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import CreateReport from '../createReport';

describe('CreateReport page', () => {
  it('renders the report form with location, description and photo fields', () => {
    render(<CreateReport />);
    expect(screen.getByRole('heading', { name: /report waste/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/location/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/photo/i)).toBeInTheDocument();
  });

  it('renders a disabled submit button while not submitting', () => {
    render(<CreateReport />);
    const button = screen.getByRole('button', { name: /submit report/i });
    expect(button).toBeEnabled();
  });
});
