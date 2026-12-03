'use client';

type Todo = { id: number; title: string; completed: boolean };

type DeleteTodoDialogProps = {
  todo: Todo;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteTodoDialog({ todo, onCancel, onConfirm }: DeleteTodoDialogProps) {
  return (
    <div
      className="bg-foreground/30 fixed inset-0 z-10 grid place-items-center p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="rounded-container bg-card shadow-modal w-full max-w-md p-6"
      >
        <h3 id="delete-title" className="font-heading text-foreground text-xl font-semibold">
          Delete “{todo.title}”?
        </h3>
        <p className="text-muted-foreground mt-2">
          This task will be permanently removed from your list.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-control border-border text-foreground hover:bg-muted min-h-11 border px-4 font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-control bg-destructive text-primary-foreground focus-visible:outline-ring min-h-11 px-4 font-semibold hover:opacity-90 focus-visible:outline-2"
          >
            Delete task
          </button>
        </div>
      </div>
    </div>
  );
}
