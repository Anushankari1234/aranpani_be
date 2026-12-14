"use strict";

const createForm = document.querySelector("#create-form");
const titleInput = document.querySelector("#new-title");
const todoList = document.querySelector("#todo-list");
const taskCount = document.querySelector("#task-count");
const emptyMessage = document.querySelector("#empty-message");
const errorMessage = document.querySelector("#error-message");

let todos = [];
let editingId = null;

async function request(path, options = {}) {
  const response = await fetch(path, options);
  if (response.status === 204) {
    return null;
  }

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Something went wrong.");
  }
  return payload;
}

function showError(message = "") {
  errorMessage.textContent = message;
  errorMessage.hidden = !message;
}

function makeButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  if (onClick) {
    button.addEventListener("click", onClick);
  }
  return button;
}

function renderTodos() {
  todoList.replaceChildren();
  const remaining = todos.filter((todo) => !todo.completed).length;
  taskCount.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
  emptyMessage.hidden = todos.length > 0;

  for (const todo of todos) {
    const item = document.createElement("li");
    item.className = `todo-item${todo.completed ? " is-complete" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.setAttribute("aria-label", `Mark “${todo.title}” ${todo.completed ? "incomplete" : "complete"}`);
    checkbox.addEventListener("change", () => updateTodo(todo.id, { completed: checkbox.checked }));
    item.append(checkbox);

    if (editingId === todo.id) {
      const editForm = document.createElement("form");
      editForm.className = "edit-form";
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.maxLength = 200;
      editInput.value = todo.title;
      editInput.setAttribute("aria-label", "Edit task title");
      editInput.required = true;
      editForm.append(editInput);
      editForm.append(makeButton("Save", "button button-small button-primary", null));
      const saveButton = editForm.querySelector("button");
      saveButton.type = "submit";
      editForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const saved = await updateTodo(todo.id, { title: editInput.value });
        if (saved) {
          editingId = null;
          renderTodos();
        }
      });
      editForm.append(makeButton("Cancel", "button button-small button-quiet", () => {
        editingId = null;
        renderTodos();
      }));
      item.append(editForm);
      editInput.focus();
    } else {
      const title = document.createElement("span");
      title.className = "todo-title";
      title.textContent = todo.title;
      item.append(title);
      item.append(makeButton("Edit", "button button-small button-quiet", () => {
        editingId = todo.id;
        renderTodos();
      }));
      item.append(makeButton("Delete", "button button-small button-danger", () => deleteTodo(todo.id)));
    }

    todoList.append(item);
  }
}

async function loadTodos() {
  try {
    todos = await request("/api/todos");
    showError();
    renderTodos();
  } catch (error) {
    showError(error.message);
    taskCount.textContent = "Tasks unavailable";
  }
}

async function updateTodo(id, changes) {
  try {
    await request(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
    });
    showError();
    await loadTodos();
    return true;
  } catch (error) {
    showError(error.message);
    return false;
  }
}

async function deleteTodo(id) {
  try {
    await request(`/api/todos/${id}`, { method: "DELETE" });
    showError();
    await loadTodos();
  } catch (error) {
    showError(error.message);
  }
}

createForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }

  try {
    await request("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    titleInput.value = "";
    showError();
    await loadTodos();
    titleInput.focus();
  } catch (error) {
    showError(error.message);
  }
});

loadTodos();
