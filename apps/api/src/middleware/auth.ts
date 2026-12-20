import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { isDatabaseConnected } from '../config/db';
import { UserModel } from '../models';

export interface AuthPayload {
  sub: string;
  email: string;
  role: 'student' | 'admin';
}

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
  userRole?: 'student' | 'admin';
}

export interface JwtSecrets {
  accessSecret: string;
  refreshSecret: string;
  accessExpiresIn: string;
  refreshExpiresIn: string;
}

export function signTokens(payload: AuthPayload, secrets: JwtSecrets) {
  const accessToken = jwt.sign(payload, secrets.accessSecret, {
    expiresIn: secrets.accessExpiresIn as jwt.SignOptions['expiresIn'],
  });
  const refreshToken = jwt.sign(
    { ...payload, jti: crypto.randomUUID() },
    secrets.refreshSecret,
    {
      expiresIn: secrets.refreshExpiresIn as jwt.SignOptions['expiresIn'],
    }
  );
  return { accessToken, refreshToken };
}

export function createAuthMiddleware(secrets: JwtSecrets) {
  const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      return;
    }
    const token = header.slice(7).trim();
    try {
      const decoded = jwt.verify(token, secrets.accessSecret) as AuthPayload;
      req.userId = decoded.sub;
      req.userEmail = decoded.email;
      req.userRole = decoded.role;
      next();
    } catch {
      res.status(401).json({ code: 'INVALID_TOKEN', message: 'Session expired or invalid token.' });
    }
  };

  const optionalAuth = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(header.slice(7).trim(), secrets.accessSecret) as AuthPayload;
        req.userId = decoded.sub;
        req.userEmail = decoded.email;
        req.userRole = decoded.role;
      } catch {
        // Proceed as guest if token invalid
      }
    }
    next();
  };

  const requireAdmin = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.userId) {
      res.status(401).json({ code: 'UNAUTHORIZED', message: 'Authentication required.' });
      return;
    }
    if (req.userRole !== 'admin') {
      res.status(403).json({ code: 'FORBIDDEN', message: 'Administrator access required.' });
      return;
    }
    if (isDatabaseConnected()) {
      const user = await UserModel.findById(req.userId).select('role status').lean();
      if (!user || user.role !== 'admin') {
        res.status(403).json({ code: 'FORBIDDEN', message: 'Administrator access required.' });
        return;
      }
      if (user.status === 'suspended') {
        res.status(403).json({ code: 'ACCOUNT_SUSPENDED', message: 'Account is suspended.' });
        return;
      }
    }
    next();
  };

  return { requireAuth, optionalAuth, requireAdmin };
}
