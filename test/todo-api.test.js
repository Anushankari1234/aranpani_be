import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createTodoServer } from "../src/server.js";
import { TodoStore } from "../src/todo-store.js";

async function startApi(t, filePath) {
  const server = createTodoServer({ store: new TodoStore(filePath) });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  let closed = false;
  const close = async () => {
    if (closed) {
      return;
    }
    closed = true;
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  };
  t.after(close);
  return { baseUrl: `http://127.0.0.1:${server.address().port}`, close };
}

async function makeStorePath(t) {
  const directory = await mkdtemp(join(tmpdir(), "aranpani-todos-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return join(directory, "todos.json");
}

test("creates, lists, updates and deletes todos", async (t) => {
  const { baseUrl } = await startApi(t, await makeStorePath(t));

  const createResponse = await fetch(`${baseUrl}/todos`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      title: "  Write tests  ",
      description: "Cover the API",
    }),
  });
  assert.equal(createResponse.status, 201);
  const created = await createResponse.json();
  assert.equal(created.title, "Write tests");
  assert.equal(created.description, "Cover the API");
  assert.equal(created.completed, false);
  assert.ok(created.id);
  assert.ok(created.createdAt);
  assert.equal(created.updatedAt, created.createdAt);

  const listResponse = await fetch(`${baseUrl}/todos`);
  assert.deepEqual(await listResponse.json(), [created]);

  const updateResponse = await fetch(`${baseUrl}/todos/${created.id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ completed: true }),
  });
  assert.equal(updateResponse.status, 200);
  const updated = await updateResponse.json();
  assert.equal(updated.completed, true);
  assert.equal(updated.title, created.title);

  const deleteResponse = await fetch(`${baseUrl}/todos/${created.id}`, {
    method: "DELETE",
  });
  assert.equal(deleteResponse.status, 204);
  assert.deepEqual(await (await fetch(`${baseUrl}/todos`)).json(), []);
});

test("validates todo fields and reports missing todos", async (t) => {
  const { baseUrl } = await startApi(t, await makeStorePath(t));

  const invalidCreate = await fetch(`${baseUrl}/todos`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "   " }),
  });
  assert.equal(invalidCreate.status, 400);
  assert.match((await invalidCreate.json()).error, /Title/);

  const invalidJson = await fetch(`${baseUrl}/todos`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{invalid",
  });
  assert.equal(invalidJson.status, 400);

  const invalidPatch = await fetch(`${baseUrl}/todos/missing`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ completed: "yes" }),
  });
  assert.equal(invalidPatch.status, 400);

  const missingDelete = await fetch(`${baseUrl}/todos/missing`, {
    method: "DELETE",
  });
  assert.equal(missingDelete.status, 404);
});

test("persists todos across server restarts and safely handles concurrent writes", async (t) => {
  const filePath = await makeStorePath(t);
  const firstApi = await startApi(t, filePath);

  const responses = await Promise.all(
    ["First", "Second", "Third"].map((title) =>
      fetch(`${firstApi.baseUrl}/todos`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title }),
      }),
    ),
  );
  assert.ok(responses.every((response) => response.status === 201));

  await firstApi.close();

  const restartedApi = await startApi(t, filePath);
  const todos = await (await fetch(`${restartedApi.baseUrl}/todos`)).json();
  assert.deepEqual(todos.map((todo) => todo.title).sort(), [
    "First",
    "Second",
    "Third",
  ]);
});
