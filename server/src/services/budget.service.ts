import { budgetRepository } from '../repositories/budget.repository';
import { BudgetInput } from '../validators/budget.validator';

export class BudgetService {
  async getBudget() {
    return budgetRepository.get();
  }

  async updateBudget(data: BudgetInput) {
    return budgetRepository.update(data.monthlyLimit);
  }

  async updateSpent(spent: number) {
    // Optionally trigger notifications if budget > 80% or 100%
    return budgetRepository.updateSpent(spent);
  }
}

export const budgetService = new BudgetService();
