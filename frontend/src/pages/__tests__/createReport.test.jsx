import { describe, expect, it } from 'vitest';
import { isReportFormValid, validateReportForm } from '../../lib/validation';

const validForm = {
  location: 'Main St & 5th Ave, next to the bus stop',
  description: 'Two large garbage bags of household waste dumped beside the sidewalk bin.',
  image: { name: 'dump.jpg' },
};

describe('validateReportForm', () => {
  it('flags a missing location', () => {
    const errors = validateReportForm({ ...validForm, location: '' });
    expect(errors.location).toBe('Location is required');
  });

  it('flags a whitespace-only location', () => {
    const errors = validateReportForm({ ...validForm, location: '   ' });
    expect(errors.location).toBe('Location is required');
  });

  it('flags a description shorter than 20 characters', () => {
    const errors = validateReportForm({ ...validForm, description: 'Too short' });
    expect(errors.description).toMatch(/at least 20 characters/);
  });

  it('does not flag a description of exactly 20 characters', () => {
    const errors = validateReportForm({
      ...validForm,
      description: 'x'.repeat(20),
    });
    expect(errors.description).toBeUndefined();
  });

  it('flags a missing image', () => {
    const errors = validateReportForm({ ...validForm, image: null });
    expect(errors.image).toBe('A photo of the waste is required');
  });

  it('returns no errors for a fully valid submission', () => {
    expect(validateReportForm(validForm)).toEqual({});
  });

  it('reports a valid form through isReportFormValid', () => {
    expect(isReportFormValid(validForm)).toBe(true);
  });

  it('reports an invalid form through isReportFormValid', () => {
    expect(isReportFormValid({ ...validForm, image: null })).toBe(false);
  });
});
