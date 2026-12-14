# Local TODO app

A small, single-user TODO app with a browser interface, a JSON API, and SQLite persistence. It uses only Python's standard library at runtime.

## Run

Requires Python 3.10 or newer.

```sh
python3 -m todo_app
```

Open <http://127.0.0.1:8000>. The server binds to loopback only. Stop it with `Ctrl+C`.

By default, the database is created as `todos.sqlite3` in the current directory. Set `TODO_DB_PATH` to use another local file, and `TODO_PORT` to choose another port:

```sh
TODO_DB_PATH=./data/todos.sqlite3 TODO_PORT=8080 python3 -m todo_app
```

## API

All API bodies use JSON. Titles are trimmed and must contain 1–200 characters.

| Method | Path | Behavior |
| --- | --- | --- |
| `GET` | `/api/todos` | List todos, newest first |
| `POST` | `/api/todos` | Create with `{"title":"Plan the week"}` |
| `PATCH` | `/api/todos/{id}` | Update `title`, `completed`, or both |
| `DELETE` | `/api/todos/{id}` | Delete a todo |

Validation errors return `400`, unsupported request content types return `415`, and missing items return `404`. The app has no authentication and is intended for local use only; it always listens on `127.0.0.1`.

## Development checks

Install the development tools, then run the complete test, lint, format, and syntax checks:

```sh
python3 -m pip install -r requirements-dev.txt
python3 -m unittest discover -s tests -v
ruff check .
ruff format --check .
python3 -m compileall -q todo_app tests
node --check todo_app/static/app.js
```
