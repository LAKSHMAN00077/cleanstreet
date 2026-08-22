const { hashPassword, comparePassword } = require('../password');

describe('password helpers', () => {
  it('hashPassword rejects passwords shorter than 8 characters', async () => {
    await expect(hashPassword('short')).rejects.toThrow('Password must be at least 8 characters');
  });

  it('produces hashes that comparePassword verifies', async () => {
    const hash = await hashPassword('longenough1');
    expect(hash).not.toBe('longenough1');
    await expect(comparePassword(hash, 'longenough1')).resolves.toBe(true);
    await expect(comparePassword(hash, 'wrongpassword')).resolves.toBe(false);
  });
});
