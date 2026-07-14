import { z } from 'zod';

export const BudgetSchema = z.object({
  monthlyLimit: z
    .number()
    .positive('Monthly limit must be positive')
    .max(1000000000, 'Amount is suspiciously large'),
});

export type BudgetInput = z.infer<typeof BudgetSchema>;
