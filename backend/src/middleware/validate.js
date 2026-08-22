const { z } = require('zod');

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'must be a valid id');

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const reportSchema = z.object({
  title: z.string().trim().min(4).max(120),
  description: z.string().trim().min(20).max(2000),
  location: z.string().trim().min(1).max(200),
  imageUrl: z.string().url(),
});

const reportStatusSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'resolved', 'rejected']),
});

const resetPasswordSchema = z.object({
  newPassword: z.string().min(8).max(128),
});

/**
 * Create an Error carrying an HTTP status and machine-readable code.
 * @param {number} status
 * @param {string} code
 * @param {string} message
 * @returns {Error & { status: number, code: string, details?: unknown }}
 */
function httpError(status, code, message) {
  const error = /** @type {any} */ (new Error(message));
  error.status = status;
  error.code = code;
  return error;
}

function validationError(message, details) {
  const error = httpError(400, 'validation_error', message);
  if (details) {
    error.details = details;
  }
  return error;
}

function parse(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw validationError(
      `${firstIssue.path.join('.') || 'body'}: ${firstIssue.message}`,
      result.error.flatten()
    );
  }
  return result.data;
}

function requireObjectId(value, label = 'id') {
  const result = objectIdSchema.safeParse(value);
  if (!result.success) {
    throw validationError(`Invalid ${label}`);
  }
  return value;
}

module.exports = {
  registerSchema,
  loginSchema,
  reportSchema,
  reportStatusSchema,
  resetPasswordSchema,
  parse,
  requireObjectId,
  httpError,
};
