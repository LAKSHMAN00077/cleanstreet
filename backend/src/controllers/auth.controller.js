const User = require('../models/User');
const logger = require('../utils/logger');
const { signToken } = require('../utils/tokens');
const { hashPassword, comparePassword } = require('../utils/password');
const { registerSchema, loginSchema, parse, httpError } = require('../middleware/validate');

async function handleRegister(req, res, next) {
  try {
    const data = parse(registerSchema, req.body);

    const existing = await User.findOne({ email: data.email });
    if (existing) {
      throw httpError(409, 'conflict', 'An account with this email already exists');
    }

    const passwordHash = await hashPassword(data.password);
    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    logger.info({ userId: user._id.toString() }, 'user_registered');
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
    const data = parse(loginSchema, req.body);
    const user = await User.findOne({ email: data.email });
    if (!user || !(await comparePassword(user.passwordHash, data.password))) {
      throw httpError(401, 'unauthorized', 'Invalid email or password');
    }
    logger.info({ userId: user._id.toString() }, 'user_login');
    return res.json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { handleRegister, handleLogin };
