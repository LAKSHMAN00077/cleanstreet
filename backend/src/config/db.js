const mongoose = require('mongoose');
const logger = require('../utils/logger');
const { env } = require('./env');

async function connectDatabase(uri = env.MONGODB_URI) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  logger.info('mongodb_connected', { host: mongoose.connection.host });
  return mongoose.connection;
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('mongodb_disconnected');
  }
}

module.exports = { connectDatabase, disconnectDatabase };
