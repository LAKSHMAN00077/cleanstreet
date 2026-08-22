const bcrypt = require('bcryptjs');

/**
 * Hash a plaintext password with bcrypt.
 * @param {string} plain
 * @returns {Promise<string>}
 */
async function hashPassword(plain) {
  if (!plain || plain.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }
  return bcrypt.hash(plain, 10);
}

/**
 * Compare a plaintext password against a stored hash.
 * @param {string} hash
 * @param {string} plain
 * @returns {Promise<boolean>}
 */
async function comparePassword(hash, plain) {
  return bcrypt.compare(plain, hash);
}

module.exports = { hashPassword, comparePassword };
