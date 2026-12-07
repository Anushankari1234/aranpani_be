'use client';

import { useEffect, useTransition } from 'react';
import { deleteTaskAction } from '@/app/actions';
import type { Task } from '@/db/schema';

type DeleteTaskDialogProps = {
  task: Task;
  onClose: () => void;
  onDeleted: () => void;
};

export function DeleteTaskDialog({ task, onClose, onDeleted }: DeleteTaskDialogProps) {
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  function confirmDelete() {
    const data = new FormData();
    data.set('id', String(task.id));
    startTransition(async () => {
      const result = await deleteTaskAction(data);
      if (result.success) onDeleted();
    });
  }

  return (
    <div
      className="bg-foreground/40 fixed inset-0 z-20 grid place-items-center p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="bg-card w-full max-w-md rounded-[var(--radius-container)] p-6 shadow-2xl"
      >
        <h2 id="delete-title" className="font-heading text-xl font-semibold">
          Delete “{task.title}”?
        </h2>
        <p className="text-muted-foreground mt-2 text-sm leading-6">
          This task will be removed permanently from this device.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground focus:ring-ring focus-visible:outline-ring min-h-11 rounded-[var(--radius-control)] px-4 text-sm font-semibold focus:ring-2 focus-visible:outline-2"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground focus:ring-ring focus-visible:outline-ring min-h-11 rounded-[var(--radius-control)] px-4 text-sm font-semibold transition hover:opacity-90 focus:ring-2 focus-visible:outline-2 disabled:opacity-60"
          >
            {isPending ? 'Deleting…' : 'Delete task'}
          </button>
        </div>
      </div>
    </div>
  );
}
