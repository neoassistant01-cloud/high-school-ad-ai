/**
 * Hierarchical Memory Retrieval
 *
 * Type-specific retrieval strategies:
 * - Facts: Exact match / key-value lookup
 * - Procedures: Pattern matching / exact match
 * - Context: Semantic search + recency boost
 * - Long-term: Semantic search + priority boost
 */

import { HierarchicalMemoryStorage } from "./storage.js";
import type {
  MemoryType,
  MemoryEntry,
  HierarchicalSearchResult,
  HierarchicalSearchOptions,
} from "./types.js";

export class HierarchicalMemoryRetrieval {
  private storage: HierarchicalMemoryStorage;

  constructor(storage: HierarchicalMemoryStorage) {
    this.storage = storage;
  }

  /** Search across memory types with type-specific strategies */
  async search(
    query: string,
    options: HierarchicalSearchOptions = {},
  ): Promise<HierarchicalSearchResult[]> {
    const {
      types = ["facts", "procedures", "context", "longterm"],
      maxResultsPerType = 5,
      minScore = 0.1,
      recencyBoost = true,
      priorityBoost = true,
      tags,
      dateRange,
    } = options;

    const results: HierarchicalSearchResult[] = [];

    for (const type of types) {
      const typeResults = await this.searchType(
        type,
        query,
        maxResultsPerType,
        recencyBoost,
        priorityBoost,
      );
      results.push(...typeResults);
    }

    // Filter by tags if specified
    let filtered = results;
    if (tags && tags.length > 0) {
      filtered = filtered.filter((r) => tags.some((tag) => r.entry.tags.includes(tag)));
    }

    // Filter by date range if specified
    if (dateRange) {
      filtered = filtered.filter(
        (r) => r.entry.updatedAt >= dateRange.start && r.entry.updatedAt <= dateRange.end,
      );
    }

    // Filter by minimum score and sort
    return filtered.filter((r) => r.score >= minScore).toSorted((a, b) => b.score - a.score);
  }

  /** Search within a specific type using its strategy */
  private async searchType(
    type: MemoryType,
    query: string,
    maxResults: number,
    recencyBoost: boolean,
    priorityBoost: boolean,
  ): Promise<HierarchicalSearchResult[]> {
    const entries = await this.storage.list(type);
    const results: HierarchicalSearchResult[] = [];

    for (const entry of entries) {
      const { score, matchType, highlights } = this.calculateScore(
        type,
        query,
        entry,
        recencyBoost,
        priorityBoost,
      );

      if (score > 0) {
        results.push({ entry, score, matchType, highlights });
      }
    }

    return results.toSorted((a, b) => b.score - a.score).slice(0, maxResults);
  }

  /** Calculate relevance score using type-specific strategy */
  private calculateScore(
    type: MemoryType,
    query: string,
    entry: MemoryEntry,
    recencyBoost: boolean,
    priorityBoost: boolean,
  ): {
    score: number;
    matchType: "exact" | "semantic" | "recency" | "priority";
    highlights: string[];
  } {
    const queryLower = query.toLowerCase();

    // Type-specific scoring strategy
    switch (type) {
      case "facts":
        return this.scoreFacts(queryLower, entry, recencyBoost, priorityBoost);
      case "procedures":
        return this.scoreProcedures(queryLower, entry, recencyBoost, priorityBoost);
      case "context":
        return this.scoreContext(queryLower, entry, recencyBoost, priorityBoost);
      case "longterm":
        return this.scoreLongTerm(queryLower, entry, recencyBoost, priorityBoost);
      default:
        return { score: 0, matchType: "semantic", highlights: [] };
    }
  }

