import prisma from '../prisma/client';

export class BudgetRepository {
  async get() {
    let budget = await prisma.budget.findFirst();
    if (!budget) {
      budget = await prisma.budget.create({
        data: {
          monthlyLimit: 10000,
          spent: 0,
          remaining: 10000,
        },
      });
    }
    return budget;
  }

  async update(monthlyLimit: number) {
    const budget = await this.get();
    const remaining = monthlyLimit - budget.spent;
    return prisma.budget.update({
      where: { id: budget.id },
      data: {
        monthlyLimit,
        remaining,
      },
    });
  }

  async updateSpent(spent: number) {
    const budget = await this.get();
    const remaining = budget.monthlyLimit - spent;
    return prisma.budget.update({
      where: { id: budget.id },
      data: {
        spent,
        remaining,
      },
    });
  }
}

export const budgetRepository = new BudgetRepository();
