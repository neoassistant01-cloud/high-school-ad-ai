# Proactive Compaction Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Trigger LLM compaction before a run starts when the estimated session token count exceeds the model's usable context budget, fixing the silent-truncation problem for providers like MiniMax that never return overflow errors.

**Architecture:** Add `estimateSessionFileTokens()` to `compaction.ts` that reads a JSONL session file and estimates its message tokens. In `run.ts`, call it once before the attempt loop; if `estimatedTokens * SAFETY_MARGIN > contextWindow - reserveTokens`, call `compactEmbeddedPiSessionDirect` with `trigger: "proactive"` and log a warning. Probe sessions are skipped. The check runs at most once per run to avoid double-compaction.

**Tech Stack:** TypeScript/Node, vitest, `@mariozechner/pi-agent-core` (`estimateTokens`), existing `estimateMessagesTokens` from `compaction.ts`, existing `compactEmbeddedPiSessionDirect` from `compact.ts`.

---

### Task 1: Add `estimateSessionFileTokens` to `compaction.ts`

**Files:**

- Modify: `src/agents/compaction.ts` (add after line 21, near the existing `estimateMessagesTokens`)

**Background:** `compaction.ts` already exports `estimateMessagesTokens(messages)` and `SAFETY_MARGIN = 1.2`. We need a file-level helper that reads the JSONL, extracts `type === "message"` entries, and feeds their `.message` field into `estimateMessagesTokens`. We add `fs` (already available via Node built-ins).

**Step 1: Add the function at the bottom of the public exports in `compaction.ts`**

After the `isOversizedForSummary` function (around line 141), add:

```typescript
/**
 * Read a pi-session JSONL file and estimate its total message tokens.
 * Returns 0 if the file does not exist or cannot be parsed.
 * Used for proactive compaction checks before a run starts.
 */
export async function estimateSessionFileTokens(sessionFile: string): Promise<number> {
  if (!sessionFile?.trim()) {
    return 0;
  }
  let raw: string;
  try {
    const { readFile } = await import("node:fs/promises");
    raw = await readFile(sessionFile, "utf-8");
  } catch {
    return 0;
  }
  const messages: AgentMessage[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) {
      continue;
    }
    try {
      const entry = JSON.parse(line) as { type?: string; message?: unknown };
      if (entry.type === "message" && entry.message) {
        messages.push(entry.message as AgentMessage);
      }
    } catch {
      // skip malformed lines
    }
  }
  return estimateMessagesTokens(messages);
}
```

**Step 2: Run the existing compaction tests to verify nothing broke**

```bash
pnpm vitest run src/agents/compaction.retry.test.ts
```

Expected: all pass.

**Step 3: Commit**

```bash
git add src/agents/compaction.ts
git commit -m "feat: add estimateSessionFileTokens for proactive compaction"
```

---

### Task 2: Unit-test `estimateSessionFileTokens`

**Files:**

- Create: `src/agents/compaction.estimate-session-tokens.test.ts`

**Background:** Three cases: missing file → 0, malformed lines skipped, valid message entries → non-zero estimate.

**Step 1: Write the test file**

```typescript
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
```

**Step 2: Run the test to verify it passes**

```bash
pnpm vitest run src/agents/compaction.estimate-session-tokens.test.ts
```

Expected: 5 tests pass.

**Step 3: Commit**

```bash
git add src/agents/compaction.estimate-session-tokens.test.ts
git commit -m "test: add unit tests for estimateSessionFileTokens"
```

---

### Task 3: Add proactive compaction check in `run.ts`

**Files:**

- Modify: `src/agents/pi-embedded-runner/run.ts`

**Background:** We add the check at the one natural insertion point: between line 460 (end of the auth-resolution loop) and line 462 (`const MAX_OVERFLOW_COMPACTION_ATTEMPTS = 3`). By this point we have:

- `ctxInfo.tokens` – the resolved context window size
- `params.sessionFile` – the session JSONL path
- All auth/model info needed for `compactEmbeddedPiSessionDirect`
- `isProbeSession` – lets us skip ephemeral probe sessions

**Step 1: Add two imports at the top of `run.ts`**

After the existing imports (currently ending around line 60), add:

```typescript
import { estimateSessionFileTokens, SAFETY_MARGIN } from "../compaction.js";
import { resolveCompactionReserveTokensFloor } from "../pi-settings.js";
```

**Step 2: Insert the proactive check block**

Find the exact location: after `}` that closes the profile-candidate auth loop (the `} catch (err) { ... throwAuthProfileFailover }` block), and before `const MAX_OVERFLOW_COMPACTION_ATTEMPTS = 3`. Insert:

