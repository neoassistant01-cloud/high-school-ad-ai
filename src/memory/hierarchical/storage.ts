/**
 * Hierarchical Memory Storage
 *
 * Handles persistence for each memory type with type-specific operations.
 */

import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import { join, extname } from "node:path";
import type {
  MemoryType,
  MemoryEntry,
  HierarchicalMemoryConfig,
  MemoryTypeConfig,
} from "./types.js";

export class HierarchicalMemoryStorage {
  private config: HierarchicalMemoryConfig;

  constructor(config: HierarchicalMemoryConfig) {
    this.config = config;
  }

  /** Get config for a specific memory type */
  getTypeConfig(type: MemoryType): MemoryTypeConfig {
    return (
      this.config.types[type] ?? {
        subdir: type,
        extension: "json",
        exactMatch: true,
        semanticSearch: true,
        recencyWeight: 0.5,
        priorityWeight: 0.5,
        ttlSeconds: 0,
      }
    );
  }

  /** Get the storage path for a memory type */
  getTypePath(type: MemoryType): string {
    const subdir = this.getTypeConfig(type).subdir;
    return join(this.config.basePath, subdir);
  }

  /** Ensure storage directories exist */
  async initialize(): Promise<void> {
    for (const type of Object.keys(this.config.types) as MemoryType[]) {
      const path = this.getTypePath(type);
      if (!existsSync(path)) {
        await mkdir(path, { recursive: true });
      }
    }
  }

  /** Generate a unique ID */
  private generateId(): string {
    return randomUUID();
  }

  /** Get file path for an entry */
  private getEntryPath(type: MemoryType, id: string): string {
    const config = this.getTypeConfig(type);
    return join(this.getTypePath(type), `${id}.${config.extension}`);
  }

  /** Save a memory entry */
  async save(entry: Omit<MemoryEntry, "id" | "createdAt" | "updatedAt">): Promise<MemoryEntry> {
    const now = Date.now();
    const id = this.generateId();
    const fullEntry: MemoryEntry = {
      ...entry,
      id,
      createdAt: now,
      updatedAt: now,
    };

    const path = this.getEntryPath(entry.type, id);
    const content = this.serialize(fullEntry);
    await writeFile(path, content, "utf-8");

    return fullEntry;
  }

  /** Update an existing entry */
  async update(id: string, updates: Partial<MemoryEntry>): Promise<MemoryEntry | null> {
    const entry = await this.load(id);
    if (!entry) {
      return null;
    }

    const updated: MemoryEntry = {
      ...entry,
      ...updates,
      id: entry.id, // Preserve ID
      createdAt: entry.createdAt, // Preserve creation time
      updatedAt: Date.now(),
    };

    const path = this.getEntryPath(entry.type, id);
    const content = this.serialize(updated);
    await writeFile(path, content, "utf-8");

    return updated;
  }

  /** Load a single entry by ID */
  async load(id: string): Promise<MemoryEntry | null> {
    // Try each type
    for (const type of Object.keys(this.config.types) as MemoryType[]) {
      const path = this.getEntryPath(type, id);
      if (existsSync(path)) {
        const content = await readFile(path, "utf-8");
        return this.deserialize(content, type);
      }
    }
    return null;
  }

  /** Load entry by exact key */
  async loadByKey(type: MemoryType, key: string): Promise<MemoryEntry | null> {
    const entries = await this.list(type);
    return entries.find((e) => e.key === key) ?? null;
  }

  /** List all entries of a type */
  async list(type: MemoryType): Promise<MemoryEntry[]> {
    const path = this.getTypePath(type);
    if (!existsSync(path)) {
      return [];
    }

    const files = await readdir(path);
    const entries: MemoryEntry[] = [];

    for (const file of files) {
      const ext = extname(file);
      if (ext === `.${this.getTypeConfig(type).extension}`) {
        try {
          const content = await readFile(join(path, file), "utf-8");
          const entry = this.deserialize(content, type);
          entries.push(entry);
        } catch {
          // Skip invalid files
        }
      }
    }

    return entries.toSorted((a, b) => b.updatedAt - a.updatedAt);
  }

  /** List all entries across all types */
  async listAll(): Promise<MemoryEntry[]> {
    const all: MemoryEntry[] = [];
    for (const type of Object.keys(this.config.types) as MemoryType[]) {
      const entries = await this.list(type);
      all.push(...entries);
    }
    return all;
  }

  /** Delete an entry */
  async delete(id: string): Promise<boolean> {
    for (const type of Object.keys(this.config.types) as MemoryType[]) {
      const path = this.getEntryPath(type, id);
      if (existsSync(path)) {
        await rm(path);
        return true;
      }
    }
    return false;
  }

  /** Delete entries older than TTL */
  async prune(type?: MemoryType): Promise<number> {
    const types = type ? [type] : (Object.keys(this.config.types) as MemoryType[]);
    let pruned = 0;

    for (const t of types) {
      const config = this.getTypeConfig(t);
      if (config.ttlSeconds === 0) {
        continue;
      }

      const entries = await this.list(t);
      const cutoff = Date.now() - config.ttlSeconds * 1000;

      for (const entry of entries) {
        if (entry.updatedAt < cutoff) {
          await this.delete(entry.id);
          pruned++;
        }
      }
    }

    return pruned;
  }

  /** Serialize entry to string */
  private serialize(entry: MemoryEntry): string {
    return JSON.stringify(entry, null, 2);
  }

  /** Deserialize string to entry */
  private deserialize(content: string, type: MemoryType): MemoryEntry {
    const parsed = JSON.parse(content);
    if (parsed.type !== type) {
      throw new Error(`Type mismatch: expected ${type}, got ${parsed.type}`);
    }
    return parsed as MemoryEntry;
  }

  /** Get statistics for a type */
  async stats(type: MemoryType): Promise<{
    count: number;
    oldest: number | null;
    newest: number | null;
  }> {
    const entries = await this.list(type);
    if (entries.length === 0) {
      return { count: 0, oldest: null, newest: null };
    }

    const timestamps = entries.map((e) => e.updatedAt);
    return {
      count: entries.length,
      oldest: Math.min(...timestamps),
      newest: Math.max(...timestamps),
    };
  }
}

/** Create storage with default config */
export function createHierarchicalStorage(basePath: string): HierarchicalMemoryStorage {
  return new HierarchicalMemoryStorage({
    basePath,
    types: {
      facts: {
        subdir: "facts",
        extension: "json",
        exactMatch: true,
        semanticSearch: true,
        recencyWeight: 0.3,
        priorityWeight: 0.9,
        ttlSeconds: 0,
      },
      procedures: {
        subdir: "procedures",
        extension: "md",
        exactMatch: true,
        semanticSearch: true,
        recencyWeight: 0.5,
        priorityWeight: 0.7,
        ttlSeconds: 2592000,
      },
      context: {
        subdir: "context",
        extension: "md",
        exactMatch: false,
        semanticSearch: true,
        recencyWeight: 0.8,
        priorityWeight: 0.5,
        ttlSeconds: 604800,
      },
      longterm: {
        subdir: "longterm",
        extension: "md",
        exactMatch: false,
        semanticSearch: true,
        recencyWeight: 0.1,
        priorityWeight: 1.0,
        ttlSeconds: 0,
      },
    },
  });
}
