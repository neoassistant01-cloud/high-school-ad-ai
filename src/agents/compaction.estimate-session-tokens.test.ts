import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { estimateMessagesTokens, estimateSessionFileTokens } from "./compaction.js";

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
    const expectedTokens = estimateMessagesTokens([{ role: "user", content: "hello" } as never]);
    expect(result).toBe(expectedTokens);
  });

  it("returns positive estimate for a session with message entries", async () => {
    const file1 = path.join(tmpDir, "session1.jsonl");
    const file4 = path.join(tmpDir, "session4.jsonl");
    const msg = (text: string) =>
      JSON.stringify({ type: "message", message: { role: "user", content: text } });
    await fs.writeFile(file1, msg("Hello") + "\n");
    await fs.writeFile(
      file4,
      [
        msg("What is the capital of France?"),
        msg("Paris."),
        msg("And Germany?"),
        msg("Berlin."),
      ].join("\n") + "\n",
    );
    const result1 = await estimateSessionFileTokens(file1);
    const result4 = await estimateSessionFileTokens(file4);
    expect(result1).toBeGreaterThan(0);
    expect(result4).toBeGreaterThan(result1);
  });
});