  /** Facts: Exact key match + content search */
  private scoreFacts(
    query: string,
    entry: MemoryEntry,
    recencyBoost: boolean,
    priorityBoost: boolean,
  ): {
    score: number;
    matchType: "exact" | "semantic" | "recency" | "priority";
    highlights: string[];
  } {
    const highlights: string[] = [];
    let baseScore = 0;
    let matchType: "exact" | "semantic" | "recency" | "priority" = "semantic";

    // Exact key match (highest priority for facts)
    if (entry.key.toLowerCase().includes(query)) {
      baseScore = 1.0;
      matchType = "exact";
      highlights.push(`Key: ${entry.key}`);
    }

    // Content exact match
    if (baseScore === 0 && entry.text.toLowerCase().includes(query)) {
      baseScore = 0.8;
      matchType = "exact";
      highlights.push("Exact content match");
    }

    // Semantic match
    if (baseScore === 0) {
      const wordMatches = this.countWordMatches(query, entry.text);
      baseScore = Math.min(0.7, wordMatches * 0.1);
    }

    // Apply boosts
    let finalScore = baseScore;
    if (recencyBoost) {
      const recencyScore = this.getRecencyScore(entry.updatedAt);
      finalScore += recencyScore * 0.2;
    }
    if (priorityBoost) {
      finalScore += entry.priority * 0.3;
    }

    return { score: Math.min(1, finalScore), matchType, highlights };
  }

  /** Procedures: Pattern/exact match */
  private scoreProcedures(
    query: string,
    entry: MemoryEntry,
    recencyBoost: boolean,
    priorityBoost: boolean,
  ): {
    score: number;
    matchType: "exact" | "semantic" | "recency" | "priority";
    highlights: string[];
  } {
    const highlights: string[] = [];
    let baseScore = 0;
    let matchType: "exact" | "semantic" | "recency" | "priority" = "semantic";

    // Exact key match
    if (entry.key.toLowerCase().includes(query)) {
      baseScore = 0.95;
      matchType = "exact";
      highlights.push(`Procedure: ${entry.key}`);
    }

    // Tag match
    if (baseScore === 0) {
      const tagMatch = entry.tags.find((t) => t.toLowerCase().includes(query));
      if (tagMatch) {
        baseScore = 0.8;
        highlights.push(`Tag: ${tagMatch}`);
      }
    }

    // Content match
    if (baseScore === 0 && entry.text.toLowerCase().includes(query)) {
      baseScore = 0.7;
      matchType = "exact";
      highlights.push("Content match");
    }

    // Semantic match
    if (baseScore === 0) {
      const wordMatches = this.countWordMatches(query, entry.text);
      baseScore = Math.min(0.6, wordMatches * 0.08);
    }

    // Apply boosts
    let finalScore = baseScore;
    if (recencyBoost) {
      const recencyScore = this.getRecencyScore(entry.updatedAt);
      finalScore += recencyScore * 0.25;
    }
    if (priorityBoost) {
      finalScore += entry.priority * 0.2;
    }

    return { score: Math.min(1, finalScore), matchType, highlights };
  }

  /** Context: Semantic + high recency weight */
  private scoreContext(
    query: string,
    entry: MemoryEntry,
    recencyBoost: boolean,
    priorityBoost: boolean,
  ): {
    score: number;
    matchType: "exact" | "semantic" | "recency" | "priority";
    highlights: string[];
  } {
    const highlights: string[] = [];
    let baseScore = 0;
    let matchType: "exact" | "semantic" | "recency" | "priority" = "semantic";

    // Content match
    if (entry.text.toLowerCase().includes(query)) {
      baseScore = 0.6;
      matchType = "exact";
      highlights.push("Content match");
    }

    // Tag match
    if (baseScore === 0) {
      const tagMatch = entry.tags.find((t) => t.toLowerCase().includes(query));
      if (tagMatch) {
        baseScore = 0.5;
        highlights.push(`Tag: ${tagMatch}`);
      }
    }

    // Semantic match
    if (baseScore === 0) {
      const wordMatches = this.countWordMatches(query, entry.text);
      baseScore = Math.min(0.5, wordMatches * 0.07);
    }

    // Apply boosts - Context has HIGH recency weight
    let finalScore = baseScore;
    if (recencyBoost) {
      const recencyScore = this.getRecencyScore(entry.updatedAt);
      finalScore += recencyScore * 0.5; // High recency boost for context
      if (recencyScore > 0.5) {
        matchType = "recency";
        highlights.push("Recent activity");
      }
    }
    if (priorityBoost) {
      finalScore += entry.priority * 0.15;
    }

    return { score: Math.min(1, finalScore), matchType, highlights };
  }

