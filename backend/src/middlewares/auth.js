import { ApiError } from '../utils/apiError.js';
import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

export const requireAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;

    if (!token) {
      throw new ApiError(401, 'Authentication token is required');
    }

    const payload = verifyToken(token);
    const user = await User.findById(payload.sub).select('-password');

    if (!user || user.status !== 'active') {
      throw new ApiError(401, 'User is not authorized');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error.statusCode ? error : new ApiError(401, 'Invalid or expired token'));
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;

    if (!token) return next();

    const payload = verifyToken(token);
    const user = await User.findById(payload.sub).select('-password');
    if (user && user.status === 'active') req.user = user;

    next();
  } catch (error) {
    next();
  }
};

export const requireRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission for this action'));
  }

  next();
};
