import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { ApiError } from '../middleware/errorHandler';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// POST /api/auth/login - Login with PIN
router.post('/login', async (req, res, next) => {
  try {
    const { pin, username = 'admin' } = req.body;

    if (!pin) {
      throw new ApiError('PIN is required', 400);
    }

    const admin = await prisma.admin.findUnique({
      where: { username },
    });

    if (!admin) {
      throw new ApiError('Admin not found', 404);
    }

    const isValid = await bcrypt.compare(pin, admin.pinHash);
    if (!isValid) {
      throw new ApiError('Invalid PIN', 401);
    }

    // Generate token
    const token = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        apiToken: hashedToken,
        tokenExpiresAt: expiresAt,
      },
    });

    res.json({
      success: true,
      data: {
        token,
        expiresAt: expiresAt.toISOString(),
        admin: {
          id: admin.id,
          username: admin.username,
          role: admin.role,
        },
      },
      message: 'Login berhasil',
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/logout - Logout
router.post('/logout', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (req.admin) {
      await prisma.admin.update({
        where: { id: req.admin.id },
        data: {
          apiToken: null,
          tokenExpiresAt: null,
        },
      });
    }

    res.json({
      success: true,
      message: 'Logout berhasil',
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me - Get current admin
router.get('/me', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    res.json({
      success: true,
      data: req.admin,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
