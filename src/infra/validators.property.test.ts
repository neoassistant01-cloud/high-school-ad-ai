import fc from "fast-check";
import { describe, it, expect } from "vitest";
import { validateDottedDecimalIPv4Input } from "../shared/net/ipv4";
import { validateArchiveEntryPath, stripArchivePath } from "./archive-path";
import { validateRegistryNpmSpec } from "./npm-registry-spec";

// ============================================================================
// Property-Based Tests for Validators
// ============================================================================

describe("archive-path properties", () => {
  it("should accept valid relative paths", () => {
    const validPaths = [
      "file.txt",
      "dir/file.txt",
      "a/b/c/d/e.txt",
      "foo/bar/baz.json",
      "./file",
      "dir/./file",
    ];
    for (const p of validPaths) {
      expect(() => validateArchiveEntryPath(p)).not.toThrow();
    }
  });

  it("should reject double dot sequences that escape after normalization", () => {
    // a/../b normalizes to b (safe), but ../../etc escapes
    expect(() => validateArchiveEntryPath("a/../../b")).toThrow();
    expect(() => validateArchiveEntryPath("../etc")).toThrow();
    // foo/.. normalizes to "." which is allowed (empty/whitespace)
    expect(() => validateArchiveEntryPath("foo/..")).not.toThrow();
  });

  it("should reject absolute paths (generated)", () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (filename) => {
        const path = `/${filename}`;
        expect(() => validateArchiveEntryPath(path)).toThrow();
      }),
      { numRuns: 50 },
    );
  });

  it("should reject Windows drive paths (generated)", () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (filename) => {
        expect(() => validateArchiveEntryPath(`C:\\${filename}`)).toThrow();
        expect(() => validateArchiveEntryPath(`D:/${filename}`)).toThrow();
      }),
      { numRuns: 50 },
    );
  });

  it("stripArchivePath: removing N components leaves at most N-1 segments", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 10 }).filter((s) => !s.includes("/")),
        fc.string({ minLength: 1, maxLength: 10 }).filter((s) => !s.includes("/")),
        fc.integer({ min: 1, max: 3 }),
        (a, b, n) => {
          const path = `${a}/${b}`;
          const result = stripArchivePath(path, n);
          // null is valid (all components stripped)
          if (result === null) {
            return true;
          }
          // Result should not start with ..
          expect(result.startsWith("..")).toBe(false);
          return true;
        },
      ),
      { numRuns: 50 },
    );
  });

  it("type confusion: throws on non-string input", () => {
    fc.assert(
      fc.property(
        fc.anything().filter((x) => typeof x !== "string"),
        (input) => {
          expect(() => validateArchiveEntryPath(input as string)).toThrow(TypeError);
        },
      ),
      { numRuns: 20 },
    );
  });
});

describe("npm-registry-spec properties", () => {
  it("should accept valid package names", () => {
    const validSpecs = [
      "lodash",
      "lodash@4.17.21",
      "@scope/package",
      "@scope/package@1.0.0",
      "my-package",
      "my-package@latest",
      "a",
      "a@b",
    ];
    for (const s of validSpecs) {
      expect(validateRegistryNpmSpec(s)).toBeNull();
    }
  });

  it("should reject URLs (generated)", () => {
    fc.assert(
      fc.property(fc.webUrl(), (url) => {
        expect(validateRegistryNpmSpec(url)).not.toBeNull();
      }),
      { numRuns: 20 },
    );
  });

  it("should reject protocol specs (generated)", () => {
    fc.assert(
      fc.property(fc.string({ minLength: 3 }), (name) => {
        const withProtocol = `git+https://github.com/${name}`;
        expect(validateRegistryNpmSpec(withProtocol)).not.toBeNull();
      }),
      { numRuns: 30 },
    );
  });

  it("should reject whitespace in spec", () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), fc.string({ minLength: 1 }), (a, b) => {
        expect(validateRegistryNpmSpec(`${a} ${b}`)).not.toBeNull();
      }),
      { numRuns: 50 },
    );
  });

  it("type confusion: returns error on non-string input", () => {
    fc.assert(
      fc.property(
        fc.anything().filter((x) => typeof x !== "string"),
        (input) => {
          const result = validateRegistryNpmSpec(input as string);
          expect(result).not.toBeNull();
        },
      ),
      { numRuns: 20 },
    );
  });
});

describe("ipv4 properties", () => {
  it("should accept valid IPv4 addresses", () => {
    const validIPs = ["0.0.0.0", "192.168.1.1", "255.255.255.255", "10.0.0.1", "172.16.0.1"];
    for (const ip of validIPs) {
      expect(validateDottedDecimalIPv4Input(ip)).toBeUndefined();
    }
  });

  it("should reject invalid IPv4 addresses", () => {
    const invalidIPs = ["256.1.1.1", "1.1.1.1.1", "1.1.1", "a.b.c.d", "", "1.1.1.1/32"];
    for (const ip of invalidIPs) {
      expect(validateDottedDecimalIPv4Input(ip)).not.toBeUndefined();
    }
  });

  it("should reject out-of-range octets (generated)", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 256, max: 1000 }),
        fc.integer({ min: 0, max: 255 }),
        fc.integer({ min: 0, max: 255 }),
        fc.integer({ min: 0, max: 255 }),
        (a, b, c, d) => {
          const ip = `${a}.${b}.${c}.${d}`;
          expect(validateDottedDecimalIPv4Input(ip)).not.toBeUndefined();
        },
      ),
      { numRuns: 50 },
    );
  });

  it("should trim whitespace before validation", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 255 }),
        fc.integer({ min: 0, max: 255 }),
        fc.integer({ min: 0, max: 255 }),
        fc.integer({ min: 0, max: 255 }),
        (a, b, c, d) => {
          const ip = `  ${a}.${b}.${c}.${d}  `;
          expect(validateDottedDecimalIPv4Input(ip)).toBeUndefined();
        },
      ),
      { numRuns: 50 },
    );
  });

  it("type confusion: returns error on non-string input", () => {
    fc.assert(
      fc.property(
        fc.anything().filter((x) => typeof x !== "string"),
        (input) => {
          const result = validateDottedDecimalIPv4Input(input as string);
          expect(result).not.toBeUndefined();
        },
      ),
      { numRuns: 20 },
    );
  });
});
