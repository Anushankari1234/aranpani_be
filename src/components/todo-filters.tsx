'use client';

type Filter = 'all' | 'active' | 'completed';

type TodoFiltersProps = {
  filter: Filter;
  onChange: (filter: Filter) => void;
};

export function TodoFilters({ filter, onChange }: TodoFiltersProps) {
  return (
    <div className="rounded-control bg-muted flex gap-1 p-1" aria-label="Filter tasks">
      {(['all', 'active', 'completed'] as Filter[]).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`rounded-control focus-visible:outline-ring min-h-10 px-3 text-sm font-medium capitalize transition focus-visible:outline-2 ${filter === option ? 'bg-card text-foreground shadow-card' : 'text-muted-foreground hover:text-foreground'}`}
          aria-pressed={filter === option}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
