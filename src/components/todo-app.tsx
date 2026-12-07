'use client';

import { useState } from 'react';
import type { Task } from '@/db/schema';
import { DeleteTaskDialog } from '@/components/delete-task-dialog';
import { TaskForm } from '@/components/task-form';
import { TaskItem } from '@/components/task-item';

type TodoAppProps = { initialTasks: Task[] };
type Filter = 'all' | 'active' | 'completed';

export function TodoApp({ initialTasks }: TodoAppProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [dialogTask, setDialogTask] = useState<Task | null>(null);

  const visibleTasks = initialTasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });
  const activeCount = initialTasks.filter((task) => !task.completed).length;

  function refresh() {
    window.location.reload();
  }

  return (
    <div className="bg-background text-foreground min-h-screen">
      <a
        href="#main-content"
        className={[
          'focus:rounded-control focus:bg-card sr-only focus:not-sr-only focus:absolute',
          'focus:top-4 focus:left-4 focus:z-10 focus:px-4 focus:py-3',
        ].join(' ')}
      >
        Skip to content
      </a>
      <main
        id="main-content"
        className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-6 py-12 sm:py-20"
      >
        <header className="mb-12 animate-[fade-up_250ms_ease-out]">
          <p className="text-primary mb-3 text-sm font-semibold tracking-[0.16em] uppercase">
            Today’s focus
          </p>
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Make room for what matters.
          </h1>
          <p className="text-muted-foreground mt-4 max-w-[52ch] text-base leading-7">
            Capture the next small thing, then give it your full attention.
          </p>
        </header>

        <section className="relative mb-10 animate-[fade-up_250ms_40ms_ease-out_both]">
          <TaskForm onSaved={refresh} />
        </section>

        <section
          aria-labelledby="tasks-heading"
          className="animate-[fade-up_250ms_80ms_ease-out_both]"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="tasks-heading" className="font-heading text-xl font-semibold">
                Your tasks
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                {activeCount} {activeCount === 1 ? 'task' : 'tasks'} left
              </p>
            </div>
            <div
              className="border-border bg-card flex rounded-[var(--radius-control)] border p-1"
              role="group"
              aria-label="Filter tasks"
            >
              {(['all', 'active', 'completed'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={filter === option}
                  className={[
                    'focus:ring-ring min-h-10 rounded-[var(--radius-control)] px-3 text-sm font-medium capitalize transition',
                    'focus-visible:outline-ring focus:ring-2 focus-visible:outline-2',
                    filter === option
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  ].join(' ')}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div
            className={[
              'border-border bg-card overflow-hidden rounded-[var(--radius-container)] border',
              'shadow-[0_8px_30px_rgb(31_41_55/0.06)]',
            ].join(' ')}
          >
            {visibleTasks.length > 0 ? (
              <ul aria-label="Tasks">
                {visibleTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onChanged={refresh}
                    onDelete={setDialogTask}
                  />
                ))}
              </ul>
            ) : initialTasks.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="text-3xl" aria-hidden="true">
                  ○
                </p>
                <h3 className="font-heading mt-4 text-lg font-semibold">A clear start</h3>
                <p className="text-muted-foreground mx-auto mt-2 max-w-[40ch] text-sm leading-6">
                  Add your first task above. Keep it small enough to finish in one sitting.
                </p>
              </div>
            ) : (
              <div className="px-6 py-14 text-center">
                <h3 className="font-heading text-lg font-semibold">Nothing here yet</h3>
                <p className="text-muted-foreground mt-2 text-sm">
                  Try another filter to see your tasks.
                </p>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="text-primary mt-5 font-semibold hover:underline"
                >
                  Show all tasks
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      {dialogTask ? (
        <DeleteTaskDialog
          task={dialogTask}
          onClose={() => setDialogTask(null)}
          onDeleted={() => {
            setDialogTask(null);
            refresh();
          }}
        />
      ) : null}
    </div>
  );
}
