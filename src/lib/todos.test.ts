import assert from 'node:assert/strict';
import test from 'node:test';
import { createTodo, todoInputSchema } from './todos';

test('validates todo titles', () => {
  assert.equal(todoInputSchema.safeParse({ title: 'Ship the first version' }).success, true);
  assert.equal(todoInputSchema.safeParse({ title: '   ' }).success, false);
});

test('persists a created todo', () => {
  const todo = createTodo('Write a focused test');
  assert.equal(todo.title, 'Write a focused test');
  assert.equal(todo.completed, false);
});
