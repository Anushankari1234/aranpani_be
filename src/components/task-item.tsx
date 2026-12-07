'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { toggleTaskAction, updateTaskAction } from '@/app/actions';
import type { Task } from '@/db/schema';

type TaskItemProps = { task: Task; onChanged: () => void; onDelete: (task: Task) => void };

export function TaskItem({ task, onChanged, onDelete }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [message, setMessage] = useState('');
  const [isPending, startTransition] = useTransition();
  const editRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) editRef.current?.focus();
  }, [isEditing]);

  function toggle() {
    const data = new FormData();
    data.set('id', String(task.id));
    data.set('completed', String(!task.completed));
    startTransition(async () => {
      const result = await toggleTaskAction(data);
      if (!result.success) setMessage(result.message);
      else onChanged();
    });
  }

  function saveTitle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    data.set('id', String(task.id));
    startTransition(async () => {
      const result = await updateTaskAction(data);
      if (!result.success) setMessage(result.message);
      else {
        setIsEditing(false);
        onChanged();
      }
    });
  }

  return (
    <li className="group border-border flex min-h-16 items-center gap-3 border-b px-2 last:border-b-0">
      <button
        type="button"
        onClick={toggle}
        disabled={isPending}
        aria-label={task.completed ? `Mark ${task.title} active` : `Complete ${task.title}`}
        className={[
          'focus:ring-ring flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition',
          'focus-visible:outline-ring focus:ring-2 focus:ring-offset-2 focus-visible:outline-2',
          task.completed
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-muted-foreground hover:border-primary',
        ].join(' ')}
      >
        {task.completed ? '✓' : null}
      </button>
      {isEditing ? (
        <form onSubmit={saveTitle} className="flex min-w-0 flex-1 gap-2">
          <label htmlFor={`edit-${task.id}`} className="sr-only">
            Edit task title
          </label>
          <input
            ref={editRef}
            id={`edit-${task.id}`}
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={[
              'border-border bg-background focus:ring-ring min-h-11 min-w-0 flex-1 rounded-[var(--radius-control)] border px-3 text-base',
              'focus-visible:outline-ring focus:ring-2 focus-visible:outline-2',
            ].join(' ')}
          />
          <button
            type="submit"
            disabled={isPending}
            className="text-primary text-sm font-semibold hover:underline"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="text-muted-foreground text-sm hover:underline"
          >
            Cancel
          </button>
        </form>
      ) : (
        <span
          className={[
            'min-w-0 flex-1 text-base break-words',
            task.completed ? 'text-muted-foreground line-through' : 'text-foreground',
          ].join(' ')}
        >
          {task.title}
        </span>
      )}
      {!isEditing ? (
        <div
          className={[
            'flex shrink-0 gap-3 opacity-100 transition sm:opacity-0',
            'sm:group-focus-within:opacity-100 sm:group-hover:opacity-100',
          ].join(' ')}
        >
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className={[
              'text-muted-foreground hover:text-foreground focus:ring-ring min-h-11 px-1 text-sm font-semibold',
              'focus-visible:outline-ring focus:ring-2 focus-visible:outline-2',
            ].join(' ')}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className={[
              'text-destructive focus:ring-ring min-h-11 px-1 text-sm font-semibold hover:underline',
              'focus-visible:outline-ring focus:ring-2 focus-visible:outline-2',
            ].join(' ')}
          >
            Delete
          </button>
        </div>
      ) : null}
      {message ? (
        <p role="alert" className="sr-only">
          {message}
        </p>
      ) : null}
    </li>
  );
}
