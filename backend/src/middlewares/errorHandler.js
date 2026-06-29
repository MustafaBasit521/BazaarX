import { ZodError } from 'zod';
import { env } from '../config/env.js';

export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;

  if (error instanceof ZodError) {
    return res.status(422).json({
      message: 'Validation failed',
      errors: error.issues
    });
  }

  return res.status(statusCode).json({
    message: error.message || 'Internal server error',
    details: error.details,
    stack: env.nodeEnv === 'production' ? undefined : error.stack
  });
};
