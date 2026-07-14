import prisma from '../prisma/client';
import { Prisma } from '@prisma/client';

export class NotificationRepository {
  async findAll() {
    return prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: Prisma.NotificationCreateInput) {
    return prisma.notification.create({ data });
  }

  async markAsRead(id: string) {
    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async markAllAsRead() {
    return prisma.notification.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });
  }
}

export const notificationRepository = new NotificationRepository();