  /** Long-term: Semantic + high priority weight */
  private scoreLongTerm(
    query: string,
    entry: MemoryEntry,
    recencyBoost: boolean,
    priorityBoost: boolean,
  ): {
    score: number;
    matchType: "exact" | "semantic" | "recency" | "priority";
    highlights: string[];
  } {
    const highlights: string[] = [];
    let baseScore = 0;
    let matchType: "exact" | "semantic" | "recency" | "priority" = "semantic";

    // Content match
    if (entry.text.toLowerCase().includes(query)) {
      baseScore = 0.5;
      matchType = "exact";
      highlights.push("Content match");
    }

    // Value/principle match (category-specific)
    if (entry.metadata.category === "value" || entry.metadata.category === "principle") {
      if (query.includes("value") || query.includes("principle") || query.includes("belief")) {
        baseScore = Math.max(baseScore, 0.7);
        matchType = "exact";
        highlights.push(`Core ${entry.metadata.category}`);
      }
    }

    // Goal match
    if (entry.metadata.category === "goal") {
      if (query.includes("goal") || query.includes("target") || query.includes("objective")) {
        baseScore = Math.max(baseScore, 0.6);
        highlights.push("Goal match");
      }
    }

    // Semantic match
    if (baseScore < 0.5) {
      const wordMatches = this.countWordMatches(query, entry.text);
      baseScore = Math.max(baseScore, Math.min(0.4, wordMatches * 0.06));
    }

    // Apply boosts - Long-term has HIGH priority weight
    let finalScore = baseScore;
    if (recencyBoost) {
      const recencyScore = this.getRecencyScore(entry.updatedAt);
      finalScore += recencyScore * 0.1; // Low recency boost for long-term
    }
    if (priorityBoost) {
      finalScore += entry.priority * 0.5; // High priority boost for long-term
      if (entry.priority > 0.8) {
        matchType = "priority";
        highlights.push("High priority");
      }
    }

    return { score: Math.min(1, finalScore), matchType, highlights };
  }

  /** Count word matches between query and text */
  private countWordMatches(query: string, text: string): number {
    const queryWords = query.split(/\s+/).filter((w) => w.length > 2);
    const textWords = text.toLowerCase().split(/\s+/);
    return queryWords.filter((qw) => textWords.some((tw) => tw.includes(qw))).length;
  }

  /** Calculate recency score (0-1, 1 = very recent) */
  private getRecencyScore(timestamp: number): number {
    const now = Date.now();
    const age = now - timestamp;
    const day = 24 * 60 * 60 * 1000;

    // Exponential decay: 1 day = 0.9, 7 days = 0.5, 30 days = 0.1
    if (age < day) {
      return 0.9 + (1 - age / day) * 0.1;
    }
    if (age < 7 * day) {
      return 0.9 - (age / day - 1) * (0.4 / 6);
    }
    if (age < 30 * day) {
      return 0.5 - (age / day - 7) * (0.4 / 23);
    }
    return 0.1;
  }

  /** Exact key lookup (for facts and procedures) */
  async lookup(type: MemoryType, key: string): Promise<MemoryEntry | null> {
    if (type !== "facts" && type !== "procedures") {
      throw new Error(`Exact lookup not recommended for type: ${type}`);
    }
    return this.storage.loadByKey(type, key);
  }

  /** Get recent entries for a type */
  async getRecent(type: MemoryType, limit = 10): Promise<MemoryEntry[]> {
    const entries = await this.storage.list(type);
    return entries.toSorted((a, b) => b.updatedAt - a.updatedAt).slice(0, limit);
  }

  /** Get entries by tag */
  async getByTag(tag: string): Promise<MemoryEntry[]> {
    const all = await this.storage.listAll();
    return all.filter((e) => e.tags.includes(tag));
  }
}
