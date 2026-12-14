"""SQLite persistence for TODO items."""

import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path


class TodoNotFound(Exception):
    """Raised when a requested TODO item does not exist."""


class TodoStore:
    """Persist TODO items in a local SQLite database."""

    def __init__(self, database_path: str | Path) -> None:
        self.database_path = Path(database_path).expanduser()
        self.database_path.parent.mkdir(parents=True, exist_ok=True)
        with self._connection() as connection:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS todos (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
                    completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )

    @contextmanager
    def _connection(self) -> Iterator[sqlite3.Connection]:
        connection = sqlite3.connect(self.database_path, timeout=5)
        connection.row_factory = sqlite3.Row
        try:
            yield connection
            connection.commit()
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()

    @staticmethod
    def _now() -> str:
        return datetime.now(timezone.utc).isoformat(timespec="seconds")

    @staticmethod
    def _to_todo(row: sqlite3.Row) -> dict[str, object]:
        return {
            "id": row["id"],
            "title": row["title"],
            "completed": bool(row["completed"]),
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
        }

    def list_todos(self) -> list[dict[str, object]]:
        with self._connection() as connection:
            rows = connection.execute("SELECT * FROM todos ORDER BY id DESC").fetchall()
        return [self._to_todo(row) for row in rows]

    def create_todo(self, title: str) -> dict[str, object]:
        now = self._now()
        with self._connection() as connection:
            cursor = connection.execute(
                """
                INSERT INTO todos (title, completed, created_at, updated_at)
                VALUES (?, 0, ?, ?)
                """,
                (title, now, now),
            )
            row = connection.execute(
                "SELECT * FROM todos WHERE id = ?", (cursor.lastrowid,)
            ).fetchone()
        return self._to_todo(row)

    def update_todo(
        self,
        todo_id: int,
        *,
        title: str | None = None,
        completed: bool | None = None,
    ) -> dict[str, object]:
        updates: list[str] = []
        values: list[object] = []
        if title is not None:
            updates.append("title = ?")
            values.append(title)
        if completed is not None:
            updates.append("completed = ?")
            values.append(int(completed))
        if not updates:
            raise ValueError("At least one field must be updated")

        updates.append("updated_at = ?")
        values.extend((self._now(), todo_id))
        with self._connection() as connection:
            cursor = connection.execute(
                f"UPDATE todos SET {', '.join(updates)} WHERE id = ?", values
            )
            if cursor.rowcount == 0:
                raise TodoNotFound(todo_id)
            row = connection.execute(
                "SELECT * FROM todos WHERE id = ?", (todo_id,)
            ).fetchone()
        return self._to_todo(row)

    def delete_todo(self, todo_id: int) -> None:
        with self._connection() as connection:
            cursor = connection.execute("DELETE FROM todos WHERE id = ?", (todo_id,))
            if cursor.rowcount == 0:
                raise TodoNotFound(todo_id)
