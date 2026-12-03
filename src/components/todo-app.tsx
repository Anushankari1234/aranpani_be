'use client';

import { useCallback, useEffect, useState } from 'react';
import { TodoForm } from './todo-form';
import { TodoList } from './todo-list';

type Todo = { id: number; title: string; completed: boolean };

type ApiResponse = { error?: string; todo?: Todo; todos?: Todo[] };

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  const body = (await response.json().catch(() => ({}))) as ApiResponse;
  if (!response.ok) throw new Error(body.error ?? 'Something went wrong.');
  return body as T;
}

export function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadTodos = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const result = await request<ApiResponse>('/api/todos');
      setTodos(result.todos ?? []);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load your tasks.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await loadTodos();
    };
    void load();
  }, [loadTodos]);

  async function createTodo(title: string) {
    const result = await request<ApiResponse>('/api/todos', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
    if (result.todo) setTodos((current) => [result.todo as Todo, ...current]);
  }

  async function updateTodo(todo: Todo, input: Partial<Todo>) {
    const result = await request<ApiResponse>(`/api/todos/${todo.id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    if (result.todo)
      setTodos((current) =>
        current.map((item) => (item.id === todo.id ? (result.todo as Todo) : item))
      );
  }

  async function deleteTodo(todo: Todo) {
    await request(`/api/todos/${todo.id}`, { method: 'DELETE' });
    setTodos((current) => current.filter((item) => item.id !== todo.id));
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl px-4 pt-12 pb-16 sm:px-6 sm:pt-20">
      <header className="mb-8 max-w-xl">
        <p className="text-primary mb-3 text-sm font-semibold tracking-[0.18em] uppercase">
          Today, made manageable
        </p>
        <h1 className="font-heading text-foreground text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          Your next right thing.
        </h1>
        <p className="text-muted-foreground mt-4 text-lg leading-8 text-pretty">
          A calm, simple space for the tasks that deserve your attention.
        </p>
      </header>

      <TodoForm onCreate={createTodo} />
      {isLoading ? (
        <div role="status" className="mt-8 space-y-3">
          <div className="rounded-container bg-muted h-16 animate-pulse" />
          <div className="rounded-container bg-muted h-16 animate-pulse" />
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-container border-destructive/40 bg-destructive/10 mt-8 border p-5"
        >
          <p className="text-foreground font-semibold">We couldn’t load your tasks.</p>
          <p className="text-muted-foreground mt-1 text-sm">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadTodos()}
            className="rounded-control bg-primary text-primary-foreground mt-4 min-h-11 px-4 font-semibold"
          >
            Try again
          </button>
        </div>
      ) : (
        <TodoList
          todos={todos}
          onToggle={(todo) => updateTodo(todo, { completed: !todo.completed })}
          onEdit={(todo, title) => updateTodo(todo, { title })}
          onDelete={deleteTodo}
        />
      )}
    </main>
  );
}
