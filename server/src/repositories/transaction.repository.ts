import prisma from '../prisma/client';
import { Prisma } from '@prisma/client';

export class TransactionRepository {
  async findAll(options?: {
    skip?: number;
    take?: number;
    where?: Prisma.TransactionWhereInput;
    orderBy?: Prisma.TransactionOrderByWithRelationInput | Prisma.TransactionOrderByWithRelationInput[];
  }) {
    return prisma.transaction.findMany({
      skip: options?.skip,
      take: options?.take,
      where: options?.where,
      orderBy: options?.orderBy || { date: 'desc' },
    });
  }

  async count(where?: Prisma.TransactionWhereInput) {
    return prisma.transaction.count({ where });
  }

  async findById(id: string) {
    return prisma.transaction.findUnique({ where: { id } });
  }

  async create(data: Prisma.TransactionCreateInput) {
    return prisma.transaction.create({ data });
  }

  async update(id: string, data: Prisma.TransactionUpdateInput) {
    return prisma.transaction.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.transaction.delete({ where: { id } });
  }
}

export const transactionRepository = new TransactionRepository();
