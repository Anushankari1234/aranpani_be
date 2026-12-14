import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('page provides a document title and semantic Hello World heading', () => {
  assert.match(page, /<title>Hello, world!<\/title>/);
  assert.match(page, /<main\b[\s\S]*?<h1>Hello, world!<\/h1>[\s\S]*?<\/main>/);
});

test('page loads its stylesheet', () => {
  assert.match(page, /<link rel="stylesheet" href="\.\/styles\.css"\s*\/>/);
});
