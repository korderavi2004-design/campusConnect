import { logger } from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, res, next) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function createErrorHandler(isProd) {
  return (err, req, res, _next) => {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        code: err.code,
        errors: err.errors || [],
      });
    }

    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({
        success: false,
        message: 'Invalid JSON request body',
        code: 'VALIDATION_ERROR',
        errors: [],
      });
    }

    if (err && err.type === 'entity.too.large') {
      return res.status(413).json({
        success: false,
        message: 'Request payload too large',
        code: 'VALIDATION_ERROR',
        errors: [],
      });
    }

    logger.error('unhandled_error', {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      errorName: err?.name,
      errorMessage: err?.message,
      ...(isProd ? {} : { stack: err?.stack }),
    });

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
      errors: [],
    });
  };
}
