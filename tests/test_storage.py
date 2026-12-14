import tempfile
import unittest
from pathlib import Path

from todo_app.storage import TodoNotFound, TodoStore


class TodoStoreTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.database_path = Path(self.temp_dir.name) / "data" / "todos.sqlite3"
        self.store = TodoStore(self.database_path)

    def tearDown(self) -> None:
        self.temp_dir.cleanup()

    def test_create_and_list_todos(self) -> None:
        first = self.store.create_todo("Buy groceries")
        second = self.store.create_todo("Call Sam")

        self.assertEqual(first["title"], "Buy groceries")
        self.assertFalse(first["completed"])
        self.assertEqual(
            [todo["id"] for todo in self.store.list_todos()],
            [second["id"], first["id"]],
        )

    def test_update_title_and_completion(self) -> None:
        todo = self.store.create_todo("Draft notes")

        updated = self.store.update_todo(
            todo["id"], title="Review notes", completed=True
        )

        self.assertEqual(updated["title"], "Review notes")
        self.assertTrue(updated["completed"])
        self.assertEqual(updated["id"], todo["id"])

    def test_can_set_completion_back_to_false(self) -> None:
        todo = self.store.create_todo("Finish report")
        self.store.update_todo(todo["id"], completed=True)

        updated = self.store.update_todo(todo["id"], completed=False)

        self.assertFalse(updated["completed"])

    def test_delete_and_missing_items(self) -> None:
        todo = self.store.create_todo("Archive a file")
        self.store.delete_todo(todo["id"])
        self.assertEqual(self.store.list_todos(), [])

        with self.assertRaises(TodoNotFound):
            self.store.delete_todo(todo["id"])
        with self.assertRaises(TodoNotFound):
            self.store.update_todo(todo["id"], completed=True)

    def test_todos_persist_after_reopening_database(self) -> None:
        todo = self.store.create_todo("Remember this")

        reopened_store = TodoStore(self.database_path)

        self.assertEqual(reopened_store.list_todos()[0]["id"], todo["id"])


if __name__ == "__main__":
    unittest.main()
