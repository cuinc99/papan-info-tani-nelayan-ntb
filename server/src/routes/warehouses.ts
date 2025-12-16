import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Helper to format updatedAt
function formatUpdatedAt(date: Date): string {
  return date.toLocaleTimeString('id-ID', { 
    hour: '2-digit', 
    minute: '2-digit',
    timeZone: 'Asia/Makassar'
  }) + ' WITA';
}

// Helper to generate slug ID
function generateId(name: string): string {
  return name.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 50) + '-' + Date.now().toString(36);
}

// GET /api/warehouses - Get all warehouses
router.get('/', async (req, res, next) => {
  try {
    const { locationId } = req.query;
    
    const warehouses = await prisma.warehouse.findMany({
      where: locationId ? { locationId: locationId as string } : undefined,
      include: { location: true },
      orderBy: { name: 'asc' },
    });

    const data = warehouses.map(wh => ({
      ...wh,
      updatedAt: formatUpdatedAt(wh.updatedAt),
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/warehouses/location/:locationId - Get warehouses by location
router.get('/location/:locationId', async (req, res, next) => {
  try {
    const warehouses = await prisma.warehouse.findMany({
      where: { locationId: req.params.locationId },
      include: { location: true },
      orderBy: { name: 'asc' },
    });

    const data = warehouses.map(wh => ({
      ...wh,
      updatedAt: formatUpdatedAt(wh.updatedAt),
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/warehouses/:id - Get warehouse by ID
router.get('/:id', async (req, res, next) => {
  try {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id: req.params.id },
      include: { location: true },
    });
    if (!warehouse) {
      return res.status(404).json({ success: false, error: { message: 'Warehouse not found' } });
    }
    res.json({ 
      success: true, 
      data: { ...warehouse, updatedAt: formatUpdatedAt(warehouse.updatedAt) }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/warehouses - Create new warehouse (protected)
router.post('/', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { name, address, locationId, status, waitTime, capacity, phone } = req.body;
    
    if (!name || !address || !locationId) {
      throw new ApiError('Name, address, and locationId are required', 400);
    }

    // Verify location exists
    const location = await prisma.location.findUnique({ where: { id: locationId } });
    if (!location) {
      throw new ApiError('Location not found', 404);
    }

    const warehouse = await prisma.warehouse.create({
      data: {
        id: generateId(name),
        name,
        address,
        locationId,
        status: status || 'green',
        waitTime: waitTime || null,
        capacity: capacity || null,
        phone: phone || null,
      },
      include: { location: true },
    });

    res.status(201).json({ 
      success: true, 
      data: { ...warehouse, updatedAt: formatUpdatedAt(warehouse.updatedAt) },
      message: 'Gudang berhasil ditambahkan'
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/warehouses/:id - Update warehouse (protected)
router.put('/:id', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { name, address, locationId, status, waitTime, capacity, phone } = req.body;
    
    // Check if warehouse exists
    const existing = await prisma.warehouse.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw new ApiError('Warehouse not found', 404);
    }

    // Verify location if provided
    if (locationId) {
      const location = await prisma.location.findUnique({ where: { id: locationId } });
      if (!location) {
        throw new ApiError('Location not found', 404);
      }
    }

    const warehouse = await prisma.warehouse.update({
      where: { id: req.params.id },
      data: {
        name: name || undefined,
        address: address || undefined,
        locationId: locationId || undefined,
        status: status || undefined,
        waitTime: waitTime !== undefined ? waitTime : undefined,
        capacity: capacity !== undefined ? capacity : undefined,
        phone: phone !== undefined ? phone : undefined,
      },
      include: { location: true },
    });

    res.json({ 
      success: true, 
      data: { ...warehouse, updatedAt: formatUpdatedAt(warehouse.updatedAt) },
      message: 'Gudang berhasil diperbarui'
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/warehouses/:id/status - Update warehouse status only (protected)
router.patch('/:id/status', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { status, waitTime, capacity } = req.body;
    
    if (!status || !['green', 'yellow', 'red'].includes(status)) {
      throw new ApiError('Invalid status. Must be green, yellow, or red', 400);
    }

    const warehouse = await prisma.warehouse.update({
      where: { id: req.params.id },
      data: { 
        status, 
        waitTime: waitTime || undefined,
        capacity: capacity || undefined,
      },
      include: { location: true },
    });

    res.json({ 
      success: true, 
      data: { ...warehouse, updatedAt: formatUpdatedAt(warehouse.updatedAt) },
      message: 'Status gudang berhasil diperbarui'
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/warehouses/:id - Delete warehouse (protected)
router.delete('/:id', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const existing = await prisma.warehouse.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw new ApiError('Warehouse not found', 404);
    }

    await prisma.warehouse.delete({ where: { id: req.params.id } });

    res.json({ 
      success: true, 
      message: 'Gudang berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
