import { Transaction, Budget } from '@prisma/client';
import { trendAnalyzer } from './TrendAnalyzer';
import { financialHealth } from './FinancialHealth';

export class InsightGenerator {
  generate(transactions: Transaction[], budget: Budget | null): string[] {
    const insights: string[] = [];
    
    if (transactions.length === 0) {
      insights.push('Add some transactions to get personalized insights.');
      return insights;
    }

    const health = financialHealth.calculateScore(transactions, budget);
    insights.push(`Budget health is ${health.status}.`);

    const trends = trendAnalyzer.analyze(transactions);
    
    if (trends.highestExpenseCategory) {
      insights.push(`${trends.highestExpenseCategory} is your highest expense category.`);
    }

    if (trends.weekendPercent > 0) {
      insights.push(`Weekend spending accounts for ${trends.weekendPercent}%.`);
    }

    let income = 0;
    let expense = 0;
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    transactions.forEach(t => {
      const d = new Date(t.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        if (t.type === 'INCOME') income += t.amount;
        else expense += t.amount;
      }
    });

    const savings = income - expense;
    if (savings > 0) {
      insights.push(`You are on track to save $${savings.toLocaleString()}.`);
    }

    return insights;
  }
}
export const insightGenerator = new InsightGenerator();
