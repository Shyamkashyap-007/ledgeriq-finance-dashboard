import { transactionRepository } from '../repositories/transaction.repository';
import { budgetService } from './budget.service';
import { insightGenerator } from '../intelligence/InsightGenerator';
import { cacheManager } from '../intelligence/CacheManager';

export class InsightService {
  async getInsights() {
    const cacheKey = 'smart_insights';
    const cached = cacheManager.get(cacheKey);
    if (cached) return cached;

    const transactions = await transactionRepository.findAll();
    const budget = await budgetService.getBudget();

    const insights = insightGenerator.generate(transactions, budget);

    cacheManager.set(cacheKey, insights, 300);
    return insights;
  }
}
export const insightService = new InsightService();
