import { z } from 'zod';

export const createSavingsGoalSchema = z.object({
  name: z.string().min(2).max(255),
  targetAmount: z.number().positive(),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  notes: z.string().optional().nullable(),
  includePension: z.boolean().optional().default(false),
});

export const updateSavingsGoalSchema = createSavingsGoalSchema.partial().extend({
  status: z.enum(['active', 'achieved', 'archived']).optional(),
});

export type CreateSavingsGoalInput = z.infer<typeof createSavingsGoalSchema>;
export type UpdateSavingsGoalInput = z.infer<typeof updateSavingsGoalSchema>;
