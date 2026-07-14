import { Transaction } from '@prisma/client';

export class TrendAnalyzer {
  analyze(transactions: Transaction[]) {
    const categorySpending: Record<string, number> = {};
    let highestExpenseCategory = '';
    let highestExpenseAmount = 0;

    transactions.filter(t => t.type === 'EXPENSE').forEach((t) => {
      categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
      if (categorySpending[t.category] > highestExpenseAmount) {
        highestExpenseAmount = categorySpending[t.category];
        highestExpenseCategory = t.category;
      }
    });

    let weekendSpending = 0;
    let totalSpending = 0;
    transactions.filter(t => t.type === 'EXPENSE').forEach((t) => {
      const day = new Date(t.date).getDay();
      if (day === 0 || day === 6) weekendSpending += t.amount;
      totalSpending += t.amount;
    });

    const weekendPercent = totalSpending > 0 ? Math.round((weekendSpending / totalSpending) * 100) : 0;

    return {
      highestExpenseCategory,
      weekendPercent,
      totalSpending
    };
  }
}
export const trendAnalyzer = new TrendAnalyzer();
