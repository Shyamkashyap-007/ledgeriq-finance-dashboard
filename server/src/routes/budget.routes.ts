import { Router } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { getBudget, updateBudget } from '../controllers/budget.controller';

const router = Router();

router.route('/')
  .get(catchAsync(getBudget))
  .put(catchAsync(updateBudget));

export default router;
