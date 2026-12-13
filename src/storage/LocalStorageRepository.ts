import type { Identifiable, Repository } from "./Repository";
import { InMemoryRepository } from "./InMemoryRepository";

// All collections share one JSON value. A dose and its stock change commit together.
type Reviver<T> = (record: unknown) => T;
type Database = Record<string, unknown[]>;
const key = "pilltime.team.v4";
let pending: Database | undefined;

export function canPersist(): boolean {
  try { localStorage.getItem(key); return true; } catch { return false; }
}

function read(): Database {
  if (pending) return pending;
  const data: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid demo storage. Use a new browser profile.");
  }
  return data as Database;
}

export function together(work: () => void): void {
  if (!canPersist() || pending) return work();
  pending = read();
  try {
    work();
    localStorage.setItem(key, JSON.stringify(pending));
  } finally {
    pending = undefined;
  }
}

export class LocalStorageRepository<T extends Identifiable> implements Repository<T> {
  private collection: string;
  private revive: Reviver<T>;

  constructor(collection: string, revive: Reviver<T>) {
    this.collection = collection;
    this.revive = revive;
  }

  findAll(): T[] {
    const records = read()[this.collection] ?? [];
    return records.map(this.revive);
  }

  findById(id: string): T | undefined {
    return this.findAll().find(item => item.getId() === id);
  }

  save(entity: T): void {
    together(() => {
      const items = new Map(this.findAll().map(item => [item.getId(), item]));
      items.set(entity.getId(), entity);
      read()[this.collection] = [...items.values()];
    });
  }
}

export function repository<T extends Identifiable>(name: string, revive: (raw: unknown) => T): Repository<T> {
  return canPersist() ? new LocalStorageRepository(name, revive) : new InMemoryRepository<T>();
}
