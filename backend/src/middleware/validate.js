const isValidObjectId = (value) => /^[0-9a-fA-F]{24}$/.test(String(value || ''));

function requireFields(body, fields) {
  const missing = fields.filter((field) => {
    const value = body[field];
    return value === undefined || value === null || String(value).trim() === '';
  });
  if (missing.length > 0) {
    const error = new Error(`Missing required field(s): ${missing.join(', ')}`);
    error.status = 400;
    error.code = 'validation_error';
    throw error;
  }
}

function requireObjectId(value, label = 'id') {
  if (!isValidObjectId(value)) {
    const error = new Error(`Invalid ${label}`);
    error.status = 400;
    error.code = 'validation_error';
    throw error;
  }
}

function requireMinLength(body, field, min) {
  const value = body[field];
  if (typeof value === 'string' && value.trim().length < min) {
    const error = new Error(`${field} must be at least ${min} characters`);
    error.status = 400;
    error.code = 'validation_error';
    throw error;
  }
}

module.exports = { requireFields, requireObjectId, requireMinLength, isValidObjectId };
