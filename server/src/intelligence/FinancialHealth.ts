import { Transaction, Budget } from '@prisma/client';

export class FinancialHealth {
  calculateScore(transactions: Transaction[], budget: Budget | null): { score: number; status: string; color: string } {
    let score = 50; 
    
    if (budget && budget.monthlyLimit > 0) {
      const usageRatio = budget.spent / budget.monthlyLimit;
      if (usageRatio < 0.5) score += 30;
      else if (usageRatio < 0.8) score += 20;
      else if (usageRatio <= 1.0) score += 10;
      else score -= 20;
    }

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    let income = 0;
    let expense = 0;

    transactions.forEach((t) => {
      const d = new Date(t.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        if (t.type === 'INCOME') income += t.amount;
        else expense += t.amount;
      }
    });

    if (income > 0) {
      const savingsRate = (income - expense) / income;
      if (savingsRate > 0.4) score += 30;
      else if (savingsRate > 0.2) score += 20;
      else if (savingsRate > 0) score += 10;
      else score -= 15;
    }

    score = Math.max(0, Math.min(100, score));

    let status = 'Average';
    let color = 'text-yellow-500';

    if (score < 40) {
      status = 'Poor';
      color = 'text-red-500';
    } else if (score < 60) {
      status = 'Average';
      color = 'text-yellow-500';
    } else if (score < 80) {
      status = 'Good';
      color = 'text-green-500';
    } else {
      status = 'Excellent';
      color = 'text-emerald-500';
    }

    return { score: Math.round(score), status, color };
  }
}
export const financialHealth = new FinancialHealth();
