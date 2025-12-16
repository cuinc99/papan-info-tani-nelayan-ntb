import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /api/locations - Get all locations
router.get('/', async (_req, res, next) => {
  try {
    const locations = await prisma.location.findMany({
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: locations });
  } catch (error) {
    next(error);
  }
});

// GET /api/locations/:id - Get location by ID
router.get('/:id', async (req, res, next) => {
  try {
    const location = await prisma.location.findUnique({
      where: { id: req.params.id },
      include: { warehouses: true },
    });
    if (!location) {
      return res.status(404).json({ success: false, error: { message: 'Location not found' } });
    }
    res.json({ success: true, data: location });
  } catch (error) {
    next(error);
  }
});

export default router;
