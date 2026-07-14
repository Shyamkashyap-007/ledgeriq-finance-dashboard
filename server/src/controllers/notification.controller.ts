import { Request, Response } from 'express';
import { notificationService } from '../services/notification.service';

export const getNotifications = async (req: Request, res: Response) => {
  const notifications = await notificationService.getNotifications();
  res.json({ status: 'success', data: notifications });
};

export const markAsRead = async (req: Request, res: Response) => {
  const notification = await notificationService.markAsRead(req.params.id);
  res.json({ status: 'success', data: notification });
};

export const markAllAsRead = async (req: Request, res: Response) => {
  await notificationService.markAllAsRead();
  res.json({ status: 'success', message: 'All notifications marked as read' });
};
