import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// GET /api/prices - Get current price info
router.get('/', async (_req, res, next) => {
  try {
    const priceInfo = await prisma.priceInfo.findFirst({
      orderBy: { updatedAt: 'desc' },
    });

    if (!priceInfo) {
      return res.json({
        success: true,
        data: {
          hpp: 0,
          tengkulak: 0,
          updatedAt: 'Belum ada data',
        },
      });
    }

    // Format updatedAt to month year
    const updatedAt = priceInfo.updatedAt.toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    });

    res.json({
      success: true,
      data: {
        id: priceInfo.id,
        hpp: priceInfo.hpp,
        tengkulak: priceInfo.tengkulak,
        updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/prices - Update price info (protected)
router.put('/', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { hpp, tengkulak } = req.body;

    if (typeof hpp !== 'number' || typeof tengkulak !== 'number') {
      throw new ApiError('hpp and tengkulak must be numbers', 400);
    }

    if (hpp < 0 || tengkulak < 0) {
      throw new ApiError('Prices cannot be negative', 400);
    }

    // Upsert - create if not exists, update if exists
    const priceInfo = await prisma.priceInfo.upsert({
      where: { id: 1 },
      update: { hpp, tengkulak },
      create: { hpp, tengkulak },
    });

    const updatedAt = priceInfo.updatedAt.toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    });

    res.json({
      success: true,
      data: { ...priceInfo, updatedAt },
      message: 'Harga berhasil diperbarui',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
