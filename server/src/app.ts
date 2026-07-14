import express from 'express';
import cors from 'cors';
import { errorMiddleware } from './middleware/error.middleware';
import transactionRoutes from './routes/transaction.routes';
import notificationRoutes from './routes/notification.routes';
import budgetRoutes from './routes/budget.routes';
import summaryRoutes from './routes/summary.routes';
import insightRoutes from './routes/insight.routes';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/transactions', transactionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/summary', summaryRoutes);
app.use('/api/insights', insightRoutes);

// Centralized error handling
app.use(errorMiddleware);

export default app;
