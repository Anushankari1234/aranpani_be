'use client';

import { useState } from 'react';
import { DeleteTodoDialog } from './delete-todo-dialog';
import { TodoEmptyState } from './todo-empty-state';
import { TodoFilters } from './todo-filters';
import { TodoRow } from './todo-row';

type Todo = { id: number; title: string; completed: boolean };
type Filter = 'all' | 'active' | 'completed';

type TodoListProps = {
  todos: Todo[];
  onToggle: (todo: Todo) => Promise<void>;
  onEdit: (todo: Todo, title: string) => Promise<void>;
  onDelete: (todo: Todo) => Promise<void>;
};

export function TodoList({ todos, onToggle, onEdit, onDelete }: TodoListProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Todo | null>(null);
  const [actionError, setActionError] = useState('');

  const visibleTodos = todos.filter(
    (todo) => filter === 'all' || (filter === 'active' ? !todo.completed : todo.completed)
  );

  async function runAction(action: () => Promise<void>) {
    setActionError('');
    try {
      await action();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Something went wrong.');
    }
  }

  function startEditing(todo: Todo) {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  }

  async function saveEdit(todo: Todo) {
    if (!editingTitle.trim()) {
      setActionError('Enter a task title.');
      return;
    }
    await runAction(async () => {
      await onEdit(todo, editingTitle);
      setEditingId(null);
    });
  }

  return (
    <section aria-labelledby="task-list-heading" className="mt-8">
      <div className="border-border flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="task-list-heading"
            className="font-heading text-foreground text-2xl font-semibold tracking-tight"
          >
            Your tasks
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {todos.length} saved {todos.length === 1 ? 'task' : 'tasks'}
          </p>
        </div>
        <TodoFilters filter={filter} onChange={setFilter} />
      </div>

      {actionError ? (
        <p role="alert" className="text-destructive mt-4 text-sm">
          {actionError}
        </p>
      ) : null}

      {todos.length === 0 || visibleTodos.length === 0 ? (
        <TodoEmptyState hasTodos={todos.length > 0} onClearFilter={() => setFilter('all')} />
      ) : (
        <ul
          className="divide-border rounded-container border-border bg-card shadow-card divide-y border"
          aria-label="Todo items"
        >
          {visibleTodos.map((todo) => (
            <TodoRow
              key={todo.id}
              todo={todo}
              isEditing={editingId === todo.id}
              editingTitle={editingTitle}
              onToggle={() => void runAction(() => onToggle(todo))}
              onStartEditing={() => startEditing(todo)}
              onChangeTitle={setEditingTitle}
              onSave={() => void saveEdit(todo)}
              onCancelEdit={() => setEditingId(null)}
              onDelete={() => setDeleteTarget(todo)}
            />
          ))}
        </ul>
      )}

      {deleteTarget ? (
        <DeleteTodoDialog
          todo={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() =>
            void runAction(async () => {
              await onDelete(deleteTarget);
              setDeleteTarget(null);
            })
          }
        />
      ) : null}
    </section>
  );
}
