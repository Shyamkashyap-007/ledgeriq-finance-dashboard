import { Router } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { getInsights } from '../controllers/insight.controller';

const router = Router();
router.get('/', catchAsync(getInsights));

export default router;
