'use client';

import { useRef } from 'react';

export function DeleteTaskDialog({
  taskId,
  taskTitle,
  pending,
  onConfirm,
}: {
  taskId: number;
  taskTitle: string;
  pending: boolean;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="rounded-control text-destructive hover:bg-destructive/10 focus-visible:outline-ring min-h-10 px-3 text-sm font-medium focus-visible:outline-2"
      >
        Delete
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`delete-task-title-${taskId}`}
        className="rounded-container border-border bg-card text-card-foreground backdrop:bg-foreground/30 border p-0 shadow-xl"
      >
        <div className="w-[min(100vw-2rem,28rem)] space-y-4 p-6">
          <h2 id={`delete-task-title-${taskId}`} className="font-heading text-xl font-semibold">
            Delete this task?
          </h2>
          <p className="text-muted-foreground text-sm">
            “{taskTitle}” will be permanently removed.
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="rounded-control hover:bg-muted min-h-11 px-4 font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                dialog.current?.close();
              }}
              disabled={pending}
              className="rounded-control bg-destructive text-primary-foreground min-h-11 px-4 font-semibold disabled:opacity-60"
            >
              {pending ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
