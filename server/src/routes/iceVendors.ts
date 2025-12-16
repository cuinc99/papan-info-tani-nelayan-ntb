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

// GET /api/ice-vendors - Get all ice vendors
router.get('/', async (req, res, next) => {
  try {
    const { portId } = req.query;
    
    const vendors = await prisma.iceVendor.findMany({
      where: portId ? { portId: portId as string } : undefined,
      include: { port: true },
      orderBy: { name: 'asc' },
    });

    const data = vendors.map(v => ({
      ...v,
      updatedAt: formatUpdatedAt(v.updatedAt),
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/ice-vendors/port/:portId - Get vendors by port
router.get('/port/:portId', async (req, res, next) => {
  try {
    const vendors = await prisma.iceVendor.findMany({
      where: { portId: req.params.portId },
      include: { port: true },
      orderBy: { name: 'asc' },
    });

    const data = vendors.map(v => ({
      ...v,
      updatedAt: formatUpdatedAt(v.updatedAt),
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/ice-vendors/:id - Get vendor by ID
router.get('/:id', async (req, res, next) => {
  try {
    const vendor = await prisma.iceVendor.findUnique({
      where: { id: req.params.id },
      include: { port: true },
    });
    if (!vendor) {
      return res.status(404).json({ success: false, error: { message: 'Vendor not found' } });
    }
    res.json({ 
      success: true, 
      data: { ...vendor, updatedAt: formatUpdatedAt(vendor.updatedAt) }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/ice-vendors - Create new vendor (protected)
router.post('/', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { name, portId, status, openHours, phone, restockTime } = req.body;
    
    if (!name || !portId) {
      throw new ApiError('Name and portId are required', 400);
    }

    // Verify port exists
    const port = await prisma.port.findUnique({ where: { id: portId } });
    if (!port) {
      throw new ApiError('Port not found', 404);
    }

    const vendor = await prisma.iceVendor.create({
      data: {
        id: generateId(name),
        name,
        portId,
        status: status || 'available',
        openHours: openHours || null,
        phone: phone || null,
        restockTime: restockTime || null,
      },
      include: { port: true },
    });

    res.status(201).json({ 
      success: true, 
      data: { ...vendor, updatedAt: formatUpdatedAt(vendor.updatedAt) },
      message: 'Vendor es berhasil ditambahkan'
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/ice-vendors/:id - Update vendor (protected)
router.put('/:id', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { name, portId, status, openHours, phone, restockTime } = req.body;
    
    // Check if vendor exists
    const existing = await prisma.iceVendor.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw new ApiError('Vendor not found', 404);
    }

    // Verify port if provided
    if (portId) {
      const port = await prisma.port.findUnique({ where: { id: portId } });
      if (!port) {
        throw new ApiError('Port not found', 404);
      }
    }

    const vendor = await prisma.iceVendor.update({
      where: { id: req.params.id },
      data: {
        name: name || undefined,
        portId: portId || undefined,
        status: status || undefined,
        openHours: openHours !== undefined ? openHours : undefined,
        phone: phone !== undefined ? phone : undefined,
        restockTime: restockTime !== undefined ? restockTime : undefined,
      },
      include: { port: true },
    });

    res.json({ 
      success: true, 
      data: { ...vendor, updatedAt: formatUpdatedAt(vendor.updatedAt) },
      message: 'Vendor es berhasil diperbarui'
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/ice-vendors/:id/status - Update vendor status only (protected)
router.patch('/:id/status', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { status, restockTime } = req.body;
    
    if (!status || !['available', 'unavailable', 'low'].includes(status)) {
      throw new ApiError('Invalid status. Must be available, unavailable, or low', 400);
    }

    const vendor = await prisma.iceVendor.update({
      where: { id: req.params.id },
      data: { 
        status, 
        restockTime: restockTime || undefined,
      },
      include: { port: true },
    });

    res.json({ 
      success: true, 
      data: { ...vendor, updatedAt: formatUpdatedAt(vendor.updatedAt) },
      message: 'Status stok es berhasil diperbarui'
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/ice-vendors/:id - Delete vendor (protected)
router.delete('/:id', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const existing = await prisma.iceVendor.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw new ApiError('Vendor not found', 404);
    }

    await prisma.iceVendor.delete({ where: { id: req.params.id } });

    res.json({ 
      success: true, 
      message: 'Vendor es berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
