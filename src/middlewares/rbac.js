import AppError from '../utils/AppError.js';

const ROLE_LEVELS = { viewer: 1, analyst: 2, admin: 3 };

export const restrictTo = (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. This action requires one of the following roles: ${roles.join(', ')}`,
          403
        )
      );
    }
    next();
  };

export const requiresAtLeast = (minRole) =>
  (req, _res, next) => {
    const userLevel = ROLE_LEVELS[req.user.role] ?? 0;
    const minLevel  = ROLE_LEVELS[minRole]       ?? 99;

    if (userLevel < minLevel) {
      return next(
        new AppError(
          `Access denied. A minimum role of '${minRole}' is required.`,
          403
        )
      );
    }
    next();
  };
