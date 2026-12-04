export class AppError extends Error {
  constructor(statusCode, code, message, errors = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
  }

  static badRequest(message, code = 'VALIDATION_ERROR', errors = []) {
    return new AppError(400, code, message, errors);
  }

  static unprocessable(message, errors = []) {
    return new AppError(422, 'VALIDATION_ERROR', message, errors);
  }

  static unauthorized(message = 'Authentication required', code = 'UNAUTHORIZED') {
    return new AppError(401, code, message);
  }

  static forbidden(message = 'Forbidden', code = 'FORBIDDEN') {
    return new AppError(403, code, message);
  }

  static notFound(message = 'Resource not found', code = 'NOT_FOUND') {
    return new AppError(404, code, message);
  }

  static conflict(message, code = 'CONFLICT') {
    return new AppError(409, code, message);
  }

  static rateLimited(message = 'Too many requests', code = 'RATE_LIMITED') {
    return new AppError(429, code, message);
  }
}
