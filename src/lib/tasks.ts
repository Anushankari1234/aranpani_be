import { count, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { tasks, type Task } from '@/db/schema';

export async function listTasks(filter: 'all' | 'active' | 'completed' = 'all'): Promise<Task[]> {
  const statusFilter =
    filter === 'active'
      ? eq(tasks.completed, false)
      : filter === 'completed'
        ? eq(tasks.completed, true)
        : undefined;
  return db
    .select()
    .from(tasks)
    .where(statusFilter)
    .orderBy(desc(tasks.createdAt))
    .limit(100)
    .all();
}

export function getTaskCounts() {
  const all = db.select({ value: count() }).from(tasks).get()?.value ?? 0;
  const completed =
    db.select({ value: count() }).from(tasks).where(eq(tasks.completed, true)).get()?.value ?? 0;
  return { all, active: all - completed, completed };
}

export function createTask(title: string): Task {
  const now = new Date();
  const result = db
    .insert(tasks)
    .values({ title, createdAt: now, updatedAt: now })
    .returning()
    .get();
  return result;
}

export function updateTask(id: number, title: string): Task | undefined {
  return db
    .update(tasks)
    .set({ title, updatedAt: new Date() })
    .where(eq(tasks.id, id))
    .returning()
    .get();
}

export function toggleTask(id: number, completed: boolean): Task | undefined {
  return db
    .update(tasks)
    .set({ completed, updatedAt: new Date() })
    .where(eq(tasks.id, id))
    .returning()
    .get();
}

export function deleteTask(id: number): boolean {
  const deleted = db.delete(tasks).where(eq(tasks.id, id)).returning({ id: tasks.id }).get();
  return deleted !== undefined;
}

export type TaskFilter = 'all' | 'active' | 'completed';
export type TaskActionResult = { ok: true; task?: Task } | { ok: false; error: string };
