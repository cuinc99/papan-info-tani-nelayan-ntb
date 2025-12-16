import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// WhatsApp numbers for each department
const WHATSAPP_NUMBERS: Record<string, string> = {
  pertanian: process.env.WHATSAPP_PERTANIAN || '6281234560001',
  perikanan: process.env.WHATSAPP_PERIKANAN || '6281234560002',
};

// POST /api/reports - Create a report
router.post('/', async (req, res, next) => {
  try {
    const { type, message, phone } = req.body;

    if (!type || !['pertanian', 'perikanan'].includes(type)) {
      throw new ApiError('Invalid type. Must be pertanian or perikanan', 400);
    }

    if (!message || message.trim().length < 10) {
      throw new ApiError('Message must be at least 10 characters', 400);
    }

    const whatsappNumber = WHATSAPP_NUMBERS[type];

    // Save report to database
    const report = await prisma.report.create({
      data: {
        type,
        message: message.trim(),
        phone: phone || null,
        whatsappNumber,
        whatsappSent: false, // Will be marked true by frontend after WhatsApp opens
      },
    });

    // Generate WhatsApp URL
    const encodedMessage = encodeURIComponent(message.trim());
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

    res.status(201).json({
      success: true,
      data: {
        id: report.id,
        type: report.type,
        whatsappUrl,
        whatsappNumber,
      },
      message: 'Laporan berhasil disimpan',
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/reports/:id/sent - Mark report as sent via WhatsApp
router.patch('/:id/sent', async (req, res, next) => {
  try {
    const report = await prisma.report.update({
      where: { id: req.params.id },
      data: { whatsappSent: true },
    });

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/reports - Get all reports (protected)
router.get('/', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { type, page = '1', limit = '20' } = req.query;

    const where = type ? { type: type as string } : undefined;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.report.count({ where }),
    ]);

    res.json({
      success: true,
      data: reports,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
