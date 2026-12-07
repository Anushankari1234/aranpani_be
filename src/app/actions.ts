'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { taskIdSchema, taskService, taskTitleSchema } from '@/lib/task-service';

export type ActionResult = { success: true } | { success: false; message: string };

async function authorizeSingleUserAccess() {
  const requestHeaders = await headers();
  const fetchSite = requestHeaders.get('sec-fetch-site');
  const origin = requestHeaders.get('origin');
  const host = requestHeaders.get('host');

  if (fetchSite && !['same-origin', 'none'].includes(fetchSite)) {
    throw new Error('Unauthorized request.');
  }
  if (origin && host && new URL(origin).host !== host) {
    throw new Error('Unauthorized request.');
  }
}

function failure(error: unknown): ActionResult {
  if (error instanceof z.ZodError) {
    return { success: false, message: error.issues[0]?.message ?? 'Check the task details.' };
  }
  console.error(error);
  return { success: false, message: 'Something went wrong. Please try again.' };
}

export async function createTaskAction(formData: FormData): Promise<ActionResult> {
  try {
    await authorizeSingleUserAccess();
    taskService.create(taskTitleSchema.parse(formData.get('title')));
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return failure(error);
  }
}

export async function updateTaskAction(formData: FormData): Promise<ActionResult> {
  try {
    await authorizeSingleUserAccess();
    taskService.updateTitle(
      taskIdSchema.parse(formData.get('id')),
      taskTitleSchema.parse(formData.get('title'))
    );
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return failure(error);
  }
}

export async function toggleTaskAction(formData: FormData): Promise<ActionResult> {
  try {
    await authorizeSingleUserAccess();
    taskService.setCompleted(
      taskIdSchema.parse(formData.get('id')),
      z
        .enum(['true', 'false'])
        .transform((value) => value === 'true')
        .parse(formData.get('completed'))
    );
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteTaskAction(formData: FormData): Promise<ActionResult> {
  try {
    await authorizeSingleUserAccess();
    taskService.remove(taskIdSchema.parse(formData.get('id')));
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return failure(error);
  }
}
