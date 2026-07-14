import { Router } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { getSummary } from '../controllers/summary.controller';

const router = Router();
router.get('/', catchAsync(getSummary));

export default router;
