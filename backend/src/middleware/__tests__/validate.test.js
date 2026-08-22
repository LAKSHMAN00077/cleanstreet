const {
  registerSchema,
  reportSchema,
  reportStatusSchema,
  resetPasswordSchema,
  parse,
  requireObjectId,
} = require('../validate');

function expectValidationError(fn) {
  try {
    fn();
    throw new Error('expected parse to throw');
  } catch (err) {
    expect(err.status).toBe(400);
    expect(err.code).toBe('validation_error');
    return err;
  }
}

describe('registerSchema', () => {
  it('accepts a valid registration payload', () => {
    const data = parse(registerSchema, {
      name: 'Ada',
      email: 'ADA@Example.com',
      password: 'longenough1',
    });
    expect(data.email).toBe('ada@example.com');
  });

  it('rejects passwords shorter than 8 characters', () => {
    expectValidationError(() =>
      parse(registerSchema, { name: 'Ada', email: 'a@b.com', password: 'short' })
    );
  });

  it('rejects malformed emails', () => {
    expectValidationError(() =>
      parse(registerSchema, { name: 'Ada', email: 'not-an-email', password: 'longenough1' })
    );
  });
});

describe('reportSchema', () => {
  const validReport = {
    title: 'Dumped garbage bags',
    description: 'Two large bags of household waste left beside the public bin overnight.',
    location: 'Main St & 5th Ave',
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
  };

  it('accepts a valid report', () => {
    expect(parse(reportSchema, validReport)).toEqual(validReport);
  });

  it('rejects descriptions shorter than 20 characters', () => {
    expectValidationError(() =>
      parse(reportSchema, { ...validReport, description: 'Too short' })
    );
  });

  it('rejects non-URL image values', () => {
    expectValidationError(() => parse(reportSchema, { ...validReport, imageUrl: 'not-a-url' }));
  });
});

describe('reportStatusSchema', () => {
  it('accepts every allowed status', () => {
    for (const status of ['pending', 'in_progress', 'resolved', 'rejected']) {
      expect(parse(reportStatusSchema, { status })).toEqual({ status });
    }
  });

  it('rejects unknown statuses', () => {
    expectValidationError(() => parse(reportStatusSchema, { status: 'archived' }));
  });
});

describe('resetPasswordSchema', () => {
  it('accepts an 8+ character password', () => {
    expect(parse(resetPasswordSchema, { newPassword: 'longenough1' })).toEqual({
      newPassword: 'longenough1',
    });
  });

  it('rejects short passwords', () => {
    expectValidationError(() => parse(resetPasswordSchema, { newPassword: 'short' }));
  });
});

describe('requireObjectId', () => {
  it('accepts a 24 character hex id', () => {
    expect(requireObjectId('a'.repeat(24), 'report id')).toBe('a'.repeat(24));
  });

  it('throws a 400 validation error for malformed ids', () => {
    expectValidationError(() => requireObjectId('not-an-id', 'report id'));
  });
});
