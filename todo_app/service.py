"""Input validation for the TODO API."""

import json
from typing import Any

MAX_TITLE_LENGTH = 200


class InvalidTodo(ValueError):
    """Raised when a TODO request contains invalid data."""


def parse_json_object(body: bytes) -> dict[str, Any]:
    try:
        value = json.loads(body)
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise InvalidTodo("Request body must be a JSON object") from error
    if not isinstance(value, dict):
        raise InvalidTodo("Request body must be a JSON object")
    return value


def validate_title(value: Any) -> str:
    if not isinstance(value, str):
        raise InvalidTodo("title must be a string")
    title = value.strip()
    if not title:
        raise InvalidTodo("title must not be empty")
    if len(title) > MAX_TITLE_LENGTH:
        raise InvalidTodo(f"title must be at most {MAX_TITLE_LENGTH} characters")
    return title


def parse_create_payload(payload: dict[str, Any]) -> str:
    if set(payload) != {"title"}:
        raise InvalidTodo("Create requests must contain only title")
    return validate_title(payload["title"])


def parse_update_payload(payload: dict[str, Any]) -> dict[str, object]:
    if not payload:
        raise InvalidTodo("At least one field must be provided")
    unknown_fields = set(payload) - {"title", "completed"}
    if unknown_fields:
        raise InvalidTodo("Only title and completed can be updated")

    updates: dict[str, object] = {}
    if "title" in payload:
        updates["title"] = validate_title(payload["title"])
    if "completed" in payload:
        if not isinstance(payload["completed"], bool):
            raise InvalidTodo("completed must be a boolean")
        updates["completed"] = payload["completed"]
    return updates
