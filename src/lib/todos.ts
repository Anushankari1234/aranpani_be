import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { todos, type Todo } from '@/db/schema';

export const todoInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a task title.')
    .max(160, 'Keep titles under 160 characters.'),
});

export const todoUpdateSchema = todoInputSchema.extend({
  completed: z.boolean().optional(),
});

export function listTodos(): Todo[] {
  return db.select().from(todos).orderBy(desc(todos.createdAt)).all();
}

export function createTodo(title: string): Todo {
  const parsed = todoInputSchema.parse({ title });
  const now = new Date();
  const inserted = db
    .insert(todos)
    .values({ title: parsed.title, createdAt: now, updatedAt: now })
    .returning()
    .get();

  return inserted;
}

export function updateTodo(id: number, input: unknown): Todo | undefined {
  const parsed = todoUpdateSchema.parse(input);
  const existing = db.select().from(todos).where(eq(todos.id, id)).get();

  if (!existing) {
    return undefined;
  }

  return db
    .update(todos)
    .set({ ...parsed, updatedAt: new Date() })
    .where(eq(todos.id, id))
    .returning()
    .get();
}

export function deleteTodo(id: number): boolean {
  const result = db.delete(todos).where(eq(todos.id, id)).run();
  return result.changes > 0;
}
