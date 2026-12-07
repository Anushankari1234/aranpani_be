import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import { test } from 'node:test';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { tasks } from '@/db/schema';
import { createTaskService } from '@/lib/task-service';

function makeService() {
  const sqlite = new Database(':memory:');
  sqlite.exec(`
    CREATE TABLE tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
  const database = drizzle(sqlite, { schema: { tasks } });
  return { database, service: createTaskService(database) };
}

test('creates and reads tasks through SQLite', () => {
  const { service } = makeService();
  const created = service.create('Plan the next release');

  assert.equal(created.title, 'Plan the next release');
  assert.equal(service.list()[0]?.id, created.id);
});

test('rejects blank titles and invalid ids', () => {
  const { service } = makeService();

  assert.throws(() => service.create('   '), /Enter a task title/);
  assert.throws(() => service.updateTitle(0, 'Valid title'), /expected number to be >0/);
});

test('updates completion and title, then deletes a task', () => {
  const { service } = makeService();
  const created = service.create('Draft the summary');

  const completed = service.setCompleted(created.id, true);
  assert.equal(completed.completed, true);
  assert.equal(service.updateTitle(created.id, 'Send the summary').title, 'Send the summary');

  service.remove(created.id);
  assert.equal(service.list().length, 0);
  assert.throws(() => service.remove(created.id), /Task not found/);
});
