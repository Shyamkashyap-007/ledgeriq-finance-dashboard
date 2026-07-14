import { z } from 'zod';

export const TransactionSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title is too long'),
  amount: z
    .number()
    .positive('Amount must be positive')
    .max(1000000000, 'Amount is suspiciously large'),
  type: z.enum(['INCOME', 'EXPENSE'], {
    errorMap: () => ({ message: 'Type must be INCOME or EXPENSE' }),
  }),
  category: z.string().min(1, 'Category is required'),
  notes: z.string().optional().nullable(),
  date: z
    .string()
    .datetime()
    .refine((dateStr) => new Date(dateStr) <= new Date(), {
      message: 'Date cannot be in the future',
    }),
});

export type TransactionInput = z.infer<typeof TransactionSchema>;
