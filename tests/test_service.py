import unittest

from todo_app.service import (
    InvalidTodo,
    parse_create_payload,
    parse_json_object,
    parse_update_payload,
    validate_title,
)


class TodoValidationTests(unittest.TestCase):
    def test_parse_json_object_accepts_json_objects(self) -> None:
        self.assertEqual(
            parse_json_object(b'{"title":"Write tests"}'), {"title": "Write tests"}
        )

    def test_parse_json_object_rejects_invalid_or_non_object_json(self) -> None:
        for body in (b"not-json", b"[]", b"null"):
            with self.subTest(body=body), self.assertRaises(InvalidTodo):
                parse_json_object(body)

    def test_title_is_trimmed_and_length_limited(self) -> None:
        self.assertEqual(validate_title("  Plan the week  "), "Plan the week")
        self.assertEqual(validate_title("x" * 200), "x" * 200)
        for title in ("  ", "x" * 201, 123, None):
            with self.subTest(title=title), self.assertRaises(InvalidTodo):
                validate_title(title)

    def test_create_payload_requires_only_a_title(self) -> None:
        self.assertEqual(parse_create_payload({"title": "Read"}), "Read")
        for payload in ({}, {"title": ""}, {"title": "Read", "extra": True}):
            with self.subTest(payload=payload), self.assertRaises(InvalidTodo):
                parse_create_payload(payload)

    def test_update_payload_accepts_title_and_completion(self) -> None:
        self.assertEqual(
            parse_update_payload({"title": "Review", "completed": False}),
            {"title": "Review", "completed": False},
        )

    def test_update_payload_rejects_empty_unknown_or_invalid_fields(self) -> None:
        for payload in ({}, {"unknown": 1}, {"completed": 1}, {"title": "  "}):
            with self.subTest(payload=payload), self.assertRaises(InvalidTodo):
                parse_update_payload(payload)


if __name__ == "__main__":
    unittest.main()
