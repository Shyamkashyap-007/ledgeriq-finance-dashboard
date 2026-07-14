import { Request, Response } from 'express';
import { insightService } from '../services/insight.service';

export const getInsights = async (req: Request, res: Response) => {
  const insights = await insightService.getInsights();
  res.json({ status: 'success', data: insights });
};
