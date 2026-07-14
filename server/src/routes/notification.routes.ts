import { Router } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { getNotifications, markAsRead, markAllAsRead } from '../controllers/notification.controller';

const router = Router();

router.get('/', catchAsync(getNotifications));
router.patch('/mark-all-read', catchAsync(markAllAsRead));
router.patch('/:id/read', catchAsync(markAsRead));

export default router;
