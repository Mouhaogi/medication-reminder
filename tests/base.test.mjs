import test from "node:test";
import assert from "node:assert/strict";
import { InMemoryRepository } from "../src/storage/InMemoryRepository.ts";
import { LocalStorageRepository, together } from "../src/storage/LocalStorageRepository.ts";

test("One ID replaces an item in the map", () => {
  const items = new InMemoryRepository();
  items.save({getId: () => "x", n: 1});
  items.save({getId: () => "x", n: 2});
  assert.equal(items.findById("x").n, 2);
  assert.equal(items.findAll().length, 1);
});

test("A failed write cancels the whole browser batch", () => {
  let data = null;
  Object.defineProperty(globalThis, "localStorage", { configurable:true, value:{
    getItem: () => data, setItem: (_, value) => { data = value; }
  }});
  const repo = new LocalStorageRepository("r", raw => ({...raw, getId: () => raw.id}));
  const r = {id:"A", getId: () => "A"};
  assert.throws(() => together(() => { repo.save(r); throw new Error("failure"); }));
  assert.equal(repo.findAll().length, 0);
  repo.save(r);
  assert.equal(repo.findById("A").getId(), "A");
});
