'use client';

import { useRef, useState, useTransition } from 'react';
import { addTask } from '@/app/actions';

export function TaskComposer() {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    setError('');
    startTransition(async () => {
      const result = await addTask(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
    });
  }

  return (
    <form ref={formRef} action={submit} className="space-y-2" aria-label="Add a task">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="new-task" className="sr-only">
          New task
        </label>
        <input
          id="new-task"
          name="title"
          required
          maxLength={160}
          placeholder="What needs your attention?"
          className="rounded-control border-border bg-card placeholder:text-muted-foreground focus-visible:ring-ring min-h-12 flex-1 border px-4 text-base transition-shadow outline-none focus-visible:ring-2"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-control bg-primary text-primary-foreground min-h-12 px-6 font-semibold transition-transform hover:brightness-95 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? 'Adding…' : 'Add task'}
        </button>
      </div>
      {error && (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
