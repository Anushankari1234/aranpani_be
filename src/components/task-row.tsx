'use client';

import { useState, useTransition } from 'react';
import { editTask, removeTask, setTaskCompleted } from '@/app/actions';
import type { Task } from '@/db/schema';
import { DeleteTaskDialog } from './delete-task-dialog';

export function TaskRow({ task }: { task: Task }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();

  function toggle() {
    const data = new FormData();
    data.set('id', String(task.id));
    data.set('completed', String(!task.completed));
    startTransition(async () => {
      const result = await setTaskCompleted(data);
      if (!result.ok) setError(result.error);
    });
  }

  function save(formData: FormData) {
    setError('');
    startTransition(async () => {
      const result = await editTask(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setEditing(false);
    });
  }

  function remove() {
    const data = new FormData();
    data.set('id', String(task.id));
    startTransition(async () => {
      const result = await removeTask(data);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <li className="group border-border/80 border-b py-4 last:border-b-0">
      <div className="flex items-start gap-3">
        <button
          type="button"
          aria-label={task.completed ? `Mark ${task.title} active` : `Complete ${task.title}`}
          aria-pressed={task.completed}
          onClick={toggle}
          disabled={pending}
          className={[
            'focus-visible:outline-ring mt-0.5 grid size-6 shrink-0 place-items-center rounded-full',
            'border-2 transition-colors focus-visible:outline-2',
            task.completed
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-muted-foreground/40 hover:border-primary',
          ].join(' ')}
        >
          {task.completed && (
            <span aria-hidden="true" className="text-sm leading-none">
              ✓
            </span>
          )}
        </button>
        {editing ? (
          <form action={save} className="flex min-w-0 flex-1 gap-2">
            <input type="hidden" name="id" value={task.id} />
            <label htmlFor={`edit-${task.id}`} className="sr-only">
              Edit task
            </label>
            <input
              id={`edit-${task.id}`}
              name="title"
              defaultValue={task.title}
              autoFocus
              maxLength={160}
              className={[
                'rounded-control border-border bg-background min-h-10 min-w-0 flex-1 border px-3',
                'focus-visible:ring-ring outline-none focus-visible:ring-2',
              ].join(' ')}
            />
            <button
              type="submit"
              disabled={pending}
              className="rounded-control bg-primary text-primary-foreground min-h-10 px-3 text-sm font-semibold disabled:opacity-60"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-control text-muted-foreground hover:bg-muted min-h-10 px-3 text-sm font-medium"
            >
              Cancel
            </button>
          </form>
        ) : (
          <p
            className={`min-w-0 flex-1 text-base break-words ${
              task.completed ? 'text-muted-foreground line-through' : 'text-foreground'
            }`}
          >
            {task.title}
          </p>
        )}
        {!editing && (
          <div
            className={[
              'flex shrink-0 gap-1 opacity-100 transition-opacity sm:opacity-0',
              'sm:group-focus-within:opacity-100 sm:group-hover:opacity-100',
            ].join(' ')}
          >
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={[
                'rounded-control text-muted-foreground hover:bg-muted hover:text-foreground',
                'focus-visible:outline-ring min-h-10 px-3 text-sm font-medium',
                'focus-visible:outline-2',
              ].join(' ')}
            >
              Edit
            </button>
            <DeleteTaskDialog
              taskId={task.id}
              taskTitle={task.title}
              pending={pending}
              onConfirm={remove}
            />
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="text-destructive mt-2 pl-9 text-sm">
          {error}
        </p>
      )}
    </li>
  );
}
