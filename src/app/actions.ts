'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { taskIdSchema, taskTitleSchema } from '@/lib/task-schema';
import { createTask, deleteTask, toggleTask, updateTask, type TaskActionResult } from '@/lib/tasks';

const mutationSchema = z.object({
  id: taskIdSchema,
  title: taskTitleSchema,
});

async function assertAuthorized() {
  const requestHeaders = await headers();
  const origin = requestHeaders.get('origin');
  const host = requestHeaders.get('host');

  if (origin && host && new URL(origin).host !== host) {
    throw new Error('Unauthorized task mutation.');
  }
}

function errorResult(error: unknown): TaskActionResult {
  if (error instanceof z.ZodError) {
    return { ok: false, error: error.issues[0]?.message ?? 'Check the task and try again.' };
  }
  console.error(error);
  return { ok: false, error: 'Something went wrong. Try again.' };
}

export async function addTask(formData: FormData): Promise<TaskActionResult> {
  try {
    await assertAuthorized();
    const title = taskTitleSchema.parse(formData.get('title'));
    const task = createTask(title);
    revalidatePath('/');
    return { ok: true, task };
  } catch (error) {
    return errorResult(error);
  }
}

export async function editTask(formData: FormData): Promise<TaskActionResult> {
  try {
    await assertAuthorized();
    const input = mutationSchema.parse({ id: formData.get('id'), title: formData.get('title') });
    const task = updateTask(input.id, input.title);
    if (!task) return { ok: false, error: 'That task no longer exists.' };
    revalidatePath('/');
    return { ok: true, task };
  } catch (error) {
    return errorResult(error);
  }
}

export async function setTaskCompleted(formData: FormData): Promise<TaskActionResult> {
  try {
    await assertAuthorized();
    const id = taskIdSchema.parse(formData.get('id'));
    const completed = z.coerce.boolean().parse(formData.get('completed'));
    const task = toggleTask(id, completed);
    if (!task) return { ok: false, error: 'That task no longer exists.' };
    revalidatePath('/');
    return { ok: true, task };
  } catch (error) {
    return errorResult(error);
  }
}

export async function removeTask(formData: FormData): Promise<TaskActionResult> {
  try {
    await assertAuthorized();
    const id = taskIdSchema.parse(formData.get('id'));
    if (!deleteTask(id)) return { ok: false, error: 'That task no longer exists.' };
    revalidatePath('/');
    return { ok: true };
  } catch (error) {
    return errorResult(error);
  }
}
