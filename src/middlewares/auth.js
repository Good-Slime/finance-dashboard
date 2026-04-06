import jwt from 'jsonwebtoken';
import userRepository from '../repositories/userRepository.js';
import AppError from '../utils/AppError.js';

export const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return next(new AppError('Invalid or expired token. Please log in again.', 401));
    }
    const user = await userRepository.findById(decoded.id);
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }
    if (user.status === 'inactive') {
      return next(new AppError('Your account has been deactivated.', 403));
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
