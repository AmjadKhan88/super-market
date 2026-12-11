import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  return next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let errors = err.errors;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Each image must be 5 MB or smaller'
        : err.code === 'LIMIT_FILE_COUNT'
          ? 'You can upload up to 6 images at a time'
          : err.message;
  }

  if (err instanceof ZodError) {
    statusCode = 400;
    message = err.issues[0]?.message || 'Invalid request';
    errors = err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
  }

  if (err.code === '23505') {
    statusCode = 409;
    message = 'That value is already in use. Please try a different one.';
  }

  if (err.code === '23503') {
    statusCode = 409;
    message = 'That record is still referenced by other data and cannot be changed.';
  }

  if (err.code === '23514' || err.code === '23502') {
    statusCode = 400;
    message = 'That value is not allowed.';
  }

  if (err.code === '22P02') {
    statusCode = 400;
    message = 'Invalid identifier or value.';
  }

  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors?.length ? { errors } : {}),
    ...(env.isProduction ? {} : { stack: err.stack }),
  });
}
