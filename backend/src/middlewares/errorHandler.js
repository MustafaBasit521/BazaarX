import { ZodError } from 'zod';
import { env } from '../config/env.js';

export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (error, req, res, next) => {
  const isMulterLimit = error.code === 'LIMIT_FILE_SIZE';
  const isMulterFileError = error.message?.startsWith('Only JPG');
  const statusCode = isMulterLimit ? 413 : isMulterFileError ? 422 : error.statusCode || 500;

  if (error instanceof ZodError) {
    return res.status(422).json({
      message: error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join(', '),
      errors: error.issues
    });
  }

  return res.status(statusCode).json({
    message: isMulterLimit ? 'Image file is too large' : error.message || 'Internal server error',
    details: error.details,
    stack: env.nodeEnv === 'production' ? undefined : error.stack
  });
};
