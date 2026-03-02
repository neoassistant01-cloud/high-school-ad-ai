/**
 * Hierarchical Memory Types
 *
 * Organizes memory into distinct types with specialized storage and retrieval:
 * - Facts: User info, preferences, hard constraints (exact match)
 * - Procedures: How user likes things done, skill patterns (pattern match)
 * - Context: Current projects, recent decisions, session summaries (semantic + recency)
 * - Long-term: Goals, values, relationships (semantic + priority)
 */

export type MemoryType = "facts" | "procedures" | "context" | "longterm";

export interface HierarchicalMemoryConfig {
  basePath: string;
  types: Partial<Record<MemoryType, MemoryTypeConfig>>;
}

export interface MemoryTypeConfig {
  /** Subdirectory for this memory type */
  subdir: string;
  /** File extension for storage */
  extension: string;
  /** Enable exact/key-value lookup for this type */
  exactMatch?: boolean;
  /** Enable semantic search for this type */
  semanticSearch?: boolean;
  /** Recency weighting factor (0-1, higher = more recent bias) */
  recencyWeight?: number;
  /** Priority weighting factor (0-1) */
  priorityWeight?: number;
  /** Default TTL in seconds (0 = never expire) */
  ttlSeconds?: number;
}

// Default configurations for each memory type
export const DEFAULT_MEMORY_TYPE_CONFIGS: Record<MemoryType, MemoryTypeConfig> = {
  facts: {
    subdir: "facts",
    extension: "json",
    exactMatch: true,
    semanticSearch: true,
    recencyWeight: 0.3,
    priorityWeight: 0.9,
    ttlSeconds: 0, // Facts don't expire
  },
  procedures: {
    subdir: "procedures",
    extension: "md",
    exactMatch: true,
    semanticSearch: true,
    recencyWeight: 0.5,
    priorityWeight: 0.7,
    ttlSeconds: 2592000, // 30 days
  },
  context: {
    subdir: "context",
    extension: "md",
    exactMatch: false,
    semanticSearch: true,
    recencyWeight: 0.8, // High recency weight for context
    priorityWeight: 0.5,
    ttlSeconds: 604800, // 7 days
  },
  longterm: {
    subdir: "longterm",
    extension: "md",
    exactMatch: false,
    semanticSearch: true,
    recencyWeight: 0.1,
    priorityWeight: 1.0, // Highest priority
    ttlSeconds: 0, // Never expire
  },
};

/** A single memory entry */
export interface MemoryEntry<T = unknown> {
  id: string;
  type: MemoryType;
  key: string; // For facts: exact key; for others: semantic identifier
  content: T;
  text: string; // Searchable text content
  priority: number; // 0-1, importance
  createdAt: number; // Unix timestamp
  updatedAt: number; // Unix timestamp
  tags: string[];
  metadata: Record<string, unknown>;
}

/** Fact-specific entry (key-value) */
export interface FactEntry extends MemoryEntry {
  type: "facts";
  content: Record<string, unknown>;
}

/** Procedure-specific entry */
export interface ProcedureEntry extends MemoryEntry {
  type: "procedures";
  content: {
    name: string;
    steps: string[];
    examples?: string[];
    trigger?: string;
  };
}

/** Context-specific entry (project, decision, session) */
export interface ContextEntry extends MemoryEntry {
  type: "context";
  content: {
    category: "project" | "decision" | "session" | "task";
    status: "active" | "completed" | "paused";
    relatedFacts?: string[];
    relatedProcedures?: string[];
  };
}

/** Long-term entry (goal, value, relationship) */
export interface LongTermEntry extends MemoryEntry {
  type: "longterm";
  content: {
    category: "goal" | "value" | "relationship" | "principle";
    status: "active" | "achieved" | "abandoned";
    milestones?: string[];
    relatedGoals?: string[];
  };
}

/** Search result with type-specific scoring */
export interface HierarchicalSearchResult {
  entry: MemoryEntry;
  score: number;
  matchType: "exact" | "semantic" | "recency" | "priority";
  highlights: string[];
}

/** Search options */
export interface HierarchicalSearchOptions {
  /** Types to search */
  types?: MemoryType[];
  /** Maximum results per type */
  maxResultsPerType?: number;
  /** Minimum score threshold */
  minScore?: number;
  /** Include recency boost */
  recencyBoost?: boolean;
  /** Include priority boost */
  priorityBoost?: boolean;
  /** Filter by tags */
  tags?: string[];
  /** Filter by date range */
  dateRange?: { start: number; end: number };
}
