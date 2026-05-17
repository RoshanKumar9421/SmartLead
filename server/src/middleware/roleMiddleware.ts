import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import { sendResponse } from '../utils/apiResponse';
import { UserRole } from '../types';

export const authorize = (roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendResponse(
        res,
        403,
        false,
        'User role not authorized to access this route'
      );
    }
    next();
  };
};
