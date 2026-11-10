import type { Request, Response, NextFunction } from 'express';

export type UserRole = 'super_admin' | 'manager' | 'cashier' | 'storekeeper';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // Demo fallback: default to super_admin user
    req.user = {
      id: 'usr-admin',
      name: 'Executive Owner',
      email: 'owner@auraluxe.com',
      role: 'super_admin',
    };
    return next();
  }

  // Simulated valid JWT token decoded
  req.user = {
    id: 'usr-admin',
    name: 'Executive Owner',
    email: 'owner@auraluxe.com',
    role: 'super_admin',
  };
  next();
};

export const requireRoles = (allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access Denied. Role '${req.user?.role || 'Guest'}' lacks permission for this operation.`,
      });
    }
    next();
  };
};
