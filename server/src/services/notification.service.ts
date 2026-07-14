import { notificationRepository } from '../repositories/notification.repository';

export class NotificationService {
  async getNotifications() {
    return notificationRepository.findAll();
  }

  async markAsRead(id: string) {
    return notificationRepository.markAsRead(id);
  }

  async markAllAsRead() {
    return notificationRepository.markAllAsRead();
  }

  async createNotification(title: string, message: string, type: 'INFO' | 'WARNING' | 'ALERT') {
    return notificationRepository.create({ title, message, type });
  }
}

export const notificationService = new NotificationService();
