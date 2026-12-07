import { z } from 'zod';

export const taskTitleSchema = z
  .string()
  .trim()
  .min(1, 'Enter a task to add it to your list.')
  .max(160, 'Keep task titles under 160 characters.');

export const taskIdSchema = z.coerce.number().int().positive();

export type TaskTitleInput = z.infer<typeof taskTitleSchema>;
