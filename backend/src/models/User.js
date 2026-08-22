const mongoose = require('mongoose');
const { comparePassword } = require('../utils/password');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

userSchema.path('email').validate((value) => EMAIL_RE.test(value), 'Invalid email address');

userSchema.methods.matchesPassword = function matchesPassword(plain) {
  return comparePassword(this.passwordHash, plain);
};

module.exports = mongoose.model('User', userSchema);
