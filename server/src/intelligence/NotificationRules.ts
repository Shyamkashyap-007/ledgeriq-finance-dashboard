import { Transaction, Budget } from '@prisma/client';
import { notificationService } from '../services/notification.service';

export class NotificationRules {
  async evaluateTransaction(transaction: Transaction, budget: Budget | null) {
    if (transaction.type === 'EXPENSE' && transaction.amount > 5000) {
      await notificationService.createNotification(
        'Large Expense Alert',
        `A large expense of $${transaction.amount.toLocaleString()} was just recorded.`,
        'WARNING'
      );
    }

    if (budget && transaction.type === 'EXPENSE') {
      const usageRatio = budget.spent / budget.monthlyLimit;
      
      if (usageRatio >= 1) {
        await notificationService.createNotification(
          'Budget Exceeded',
          `You have exceeded your monthly budget limit of $${budget.monthlyLimit.toLocaleString()}.`,
          'ALERT'
        );
      } else if (usageRatio >= 0.8) {
        await notificationService.createNotification(
          'Budget Warning',
          `You have reached ${Math.round(usageRatio * 100)}% of your monthly budget.`,
          'WARNING'
        );
      }
    }
  }
}
export const notificationRules = new NotificationRules();
