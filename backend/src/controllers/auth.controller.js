const User = require('../models/User');
const logger = require('../utils/logger');
const { signToken } = require('../utils/tokens');
const { requireFields, requireMinLength } = require('../middleware/validate');

async function handleRegister(req, res, next) {
  try {
    requireFields(req.body, ['name', 'email', 'password']);
    requireMinLength(req.body, 'password', 8);

    const existing = await User.findOne({ email: req.body.email.toLowerCase().trim() });
    if (existing) {
      const error = new Error('An account with this email already exists');
      error.status = 409;
      error.code = 'conflict';
      throw error;
    }

    const passwordHash = await User.hashPassword(req.body.password);
    const user = await User.create({
      name: req.body.name.trim(),
      email: req.body.email.toLowerCase().trim(),
      passwordHash,
    });

    logger.info('user_registered', { userId: user._id.toString() });
    return res.status(201).json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return next(err);
  }
}

async function handleLogin(req, res, next) {
  try {
    requireFields(req.body, ['email', 'password']);
    const user = await User.findOne({ email: req.body.email.toLowerCase().trim() });
    if (!user || !(await user.comparePassword(req.body.password))) {
      const error = new Error('Invalid email or password');
      error.status = 401;
      error.code = 'unauthorized';
      throw error;
    }
    logger.info('user_login', { userId: user._id.toString() });
    return res.json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { handleRegister, handleLogin };
