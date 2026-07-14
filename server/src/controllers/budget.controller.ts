import { Request, Response } from 'express';
import { budgetService } from '../services/budget.service';
import { BudgetSchema } from '../validators/budget.validator';

export const getBudget = async (req: Request, res: Response) => {
  const budget = await budgetService.getBudget();
  res.json({ status: 'success', data: budget });
};

export const updateBudget = async (req: Request, res: Response) => {
  const data = BudgetSchema.parse(req.body);
  const budget = await budgetService.updateBudget(data);
  res.json({ status: 'success', data: budget });
};
