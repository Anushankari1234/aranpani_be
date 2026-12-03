'use client';

import { FormEvent, useState } from 'react';

type TodoFormProps = {
  onCreate: (title: string) => Promise<void>;
};

export function TodoForm({ onCreate }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Enter a task title.');
      return;
    }

    setIsSaving(true);
    try {
      await onCreate(title);
      setTitle('');
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : 'Unable to save that task.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  const inputClassName = [
    'rounded-control border-border bg-background text-foreground',
    'focus:border-ring focus:ring-ring/20 focus-visible:outline-ring',
    'min-h-11 flex-1 border px-4 text-base transition outline-none',
    'focus:ring-2 focus-visible:outline-2',
  ].join(' ');
  const submitClassName = [
    'rounded-control bg-primary text-primary-foreground min-h-11 px-5',
    'font-semibold transition hover:opacity-90 active:scale-[0.98]',
    'disabled:cursor-not-allowed disabled:opacity-60',
  ].join(' ');

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-container border-border bg-card shadow-card border p-4 sm:p-6"
    >
      <label htmlFor="todo-title" className="text-foreground mb-2 block text-sm font-semibold">
        Add a task <span className="text-destructive">*</span>
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="todo-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What needs your attention?"
          maxLength={160}
          className={inputClassName}
          aria-describedby={error ? 'todo-title-error' : undefined}
        />
        <button type="submit" disabled={isSaving} className={submitClassName}>
          {isSaving ? 'Adding…' : 'Add task'}
        </button>
      </div>
      {error ? (
        <p id="todo-title-error" role="alert" className="text-destructive mt-3 text-sm">
          {error}
        </p>
      ) : null}
    </form>
  );
}
