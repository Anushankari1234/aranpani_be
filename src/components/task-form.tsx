'use client';

import { useRef, useState, useTransition } from 'react';
import { createTaskAction } from '@/app/actions';

type TaskFormProps = { onSaved: () => void };

export function TaskForm({ onSaved }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await createTaskAction(formData);
      if (!result.success) {
        setMessage(result.message);
        inputRef.current?.focus();
        return;
      }
      setTitle('');
      onSaved();
      inputRef.current?.focus();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row" aria-label="Add a task">
      <label htmlFor="new-task" className="sr-only">
        Task title
      </label>
      <input
        ref={inputRef}
        id="new-task"
        name="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="What needs doing?"
        maxLength={160}
        className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:ring-ring focus-visible:outline-ring min-h-12 flex-1 rounded-[var(--radius-control)] border px-4 text-base transition focus:ring-2 focus-visible:outline-2"
      />
      <button
        type="submit"
        disabled={isPending}
        className="bg-primary text-primary-foreground focus:ring-ring focus-visible:outline-ring min-h-12 rounded-[var(--radius-control)] px-6 font-semibold transition hover:opacity-90 focus:ring-2 focus:ring-offset-2 focus-visible:outline-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Adding…' : 'Add task'}
      </button>
      {message ? (
        <p role="alert" className="text-destructive text-sm sm:absolute sm:mt-16">
          {message}
        </p>
      ) : null}
    </form>
  );
}
