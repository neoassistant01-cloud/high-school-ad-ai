/**
 * Tests for Hierarchical Memory Module
 */

import { existsSync } from "node:fs";
import { rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it, expect, beforeEach } from "vitest";
import { HierarchicalMemory } from "./index.js";
import { HierarchicalMemoryRetrieval } from "./retrieval.js";
import { HierarchicalMemoryStorage, createHierarchicalStorage } from "./storage.js";

describe("HierarchicalMemoryStorage", () => {
  let storage: HierarchicalMemoryStorage;
  const testPath = join(tmpdir(), `openclaw-memory-test-${Date.now()}`);

  beforeEach(async () => {
    if (existsSync(testPath)) {
      await rm(testPath, { recursive: true });
    }
    await mkdir(testPath, { recursive: true });
    storage = createHierarchicalStorage(testPath);
    await storage.initialize();
  });

  it("should initialize directories", async () => {
    expect(existsSync(join(testPath, "facts"))).toBe(true);
    expect(existsSync(join(testPath, "procedures"))).toBe(true);
    expect(existsSync(join(testPath, "context"))).toBe(true);
    expect(existsSync(join(testPath, "longterm"))).toBe(true);
  });

  it("should save and load entries", async () => {
    const entry = await storage.save({
      type: "facts",
      key: "test:key",
      text: "Test fact content",
      content: { test: true },
      priority: 0.8,
      tags: ["test"],
      metadata: {},
    });

    expect(entry.id).toBeDefined();
    expect(entry.key).toBe("test:key");

    const loaded = await storage.load(entry.id);
    expect(loaded).not.toBeNull();
    expect(loaded?.key).toBe("test:key");
  });

  it("should list entries by type", async () => {
    await storage.save({
      type: "facts",
      key: "key1",
      text: "content1",
      content: {},
      priority: 1,
      tags: [],
      metadata: {},
    });

    await storage.save({
      type: "facts",
      key: "key2",
      text: "content2",
      content: {},
      priority: 1,
      tags: [],
      metadata: {},
    });

    const entries = await storage.list("facts");
    expect(entries.length).toBe(2);
  });

  it("should load by exact key", async () => {
    await storage.save({
      type: "facts",
      key: "user:preference:timezone",
      text: "UTC-6",
      content: { timezone: "UTC-6" },
      priority: 1,
      tags: [],
      metadata: {},
    });

    const found = await storage.loadByKey("facts", "user:preference:timezone");
    expect(found).not.toBeNull();
    expect(found?.key).toBe("user:preference:timezone");
  });

  it("should delete entries", async () => {
    const entry = await storage.save({
      type: "facts",
      key: "to-delete",
      text: "content",
      content: {},
      priority: 1,
      tags: [],
      metadata: {},
    });

    const deleted = await storage.delete(entry.id);
    expect(deleted).toBe(true);

    const loaded = await storage.load(entry.id);
    expect(loaded).toBeNull();
  });
});

describe("HierarchicalMemoryRetrieval", () => {
  let storage: HierarchicalMemoryStorage;
  let retrieval: HierarchicalMemoryRetrieval;
  const testPath = join(tmpdir(), `openclaw-memory-retrieval-${Date.now()}`);

  beforeEach(async () => {
    if (existsSync(testPath)) {
      await rm(testPath, { recursive: true });
    }
    await mkdir(testPath, { recursive: true });
    storage = createHierarchicalStorage(testPath);
    await storage.initialize();
    retrieval = new HierarchicalMemoryRetrieval(storage);
  });

  it("should find exact key matches for facts", async () => {
    await storage.save({
      type: "facts",
      key: "user:preference:timezone",
      text: "User prefers UTC-6 timezone",
      content: { timezone: "UTC-6" },
      priority: 1,
      tags: ["preference"],
      metadata: {},
    });

    const results = await retrieval.search("timezone", { types: ["facts"] });
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].matchType).toBe("exact");
  });

  it("should apply recency boost for context", async () => {
    // Old entry
    await storage.save({
      type: "context",
      key: "old-project",
      text: "Old project content",
      content: { status: "completed" },
      priority: 0.5,
      tags: ["project"],
      metadata: {},
    });

    // Recent entry (simulate by updating timestamp)
    const recentEntry = await storage.save({
      type: "context",
      key: "new-project",
      text: "New project content",
      content: { status: "active" },
      priority: 0.5,
      tags: ["project"],
      metadata: {},
    });

    // Update to make it recent
    await storage.update(recentEntry.id, { updatedAt: Date.now() });

    const results = await retrieval.search("project", {
      types: ["context"],
      recencyBoost: true,
    });

    expect(results.length).toBeGreaterThan(0);
    // Newer entry should rank higher
    expect(results[0].entry.key).toBe("new-project");
  });

  it("should apply priority boost for longterm", async () => {
    await storage.save({
      type: "longterm",
      key: "low-priority-goal",
      text: "Low priority goal",
      content: { category: "goal" },
      priority: 0.2,
      tags: ["goal"],
      metadata: {},
    });

    await storage.save({
      type: "longterm",
      key: "high-priority-goal",
      text: "High priority goal",
      content: { category: "goal" },
      priority: 1.0,
      tags: ["goal"],
      metadata: {},
    });

    const results = await retrieval.search("goal", {
      types: ["longterm"],
      priorityBoost: true,
    });

    expect(results.length).toBe(2);
    // High priority should rank first
    expect(results[0].entry.key).toBe("high-priority-goal");
  });
});

describe("HierarchicalMemory (Integration)", () => {
  let memory: HierarchicalMemory;
  const testPath = join(tmpdir(), `openclaw-memory-integration-${Date.now()}`);

  beforeEach(async () => {
    if (existsSync(testPath)) {
      await rm(testPath, { recursive: true });
    }
    memory = await createHierarchicalMemory({ basePath: testPath });
  });

  it("should provide unified interface", async () => {
    // Store
    const entry = await memory.store("facts", {
      key: "test:unified",
      text: "Test unified interface",
      content: { test: true },
      priority: 1,
      tags: ["test"],
      metadata: {},
    });

    // Load
    const loaded = await memory.load(entry.id);
    expect(loaded?.key).toBe("test:unified");

    // Lookup
    const lookedUp = await memory.lookup("facts", "test:unified");
    expect(lookedUp?.key).toBe("test:unified");

    // Search
    const results = await memory.search("unified");
    expect(results.length).toBeGreaterThan(0);

    // Stats
    const stats = await memory.stats("facts");
    expect(stats.count).toBe(1);
  });

  it("should handle all memory types", async () => {
    await memory.store("facts", {
      key: "f1",
      text: "fact",
      content: {},
      priority: 1,
      tags: [],
      metadata: {},
    });
    await memory.store("procedures", {
      key: "p1",
      text: "procedure",
      content: {},
      priority: 1,
      tags: [],
      metadata: {},
    });
    await memory.store("context", {
      key: "c1",
      text: "context",
      content: {},
      priority: 1,
      tags: [],
      metadata: {},
    });
    await memory.store("longterm", {
      key: "l1",
      text: "longterm",
      content: {},
      priority: 1,
      tags: [],
      metadata: {},
    });

    const results = await memory.search("fact procedure context longterm");
    expect(results.length).toBe(4);
  });
});
