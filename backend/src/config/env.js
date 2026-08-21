const required = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 5000),
  get MONGODB_URI() {
    return required('MONGODB_URI');
  },
  get JWT_SECRET() {
    return required('JWT_SECRET');
  },
  get CLOUDINARY_CLOUD_NAME() {
    return process.env.CLOUDINARY_CLOUD_NAME || '';
  },
  get CLOUDINARY_API_KEY() {
    return process.env.CLOUDINARY_API_KEY || '';
  },
  get CLOUDINARY_API_SECRET() {
    return process.env.CLOUDINARY_API_SECRET || '';
  },
  get ROBOFLOW_API_KEY() {
    return process.env.ROBOFLOW_API_KEY || '';
  },
};

module.exports = { env };