```typescript
// Proactive compaction: if the session is already near-full before the run
// starts, compact now so the model sees full tool outputs. This handles
// providers (e.g. MiniMax) that silently truncate context rather than
// returning an overflow error — making reactive compaction impossible.
if (!isProbeSession && params.sessionFile) {
  const reserveTokens = resolveCompactionReserveTokensFloor(params.config);
  const usableTokens = ctxInfo.tokens - reserveTokens;
  const estimatedSessionTokens = await estimateSessionFileTokens(params.sessionFile);
  if (estimatedSessionTokens * SAFETY_MARGIN > usableTokens) {
    log.warn(
      `[proactive-compaction] session near-full before run: ` +
        `estimated=${estimatedSessionTokens} threshold=${Math.floor(usableTokens / SAFETY_MARGIN)} ` +
        `contextWindow=${ctxInfo.tokens} reserveTokens=${reserveTokens}; ` +
        `triggering proactive compaction for ${provider}/${modelId}`,
    );
    const proactiveResult = await compactEmbeddedPiSessionDirect({
      sessionId: params.sessionId,
      sessionKey: params.sessionKey,
      messageChannel: params.messageChannel,
      messageProvider: params.messageProvider,
      agentAccountId: params.agentAccountId,
      authProfileId: lastProfileId,
      sessionFile: params.sessionFile,
      workspaceDir: resolvedWorkspace,
      agentDir,
      config: params.config,
      skillsSnapshot: params.skillsSnapshot,
      senderIsOwner: params.senderIsOwner,
      provider,
      model: modelId,
      thinkLevel: params.thinkLevel,
      reasoningLevel: params.reasoningLevel,
      bashElevated: params.bashElevated,
      extraSystemPrompt: params.extraSystemPrompt,
      ownerNumbers: params.ownerNumbers,
      trigger: "overflow",
    });
    if (proactiveResult.compacted) {
      autoCompactionCount += 1;
      log.info(`[proactive-compaction] succeeded for ${provider}/${modelId}`);
    } else {
      log.warn(
        `[proactive-compaction] skipped or failed for ${provider}/${modelId}: ${proactiveResult.reason ?? "no reason"}`,
      );
    }
  }
}
```

**Note on trigger value:** We reuse `"overflow"` (not a new `"proactive"` string) because `compactEmbeddedPiSessionDirect` already accepts `"overflow" | "manual"` and the compaction-diag logging for `trigger=overflow` is the appropriate category. The log prefix `[proactive-compaction]` in the warn lines makes it identifiable in logs.

**Step 3: Build-check (type-check only, no emit)**

```bash
pnpm run tsgo 2>&1 | head -40
```

Expected: no errors related to the new code.

**Step 4: Commit**

```bash
git add src/agents/pi-embedded-runner/run.ts
git commit -m "feat: trigger proactive compaction when session is near-full before run"
```

---

### Task 4: Add mock + test for proactive compaction in overflow test suite

**Files:**

- Modify: `src/agents/pi-embedded-runner/run.overflow-compaction.mocks.shared.ts`
- Modify: `src/agents/pi-embedded-runner/run.overflow-compaction.test.ts`

**Background:** The overflow tests mock `./compact.js` and `./run/attempt.js`. We need to also mock `../compaction.js` (so `estimateSessionFileTokens` is controlled) and `../pi-settings.js` (so `resolveCompactionReserveTokensFloor` is controlled). Then add two test cases: one where the session is under-threshold (no proactive compact) and one where it is over-threshold (proactive compact fires before the attempt).

**Step 1: Add mocks to `run.overflow-compaction.mocks.shared.ts`**

At the bottom of the file, add:

```typescript
vi.mock("../compaction.js", () => ({
  estimateSessionFileTokens: vi.fn(async () => 0),
  SAFETY_MARGIN: 1.2,
}));

vi.mock("../pi-settings.js", () => ({
  resolveCompactionReserveTokensFloor: vi.fn(() => 20000),
}));
```

**Step 2: Add import at the top of `run.overflow-compaction.test.ts`**

After the existing imports, add:

```typescript
import { estimateSessionFileTokens } from "../compaction.js";
import { resolveCompactionReserveTokensFloor } from "../pi-settings.js";

const mockedEstimateSessionFileTokens = vi.mocked(estimateSessionFileTokens);
const mockedResolveCompactionReserveTokensFloor = vi.mocked(resolveCompactionReserveTokensFloor);
```

**Step 3: Add two test cases inside the existing `describe` block**

