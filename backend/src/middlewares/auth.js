import { ACCOUNT_STATUS } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';
import { verifyJwt } from '../utils/crypto.js';

export function createAuthMiddleware({ config, userRepo }) {
  function resolveUserFromHeader(req) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return { error: AppError.unauthorized('Missing Bearer access token') };
    }
    const token = header.slice(7).trim();
    const payload = verifyJwt(token, config.jwtSecret);
    if (!payload || !payload.sub) {
      return { error: AppError.unauthorized('Invalid or expired access token') };
    }

    const user = userRepo.findById(payload.sub);
    if (!user) {
      return { error: AppError.unauthorized('Account not found') };
    }

    if (user.account_status !== ACCOUNT_STATUS.ACTIVE) {
      return {
        error: AppError.forbidden(
          `Account is ${user.account_status.replace('_', ' ')}`,
          'ACCOUNT_SUSPENDED'
        ),
      };
    }

    if (payload.tokenVersion !== user.token_version) {
      return { error: AppError.unauthorized('Session has been revoked') };
    }

    return { user };
  }

  function authenticate(req, _res, next) {
    const result = resolveUserFromHeader(req);
    if (result.error) {
      return next(result.error);
    }
    req.user = result.user;
    return next();
  }

  function optionalAuthenticate(req, _res, next) {
    if (!req.headers.authorization) {
      return next();
    }
    const result = resolveUserFromHeader(req);
    if (result.error) {
      return next(result.error);
    }
    req.user = result.user;
    return next();
  }

  function requireRole(...roles) {
    const allowed = new Set(roles);
    return (req, _res, next) => {
      if (!req.user) {
        return next(AppError.unauthorized());
      }
      if (!allowed.has(req.user.role)) {
        return next(AppError.forbidden('Insufficient role permissions'));
      }
      return next();
    };
  }

  function requireTrustLevel(minLevel) {
    return (req, _res, next) => {
      if (!req.user) {
        return next(AppError.unauthorized());
      }
      if (req.user.role === 'admin') {
        return next();
      }
      if (req.user.trust_level < minLevel) {
        return next(
          AppError.forbidden(
            `Trust Level ${minLevel} required for this action`,
            'TRUST_LEVEL_REQUIRED'
          )
        );
      }
      return next();
    };
  }

  return {
    authenticate,
    optionalAuthenticate,
    requireRole,
    requireTrustLevel,
  };
}
