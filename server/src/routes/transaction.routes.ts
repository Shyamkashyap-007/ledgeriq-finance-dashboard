import { Router } from 'express';
import { catchAsync } from '../utils/catchAsync';
import {
  getAllTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../controllers/transaction.controller';

const router = Router();

router.route('/')
  .get(catchAsync(getAllTransactions))
  .post(catchAsync(createTransaction));

router.route('/:id')
  .get(catchAsync(getTransaction))
  .put(catchAsync(updateTransaction))
  .delete(catchAsync(deleteTransaction));

export default router;
