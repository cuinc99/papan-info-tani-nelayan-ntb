import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /api/ports - Get all ports
router.get('/', async (_req, res, next) => {
  try {
    const ports = await prisma.port.findMany({
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: ports });
  } catch (error) {
    next(error);
  }
});

// GET /api/ports/:id - Get port by ID
router.get('/:id', async (req, res, next) => {
  try {
    const port = await prisma.port.findUnique({
      where: { id: req.params.id },
      include: { iceVendors: true },
    });
    if (!port) {
      return res.status(404).json({ success: false, error: { message: 'Port not found' } });
    }
    res.json({ success: true, data: port });
  } catch (error) {
    next(error);
  }
});

export default router;
