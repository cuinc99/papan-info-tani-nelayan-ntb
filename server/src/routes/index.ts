import { Router } from 'express';
import locationsRouter from './locations';
import portsRouter from './ports';
import warehousesRouter from './warehouses';
import iceVendorsRouter from './iceVendors';
import pricesRouter from './prices';
import authRouter from './auth';
import reportsRouter from './reports';

const router = Router();

router.use('/locations', locationsRouter);
router.use('/ports', portsRouter);
router.use('/warehouses', warehousesRouter);
router.use('/ice-vendors', iceVendorsRouter);
router.use('/prices', pricesRouter);
router.use('/auth', authRouter);
router.use('/reports', reportsRouter);

export default router;
