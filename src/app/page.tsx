import { TaskBoard } from '@/components/task-board';
import { TaskComposer } from '@/components/task-composer';
import { getTaskCounts, listTasks, type TaskFilter } from '@/lib/tasks';

const validFilters = new Set<TaskFilter>(['all', 'active', 'completed']);

type SearchParams = Promise<{ filter?: string }>;

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filter = validFilters.has(params.filter as TaskFilter)
    ? (params.filter as TaskFilter)
    : 'all';
  const [tasks, rawCounts] = await Promise.all([listTasks(filter), getTaskCounts()]);
  const counts = { all: rawCounts.all, active: rawCounts.active, completed: rawCounts.completed };

  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
      <header className="animate-fade-up mb-8">
        <p className="text-primary mb-3 text-sm font-semibold tracking-[0.18em] uppercase">
          A quieter way to get things done
        </p>
        <h1 className="font-heading text-foreground max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Make space for what matters.
        </h1>
        <p className="text-muted-foreground mt-4 max-w-xl text-base leading-7 text-pretty">
          Capture the next thing, then give it your full attention.
        </p>
      </header>
      <div className="animate-fade-up space-y-6 [animation-delay:80ms]">
        <TaskComposer />
        <TaskBoard tasks={tasks} filter={filter} counts={counts} />
      </div>
    </main>
  );
}
