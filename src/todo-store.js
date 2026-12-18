import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

export class TodoStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.todos = null;
    this.writeQueue = Promise.resolve();
  }

  async list() {
    await this.#load();
    return structuredClone(this.todos);
  }

  async create({ title, description, completed = false }) {
    return this.#withWriteLock(async () => {
      await this.#load();
      const timestamp = new Date().toISOString();
      const todo = {
        id: randomUUID(),
        title,
        description,
        completed,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      this.todos.push(todo);
      await this.#persist();
      return structuredClone(todo);
    });
  }

  async update(id, updates) {
    return this.#withWriteLock(async () => {
      await this.#load();
      const todo = this.todos.find((item) => item.id === id);
      if (!todo) {
        return null;
      }

      Object.assign(todo, updates, { updatedAt: new Date().toISOString() });
      await this.#persist();
      return structuredClone(todo);
    });
  }

  async delete(id) {
    return this.#withWriteLock(async () => {
      await this.#load();
      const index = this.todos.findIndex((item) => item.id === id);
      if (index === -1) {
        return false;
      }

      this.todos.splice(index, 1);
      await this.#persist();
      return true;
    });
  }

  async #withWriteLock(operation) {
    const result = this.writeQueue.then(operation);
    this.writeQueue = result.catch(() => {});
    return result;
  }

  async #load() {
    if (this.todos !== null) {
      return;
    }

    try {
      const content = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(content);
      if (!Array.isArray(parsed)) {
        throw new Error("Todo data must be a JSON array.");
      }
      this.todos = parsed;
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
      this.todos = [];
    }
  }

  async #persist() {
    await mkdir(dirname(this.filePath), { recursive: true });
    const temporaryPath = `${this.filePath}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporaryPath, JSON.stringify(this.todos, null, 2), {
        encoding: "utf8",
        flag: "wx",
      });
      await rename(temporaryPath, this.filePath);
    } catch (error) {
      await unlink(temporaryPath).catch(() => {});
      throw error;
    }
  }
}
