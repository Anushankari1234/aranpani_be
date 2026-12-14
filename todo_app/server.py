"""HTTP server for the TODO app and its JSON API."""

import json
import os
import re
from functools import partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from todo_app.service import (
    InvalidTodo,
    parse_create_payload,
    parse_json_object,
    parse_update_payload,
)
from todo_app.storage import TodoNotFound, TodoStore

MAX_REQUEST_BYTES = 1_048_576
STATIC_FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/app.js": ("app.js", "text/javascript; charset=utf-8"),
    "/styles.css": ("styles.css", "text/css; charset=utf-8"),
}


def is_local_host(host_header: str | None, port: int) -> bool:
    """Accept only Host values that address this loopback-only app."""
    if not host_header:
        return False
    allowed_hosts = {f"localhost:{port}", f"127.0.0.1:{port}"}
    if port == 80:
        allowed_hosts.update({"localhost", "127.0.0.1"})
    return host_header.strip().lower() in allowed_hosts


class RequestError(Exception):
    """An HTTP request error with a client-facing status code."""

    def __init__(self, status: int, message: str) -> None:
        super().__init__(message)
        self.status = status


class TodoRequestHandler(BaseHTTPRequestHandler):
    """Serve the static app and `/api/todos` endpoints."""

    server_version = "TodoApp/1.0"
    sys_version = ""

    def __init__(self, *args: object, store: TodoStore, **kwargs: object) -> None:
        self.store = store
        super().__init__(*args, **kwargs)

    def parse_request(self) -> bool:
        if not super().parse_request():
            return False
        if not is_local_host(self.headers.get("Host"), self.server.server_port):
            self._send_error_json(400, "Host header must target the local app")
            self.close_connection = True
            return False
        return True

    def _send_json(self, status: int, payload: object) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_empty(self, status: int) -> None:
        self.send_response(status)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _send_error_json(self, status: int, message: str) -> None:
        self._send_json(status, {"error": message})

    def _read_json(self) -> dict[str, object]:
        content_type = self.headers.get("Content-Type", "")
        if content_type.split(";", maxsplit=1)[0].strip().lower() != "application/json":
            raise RequestError(415, "Content-Type must be application/json")

        raw_length = self.headers.get("Content-Length")
        if raw_length is None:
            raise RequestError(400, "Content-Length is required")
        try:
            length = int(raw_length)
        except ValueError as error:
            raise RequestError(400, "Content-Length must be an integer") from error
        if length < 0:
            raise RequestError(400, "Content-Length must not be negative")
        if length > MAX_REQUEST_BYTES:
            raise RequestError(413, "Request body is too large")

        body = self.rfile.read(length)
        if len(body) != length:
            raise RequestError(400, "Request body was incomplete")
        return parse_json_object(body)

    def _path(self) -> str:
        return urlsplit(self.path).path

    def _todo_id(self, path: str) -> int | None:
        match = re.fullmatch(r"/api/todos/([1-9][0-9]*)", path)
        if match is None:
            return None
        todo_id = int(match.group(1))
        if todo_id > 9_223_372_036_854_775_807:
            return None
        return todo_id

    def _serve_static(self, path: str) -> bool:
        file_info = STATIC_FILES.get(path)
        if file_info is None:
            return False
        filename, content_type = file_info
        body = (Path(__file__).parent / "static" / filename).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)
        return True

    def do_GET(self) -> None:
        path = self._path()
        if path == "/api/todos":
            self._send_json(200, self.store.list_todos())
            return
        if self._serve_static(path):
            return
        self._send_error_json(404, "Not found")

    def do_POST(self) -> None:
        if self._path() != "/api/todos":
            self._send_error_json(404, "Not found")
            return
        try:
            payload = self._read_json()
            title = parse_create_payload(payload)
        except RequestError as error:
            self._send_error_json(error.status, str(error))
            return
        except InvalidTodo as error:
            self._send_error_json(400, str(error))
            return
        self._send_json(201, self.store.create_todo(title))

    def do_PATCH(self) -> None:
        todo_id = self._todo_id(self._path())
        if todo_id is None:
            self._send_error_json(404, "Not found")
            return
        try:
            payload = self._read_json()
            updates = parse_update_payload(payload)
            todo = self.store.update_todo(todo_id, **updates)
        except RequestError as error:
            self._send_error_json(error.status, str(error))
            return
        except InvalidTodo as error:
            self._send_error_json(400, str(error))
            return
        except TodoNotFound:
            self._send_error_json(404, "TODO item not found")
            return
        self._send_json(200, todo)

    def do_DELETE(self) -> None:
        todo_id = self._todo_id(self._path())
        if todo_id is None:
            self._send_error_json(404, "Not found")
            return
        try:
            self.store.delete_todo(todo_id)
        except TodoNotFound:
            self._send_error_json(404, "TODO item not found")
            return
        self._send_empty(204)


def create_server(port: int, database_path: str | Path) -> ThreadingHTTPServer:
    """Create a loopback-only server for the requested port and database."""
    store = TodoStore(database_path)
    handler = partial(TodoRequestHandler, store=store)
    return ThreadingHTTPServer(("127.0.0.1", port), handler)


def main() -> None:
    port = int(os.environ.get("TODO_PORT", "8000"))
    if not 0 <= port <= 65_535:
        raise ValueError("TODO_PORT must be between 0 and 65535")
    database_path = os.environ.get("TODO_DB_PATH", "todos.sqlite3")
    server = create_server(port, database_path)
    print(f"TODO app running at http://127.0.0.1:{server.server_port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping TODO app")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
