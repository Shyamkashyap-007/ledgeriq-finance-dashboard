import { Request, Response } from 'express';
import { summaryService } from '../services/summary.service';

export const getSummary = async (req: Request, res: Response) => {
  const summary = await summaryService.getDashboardSummary();
  res.json({ status: 'success', data: summary });
};
