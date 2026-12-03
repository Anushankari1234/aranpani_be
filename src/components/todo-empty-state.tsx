'use client';

type TodoEmptyStateProps = {
  hasTodos: boolean;
  onClearFilter: () => void;
};

export function TodoEmptyState({ hasTodos, onClearFilter }: TodoEmptyStateProps) {
  if (!hasTodos) {
    return (
      <div className="rounded-container border-border border border-dashed px-6 py-12 text-center">
        <p className="font-heading text-foreground text-xl font-semibold">A clear slate.</p>
        <p className="text-muted-foreground mx-auto mt-2 max-w-md">
          Add your first task above and keep the important work moving.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-container border-border border border-dashed px-6 py-12 text-center">
      <p className="font-heading text-foreground text-xl font-semibold">
        No tasks match this filter.
      </p>
      <button
        type="button"
        onClick={onClearFilter}
        className="text-primary focus-visible:outline-ring mt-4 font-semibold hover:underline focus-visible:outline-2"
      >
        Show all tasks
      </button>
    </div>
  );
}
