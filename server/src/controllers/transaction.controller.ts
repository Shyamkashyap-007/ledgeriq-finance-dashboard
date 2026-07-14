import { Request, Response } from 'express';
import { transactionService } from '../services/transaction.service';
import { TransactionSchema } from '../validators/transaction.validator';

export const getAllTransactions = async (req: Request, res: Response) => {
  const result = await transactionService.getAll(req.query);
  res.json({ status: 'success', data: result.data, meta: result.meta });
};

export const getTransaction = async (req: Request, res: Response) => {
  const transaction = await transactionService.getById(req.params.id);
  res.json({ status: 'success', data: transaction });
};

export const createTransaction = async (req: Request, res: Response) => {
  const data = TransactionSchema.parse(req.body);
  const transaction = await transactionService.create(data);
  res.status(201).json({ status: 'success', data: transaction });
};

export const updateTransaction = async (req: Request, res: Response) => {
  const data = TransactionSchema.parse(req.body);
  const transaction = await transactionService.update(req.params.id, data);
  res.json({ status: 'success', data: transaction });
};

export const deleteTransaction = async (req: Request, res: Response) => {
  await transactionService.delete(req.params.id);
  res.status(204).send();
};
