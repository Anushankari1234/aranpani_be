import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { tasks, type Task } from '@/db/schema';

export const taskTitleSchema = z
  .string()
  .trim()
  .min(1, 'Enter a task title.')
  .max(160, 'Task titles must be 160 characters or fewer.');

export const taskIdSchema = z.coerce.number().int().positive();

export function createTaskService(database: typeof db) {
  return {
    list(limit = 100): Task[] {
      return database.select().from(tasks).orderBy(desc(tasks.createdAt)).limit(limit).all();
    },

    create(title: string): Task {
      const cleanTitle = taskTitleSchema.parse(title);
      const now = new Date();
      const inserted = database
        .insert(tasks)
        .values({ title: cleanTitle, createdAt: now, updatedAt: now })
        .returning()
        .all();
      const task = inserted[0];
      if (!task) throw new Error('Task was not created.');
      return task;
    },

    updateTitle(id: number, title: string): Task {
      const taskId = taskIdSchema.parse(id);
      const cleanTitle = taskTitleSchema.parse(title);
      const updated = database
        .update(tasks)
        .set({ title: cleanTitle, updatedAt: new Date() })
        .where(eq(tasks.id, taskId))
        .returning()
        .all();
      const task = updated[0];
      if (!task) throw new Error('Task not found.');
      return task;
    },

    setCompleted(id: number, completed: boolean): Task {
      const taskId = taskIdSchema.parse(id);
      const updated = database
        .update(tasks)
        .set({ completed, updatedAt: new Date() })
        .where(eq(tasks.id, taskId))
        .returning()
        .all();
      const task = updated[0];
      if (!task) throw new Error('Task not found.');
      return task;
    },

    remove(id: number): void {
      const taskId = taskIdSchema.parse(id);
      const deleted = database
        .delete(tasks)
        .where(eq(tasks.id, taskId))
        .returning({ id: tasks.id })
        .all();
      if (!deleted[0]) throw new Error('Task not found.');
    },
  };
}

export const taskService = createTaskService(db);
