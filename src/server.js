import { createServer } from "node:http";
import { resolve } from "node:path";
import { TodoStore } from "./todo-store.js";

const MAX_BODY_BYTES = 1_000_000;
const ALLOWED_TODO_FIELDS = new Set(["title", "description", "completed"]);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createTodoServer({ store } = {}) {
  const todoStore =
    store ??
    new TodoStore(resolve(process.env.TODO_DATA_FILE ?? "data/todos.json"));

  return createServer((request, response) => {
    void handleRequest(request, response, todoStore).catch((error) => {
      handleServerError(response, error);
    });
  });
}

async function handleRequest(request, response, store) {
  const url = new URL(request.url, "http://localhost");
  const method = request.method;

  if (url.pathname === "/todos" && method === "GET") {
    sendJson(response, 200, await store.list());
    return;
  }

  if (url.pathname === "/todos" && method === "POST") {
    const body = await readJson(request);
    const values = validateTodo(body, { creating: true });
    sendJson(response, 201, await store.create(values));
    return;
  }

  const match = url.pathname.match(/^\/todos\/([^/]+)$/);
  if (match && method === "PATCH") {
    const body = await readJson(request);
    const updates = validateTodo(body, { creating: false });
    const todo = await store.update(decodeId(match[1]), updates);
    if (!todo) {
      throw new HttpError(404, "Todo not found.");
    }
    sendJson(response, 200, todo);
    return;
  }

  if (match && method === "DELETE") {
    const deleted = await store.delete(decodeId(match[1]));
    if (!deleted) {
      throw new HttpError(404, "Todo not found.");
    }
    response.writeHead(204);
    response.end();
    return;
  }

  throw new HttpError(404, "Route not found.");
}

function decodeId(encodedId) {
  try {
    return decodeURIComponent(encodedId);
  } catch {
    throw new HttpError(400, "Todo ID is invalid.");
  }
}

function validateTodo(body, { creating }) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be a JSON object.");
  }

  for (const key of Object.keys(body)) {
    if (!ALLOWED_TODO_FIELDS.has(key)) {
      throw new HttpError(400, `Unknown todo field: ${key}.`);
    }
  }

  const values = {};
  if (creating || Object.hasOwn(body, "title")) {
    if (typeof body.title !== "string") {
      throw new HttpError(400, "Title must be a string.");
    }
    values.title = body.title.trim();
    if (values.title.length === 0 || values.title.length > 200) {
      throw new HttpError(400, "Title must contain 1 to 200 characters.");
    }
  }

  if (creating || Object.hasOwn(body, "description")) {
    const description =
      creating && body.description === undefined ? "" : body.description;
    if (typeof description !== "string" || description.length > 2_000) {
      throw new HttpError(
        400,
        "Description must be a string of at most 2000 characters.",
      );
    }
    values.description = description;
  }

  if (Object.hasOwn(body, "completed")) {
    if (typeof body.completed !== "boolean") {
      throw new HttpError(400, "Completed must be a boolean.");
    }
    values.completed = body.completed;
  }

  if (!creating && Object.keys(values).length === 0) {
    throw new HttpError(400, "Provide at least one todo field to update.");
  }

  return values;
}

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      throw new HttpError(413, "Request body is too large.");
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Request body must contain valid JSON.");
  }
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

export function handleServerError(response, error) {
  const status = error instanceof HttpError ? error.status : 500;
  const message =
    error instanceof HttpError ? error.message : "Internal server error.";
  sendJson(response, status, { error: message });
}
