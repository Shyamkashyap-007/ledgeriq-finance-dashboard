import { transactionRepository } from '../repositories/transaction.repository';
import { budgetService } from './budget.service';
import { TransactionInput } from '../validators/transaction.validator';
import { AppError } from '../middleware/error.middleware';
import { cacheManager } from '../intelligence/CacheManager';
import { notificationRules } from '../intelligence/NotificationRules';

export class TransactionService {
  async getAll(query: any = {}) {
    const { page, limit, search, type, category, sort } = query;
    const skip = page && limit ? (Number(page) - 1) * Number(limit) : undefined;
    const take = limit ? Number(limit) : undefined;

    const where: any = {};
    if (search) {
      where.OR = [
        { title: { contains: String(search) } },
        { notes: { contains: String(search) } },
      ];
    }
    if (type) where.type = String(type);
    if (category) where.category = String(category);

    let orderBy: any = { date: 'desc' };
    if (sort) {
      const [field, order] = String(sort).split(':');
      if (['date', 'amount', 'title'].includes(field)) {
        orderBy = { [field]: order === 'asc' ? 'asc' : 'desc' };
      }
    }

    const [data, total] = await Promise.all([
      transactionRepository.findAll({ skip, take, where, orderBy }),
      transactionRepository.count(where)
    ]);

    return {
      data,
      meta: {
        total,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : total,
        totalPages: limit ? Math.ceil(total / Number(limit)) : 1,
      }
    };
  }

  async getById(id: string) {
    const transaction = await transactionRepository.findById(id);
    if (!transaction) {
      throw new AppError(404, 'Transaction not found');
    }
    return transaction;
  }

  async create(data: TransactionInput) {
    const transaction = await transactionRepository.create({
      ...data,
      date: new Date(data.date),
    });

    await this.updateBudgetSpent();
    this.invalidateCaches();
    
    const budget = await budgetService.getBudget();
    await notificationRules.evaluateTransaction(transaction, budget);

    return transaction;
  }

  async update(id: string, data: TransactionInput) {
    await this.getById(id);
    const updated = await transactionRepository.update(id, {
      ...data,
      date: new Date(data.date),
    });

    await this.updateBudgetSpent();
    this.invalidateCaches();
    return updated;
  }

  async delete(id: string) {
    await this.getById(id);
    await transactionRepository.delete(id);
    await this.updateBudgetSpent();
    this.invalidateCaches();
  }

  private async updateBudgetSpent() {
    const allTransactions = await transactionRepository.findAll();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const spentThisMonth = allTransactions
      .filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear && t.type === 'EXPENSE';
      })
      .reduce((sum, t) => sum + t.amount, 0);

    await budgetService.updateSpent(spentThisMonth);
  }

  private invalidateCaches() {
    cacheManager.invalidate('dashboard_summary');
    cacheManager.invalidate('smart_insights');
  }
}

export const transactionService = new TransactionService();
