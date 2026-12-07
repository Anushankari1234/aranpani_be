import Link from 'next/link';
import type { Task } from '@/db/schema';
import { TaskRow } from './task-row';

const filters = [
  { value: 'all', label: 'All tasks' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
] as const;

type TaskFilter = (typeof filters)[number]['value'];

export function TaskBoard({
  tasks,
  filter,
  counts,
}: {
  tasks: Task[];
  filter: TaskFilter;
  counts: Record<TaskFilter, number>;
}) {
  return (
    <section
      aria-labelledby="task-list-heading"
      className="rounded-container border-border bg-card overflow-hidden border shadow-sm"
    >
      <div className="border-border flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4 sm:px-6">
        <h2 id="task-list-heading" className="font-heading text-lg font-semibold">
          Your tasks
        </h2>
        <nav aria-label="Task filters" className="rounded-control bg-muted flex p-1">
          {filters.map((option) => (
            <Link
              key={option.value}
              href={option.value === 'all' ? '/' : `/?filter=${option.value}`}
              aria-current={filter === option.value ? 'page' : undefined}
              className={`focus-visible:outline-ring rounded-[6px] px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 ${filter === option.value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {option.label}{' '}
              <span className="text-muted-foreground ml-1 text-xs tabular-nums">
                {counts[option.value]}
              </span>
            </Link>
          ))}
        </nav>
      </div>
      {tasks.length > 0 ? (
        <ul className="px-5 sm:px-6">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </ul>
      ) : (
        <div className="px-6 py-16 text-center">
          <div
            className="bg-primary/10 text-primary mx-auto mb-4 grid size-12 place-items-center rounded-full text-2xl"
            aria-hidden="true"
          >
            ✓
          </div>
          <p className="font-heading text-lg font-semibold">
            {filter === 'all' ? 'Your list is clear' : `No ${filter} tasks`}
          </p>
          <p className="text-muted-foreground mt-2 text-sm">
            {filter === 'all'
              ? 'Add a task above to get started.'
              : 'Try another filter to see more.'}
          </p>
        </div>
      )}
    </section>
  );
}