```typescript
it("does NOT trigger proactive compaction when session tokens are below threshold", async () => {
  // Context window = 200k, reserve = 20k, threshold = (200k - 20k) / 1.2 = 150k
  // Estimated = 100k → below threshold → no proactive compact
  mockedEstimateSessionFileTokens.mockResolvedValueOnce(100_000);
  mockedResolveCompactionReserveTokensFloor.mockReturnValue(20_000);
  mockedRunEmbeddedAttempt.mockResolvedValueOnce(makeAttemptResult({ promptError: null }));

  await runEmbeddedPiAgent({
    sessionId: "test-session",
    sessionKey: "test-key",
    sessionFile: "/tmp/session.jsonl",
    workspaceDir: "/tmp/workspace",
    prompt: "hello",
    timeoutMs: 30000,
    runId: "run-1",
  });

  expect(mockedCompactDirect).not.toHaveBeenCalled();
  expect(mockedRunEmbeddedAttempt).toHaveBeenCalledTimes(1);
});

it("triggers proactive compaction before the attempt when session is near-full", async () => {
  // Context window = 200k, reserve = 20k, threshold = 150k
  // Estimated = 170k * 1.2 = 204k > 180k → triggers proactive compact
  mockedEstimateSessionFileTokens.mockResolvedValueOnce(170_000);
  mockedResolveCompactionReserveTokensFloor.mockReturnValue(20_000);

  mockedCompactDirect.mockResolvedValueOnce({
    ok: true,
    compacted: true,
    result: {
      summary: "Proactively compacted",
      firstKeptEntryId: "entry-1",
      tokensBefore: 170_000,
    },
  });
  mockedRunEmbeddedAttempt.mockResolvedValueOnce(makeAttemptResult({ promptError: null }));

  await runEmbeddedPiAgent({
    sessionId: "test-session",
    sessionKey: "test-key",
    sessionFile: "/tmp/session.jsonl",
    workspaceDir: "/tmp/workspace",
    prompt: "hello",
    timeoutMs: 30000,
    runId: "run-1",
  });

  // Compact was called before the attempt
  expect(mockedCompactDirect).toHaveBeenCalledTimes(1);
  expect(mockedCompactDirect).toHaveBeenCalledWith(
    expect.objectContaining({ trigger: "overflow" }),
  );
  expect(mockedRunEmbeddedAttempt).toHaveBeenCalledTimes(1);

  // Compact was called BEFORE the attempt (check call order)
  const compactOrder = mockedCompactDirect.mock.invocationCallOrder[0];
  const attemptOrder = mockedRunEmbeddedAttempt.mock.invocationCallOrder[0];
  expect(compactOrder).toBeLessThan(attemptOrder);
});

it("does NOT trigger proactive compaction for probe sessions", async () => {
  // Even if tokens are near-full, probe sessions skip proactive compaction
  mockedEstimateSessionFileTokens.mockResolvedValueOnce(170_000);
  mockedResolveCompactionReserveTokensFloor.mockReturnValue(20_000);
  mockedRunEmbeddedAttempt.mockResolvedValueOnce(makeAttemptResult({ promptError: null }));

  await runEmbeddedPiAgent({
    sessionId: "probe-test-session", // probe- prefix skips proactive compact
    sessionKey: "test-key",
    sessionFile: "/tmp/session.jsonl",
    workspaceDir: "/tmp/workspace",
    prompt: "hello",
    timeoutMs: 30000,
    runId: "run-1",
  });

  expect(mockedCompactDirect).not.toHaveBeenCalled();
});
```

**Step 4: Run the overflow tests to verify all pass**

```bash
pnpm vitest run src/agents/pi-embedded-runner/run.overflow-compaction.test.ts
```

Expected: all tests pass (original + 3 new).

**Step 5: Run the full compaction test suite to confirm no regressions**

```bash
pnpm vitest run src/agents/compaction.estimate-session-tokens.test.ts src/agents/pi-embedded-runner/run.overflow-compaction.test.ts src/agents/compaction.retry.test.ts
```

Expected: all pass.

**Step 6: Commit**

```bash
git add src/agents/pi-embedded-runner/run.overflow-compaction.mocks.shared.ts \
        src/agents/pi-embedded-runner/run.overflow-compaction.test.ts
git commit -m "test: cover proactive compaction trigger in overflow test suite"
```

---

## Summary

| Task | Files Changed                                                                | Tests                     |
| ---- | ---------------------------------------------------------------------------- | ------------------------- |
| 1    | `compaction.ts` (+`estimateSessionFileTokens`)                               | existing compaction tests |
| 2    | `compaction.estimate-session-tokens.test.ts` (new)                           | 5 unit tests              |
| 3    | `run.ts` (proactive check before attempt loop)                               | type-check only           |
| 4    | `run.overflow-compaction.mocks.shared.ts`, `run.overflow-compaction.test.ts` | 3 new integration tests   |

After all tasks, the session will compact itself whenever `estimated_tokens × 1.2 > context_window − reserve_tokens`, preventing the silent-truncation degradation that afflicts providers like MiniMax M2.5.
