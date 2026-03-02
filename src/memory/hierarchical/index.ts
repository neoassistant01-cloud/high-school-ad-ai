/**
 * Hierarchical Memory Module
 *
 * Organized memory with different types and retrieval strategies:
 * - Facts: User info, preferences, hard constraints (exact match)
 * - Procedures: How user likes things done, skill patterns (pattern match)
 * - Context: Current projects, recent decisions, session summaries (semantic + recency)
 * - Long-term: Goals, values, relationships (semantic + priority)
 *
 * Usage:
 *   import { createHierarchicalMemory } from "@openclaw/memory";
 *
 *   const memory = await createHierarchicalMemory({
 *     basePath: "/root/.openclaw/workspace/memory",
 *   });
 *
 *   // Store a fact
 *   await memory.store("facts", {
 *     key: "user:preference:timezone",
 *     text: "User prefers UTC-6 timezone (Minnesota)",
 *     content: { timezone: "UTC-6", location: "Minnesota" },
 *     priority: 1.0,
 *     tags: ["preference", "timezone"],
 *     metadata: {},
 *   });
 *
 *   // Search across all types
 *   const results = await memory.search("timezone preference");
 *
 *   // Get recent context
 *   const recentContext = await memory.getRecent("context");
 */

import type {
  MemoryType,
  HierarchicalMemoryConfig,
  MemoryTypeConfig,
  MemoryEntry,
  HierarchicalSearchResult,
  HierarchicalSearchOptions,
} from "./types.js";
import { DEFAULT_MEMORY_TYPE_CONFIGS } from "./types.js";

export type {
  MemoryType,
  HierarchicalMemoryConfig,
  MemoryTypeConfig,
  MemoryEntry,
  HierarchicalSearchResult,
  HierarchicalSearchOptions,
};
export type { FactEntry, ProcedureEntry, ContextEntry, LongTermEntry } from "./types.js";
export { DEFAULT_MEMORY_TYPE_CONFIGS } from "./types.js";

export { HierarchicalMemoryStorage, createHierarchicalStorage } from "./storage.js";

export { HierarchicalMemoryRetrieval } from "./retrieval.js";

/**
 * Main Hierarchical Memory class - unified interface
 */
export class HierarchicalMemory {
  private storage: HierarchicalMemoryStorage;
  private retrieval: HierarchicalMemoryRetrieval;

  constructor(storage: HierarchicalMemoryStorage) {
    this.storage = storage;
    this.retrieval = new HierarchicalMemoryRetrieval(storage);
  }

  /** Initialize storage directories */
  async initialize(): Promise<void> {
    await this.storage.initialize();
  }

  /** Store a new memory entry */
  async store(
    type: MemoryType,
    entry: Omit<MemoryEntry, "id" | "createdAt" | "updatedAt">,
  ): Promise<MemoryEntry> {
    return this.storage.save({ ...entry, type });
  }

  /** Update an existing entry */
  async update(id: string, updates: Partial<MemoryEntry>): Promise<MemoryEntry | null> {
    return this.storage.update(id, updates);
  }

  /** Load an entry by ID */
  async load(id: string): Promise<MemoryEntry | null> {
    return this.storage.load(id);
  }

  /** Get entry by exact key (facts/procedures) */
  async lookup(type: MemoryType, key: string): Promise<MemoryEntry | null> {
    return this.retrieval.lookup(type, key);
  }

  /** Search across memory types */
  async search(
    query: string,
    options?: HierarchicalSearchOptions,
  ): Promise<HierarchicalSearchResult[]> {
    return this.retrieval.search(query, options);
  }

  /** Get recent entries for a type */
  async getRecent(type: MemoryType, limit = 10): Promise<MemoryEntry[]> {
    return this.retrieval.getRecent(type, limit);
  }

  /** Get entries by tag */
  async getByTag(tag: string): Promise<MemoryEntry[]> {
    return this.retrieval.getByTag(tag);
  }

  /** List all entries of a type */
  async list(type: MemoryType): Promise<MemoryEntry[]> {
    return this.storage.list(type);
  }

  /** Delete an entry */
  async delete(id: string): Promise<boolean> {
    return this.storage.delete(id);
  }

  /** Prune old entries based on TTL */
  async prune(type?: MemoryType): Promise<number> {
    return this.storage.prune(type);
  }

  /** Get statistics for a type */
  async stats(
    type: MemoryType,
  ): Promise<{ count: number; oldest: number | null; newest: number | null }> {
    return this.storage.stats(type);
  }
}

/**
 * Create a hierarchical memory instance
 */
export async function createHierarchicalMemory(options: {
  basePath: string;
  config?: Partial<HierarchicalMemoryConfig>;
}): Promise<HierarchicalMemory> {
  const storage = new HierarchicalMemoryStorage({
    basePath: options.basePath,
    types: options.config?.types ?? DEFAULT_MEMORY_TYPE_CONFIGS,
  });

  await storage.initialize();

  return new HierarchicalMemory(storage);
}

// Default factory using workspace memory path
export async function createDefaultHierarchicalMemory(): Promise<HierarchicalMemory> {
  return createHierarchicalMemory({
    basePath: "/root/.openclaw/workspace/memory",
  });
}
