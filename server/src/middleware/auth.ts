import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { ApiError } from './errorHandler';

const prisma = new PrismaClient();

export interface AuthRequest extends Request {
  admin?: {
    id: string;
    username: string;
    role: string;
  };
}

export async function authMiddleware(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError('Unauthorized - No token provided', 401);
    }

    const token = authHeader.split(' ')[1];
    const hashedToken = require('crypto').createHash('sha256').update(token).digest('hex');

    const admin = await prisma.admin.findFirst({
      where: {
        apiToken: hashedToken,
        tokenExpiresAt: { gt: new Date() },
      },
    });

    if (!admin) {
      throw new ApiError('Unauthorized - Invalid or expired token', 401);
    }

    req.admin = {
      id: admin.id,
      username: admin.username,
      role: admin.role,
    };

    next();
  } catch (error) {
    next(error);
  }
}
