import { transactionRepository } from '../repositories/transaction.repository';
import { budgetService } from './budget.service';
import { cacheManager } from '../intelligence/CacheManager';
import { financialHealth } from '../intelligence/FinancialHealth';

export class SummaryService {
  async getDashboardSummary() {
    const cacheKey = 'dashboard_summary';
    const cached = cacheManager.get(cacheKey);
    if (cached) return cached;

    const allTransactions = await transactionRepository.findAll();
    const budget = await budgetService.getBudget();

    let income = 0;
    let expense = 0;
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    allTransactions.forEach(t => {
      const d = new Date(t.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        if (t.type === 'INCOME') income += t.amount;
        else expense += t.amount;
      }
    });

    const balance = income - expense;
    
    // Calculate financial health score using the deterministic engine
    const health = financialHealth.calculateScore(allTransactions, budget);

    const result = {
      balance,
      income,
      expense,
      budget: budget ? {
        limit: budget.monthlyLimit,
        spent: budget.spent,
        remaining: budget.remaining
      } : null,
      healthScore: health
    };

    cacheManager.set(cacheKey, result, 300);
    return result;
  }
}
export const summaryService = new SummaryService();
