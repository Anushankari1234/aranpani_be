'use client';

type Todo = { id: number; title: string; completed: boolean };

type TodoRowProps = {
  todo: Todo;
  isEditing: boolean;
  editingTitle: string;
  onToggle: () => void;
  onStartEditing: () => void;
  onChangeTitle: (title: string) => void;
  onSave: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
};

export function TodoRow({
  todo,
  isEditing,
  editingTitle,
  onToggle,
  onStartEditing,
  onChangeTitle,
  onSave,
  onCancelEdit,
  onDelete,
}: TodoRowProps) {
  const toggleClassName = [
    'focus:ring-ring/30 focus-visible:outline-ring grid size-6 shrink-0',
    'place-items-center rounded-full border-2 transition focus:ring-2 focus:outline-none',
    'focus-visible:outline-2',
    todo.completed
      ? 'border-success bg-success text-primary-foreground'
      : 'border-muted-foreground hover:border-primary',
  ].join(' ');
  const titleClassName = [
    'min-w-0 flex-1 text-base break-words',
    todo.completed ? 'text-muted-foreground line-through' : 'text-foreground',
  ].join(' ');

  return (
    <li className="first:rounded-t-container last:rounded-b-container hover:bg-muted/40 flex min-h-16 items-center gap-3 px-4 py-3 sm:px-5">
      <button
        type="button"
        onClick={onToggle}
        aria-label={todo.completed ? `Mark ${todo.title} active` : `Complete ${todo.title}`}
        className={toggleClassName}
      >
        {todo.completed ? '✓' : null}
      </button>
      {isEditing ? (
        <input
          autoFocus
          value={editingTitle}
          onChange={(event) => onChangeTitle(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') onSave();
            if (event.key === 'Escape') onCancelEdit();
          }}
          className="rounded-control border-ring bg-background focus-visible:outline-ring min-h-10 min-w-0 flex-1 border px-3 text-base outline-none focus-visible:outline-2"
          aria-label={`Edit ${todo.title}`}
        />
      ) : (
        <span className={titleClassName}>{todo.title}</span>
      )}
      <div className="flex shrink-0 gap-1">
        {isEditing ? (
          <button
            type="button"
            onClick={onSave}
            className="rounded-control text-primary hover:bg-muted focus-visible:outline-ring min-h-10 px-3 text-sm font-semibold focus-visible:outline-2"
          >
            Save
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartEditing}
            className="rounded-control text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-ring min-h-10 px-3 text-sm font-semibold focus-visible:outline-2"
          >
            Edit
          </button>
        )}
        <button
          type="button"
          onClick={onDelete}
          className="rounded-control text-destructive hover:bg-destructive/10 focus-visible:outline-ring min-h-10 px-3 text-sm font-semibold focus-visible:outline-2"
        >
          Delete
        </button>
      </div>
    </li>
  );
}
