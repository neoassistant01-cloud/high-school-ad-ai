import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { estimateSessionFileTokens } from "./compaction.js";

describe("estimateSessionFileTokens", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "est-session-"));
  });

  afterEach(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("returns 0 for missing file", async () => {
    const result = await estimateSessionFileTokens("/nonexistent/path/session.jsonl");
    expect(result).toBe(0);
  });

  it("returns 0 for empty string path", async () => {
    const result = await estimateSessionFileTokens("");
    expect(result).toBe(0);
  });

  it("returns 0 for file with no message entries", async () => {
    const file = path.join(tmpDir, "session.jsonl");
    await fs.writeFile(
      file,
      [
        JSON.stringify({ type: "session", id: "abc" }),
        JSON.stringify({ type: "compaction", summary: "..." }),
        "",
      ].join("\n"),
    );
    const result = await estimateSessionFileTokens(file);
    expect(result).toBe(0);
  });

  it("skips malformed JSON lines", async () => {
    const file = path.join(tmpDir, "session.jsonl");
    await fs.writeFile(
      file,
      [
        "not-json",
        JSON.stringify({
          type: "message",
          message: { role: "user", content: "hello" },
        }),
        "{broken",
      ].join("\n"),
    );
    const result = await estimateSessionFileTokens(file);
    expect(result).toBeGreaterThan(0);
  });

  it("returns positive estimate for a session with message entries", async () => {
    const file = path.join(tmpDir, "session.jsonl");
    const messages = [
      { role: "user", content: "What is the capital of France?" },
      { role: "assistant", content: "Paris." },
      { role: "user", content: "And Germany?" },
      { role: "assistant", content: "Berlin." },
    ];
    const lines = messages.map((m) => JSON.stringify({ type: "message", message: m }));
    await fs.writeFile(file, lines.join("\n") + "\n");
    const result = await estimateSessionFileTokens(file);
    expect(result).toBeGreaterThan(0);
  });
});
