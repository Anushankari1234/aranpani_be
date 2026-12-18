# Todo API

A minimal REST API for managing todos. The runtime uses only Node.js built-ins and stores data in a local JSON file.

## Requirements

- Node.js 22 or newer
- npm

## Install and run

```sh
npm ci
npm run lint
npm run format:check
npm test
npm run build
npm start
```

By default, the service listens on `127.0.0.1:3000` and stores todos in `data/todos.json` (created on the first write). Configure `PORT`, `HOST`, or `TODO_DATA_FILE` to change these defaults.

## API

### `GET /todos`

Returns all todos as a JSON array.

### `POST /todos`

Creates a todo. `title` is required; `description` defaults to an empty string and `completed` defaults to `false`.

```sh
curl -X POST http://127.0.0.1:3000/todos \
  -H 'content-type: application/json' \
  -d '{"title":"Buy groceries","description":"Milk and bread"}'
```

Titles are trimmed and must contain 1–200 characters. Descriptions may contain up to 2,000 characters. A successful create returns `201` and the todo object:

```json
{
  "id": "generated-uuid",
  "title": "Buy groceries",
  "description": "Milk and bread",
  "completed": false,
  "createdAt": "2025-01-01T12:00:00.000Z",
  "updatedAt": "2025-01-01T12:00:00.000Z"
}
```

### `PATCH /todos/:id`

Updates one or more of `title`, `description`, and `completed`. It returns the updated object, or `404` if the ID does not exist.

```sh
curl -X PATCH http://127.0.0.1:3000/todos/TODO_ID \
  -H 'content-type: application/json' \
  -d '{"completed":true}'
```

### `DELETE /todos/:id`

Deletes a todo and returns `204`, or returns `404` if it does not exist.

Invalid JSON and invalid fields return `400`; request bodies larger than 1 MB return `413`.

## Development checks

- `npm run lint` — ESLint checks JavaScript source and tests.
- `npm run format` — format files with Prettier.
- `npm run format:check` — verify formatting without changing files.
- `npm test` — run the API and persistence tests with Node's built-in test runner.
- `npm run build` — syntax-check source and test files.

The JSON-file store is intended for a local, single-process starter service; it is not designed for multiple server instances writing to shared storage.
