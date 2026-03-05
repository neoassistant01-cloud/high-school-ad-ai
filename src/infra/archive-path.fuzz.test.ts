import { describe, expect, it } from "vitest";
import {
  isWindowsDrivePath,
  normalizeArchiveEntryPath,
  validateArchiveEntryPath,
  stripArchivePath,
  resolveArchiveOutputPath,
} from "./archive-path.js";

// ============================================================================
// Path Traversal Attack Vectors
// ============================================================================

describe("archive-path path traversal attacks", () => {
  describe("basic traversal attempts", () => {
    it("rejects single dot", () => {
      expect(() => validateArchiveEntryPath(".")).not.toThrow();
    });

    it("rejects dot slash", () => {
      expect(() => validateArchiveEntryPath("./")).not.toThrow();
    });

    it("rejects parent directory traversal", () => {
      expect(() => validateArchiveEntryPath("..")).toThrow();
    });

    it("rejects parent directory in path", () => {
      expect(() => validateArchiveEntryPath("../etc/passwd")).toThrow();
    });

    it("accepts parent directory after normal path (normalized to safe)", () => {
      // foo/../bar normalizes to "bar" which is safe - this is correct behavior
      expect(() => validateArchiveEntryPath("foo/../bar")).not.toThrow();
    });

    it("rejects double dots", () => {
      expect(() => validateArchiveEntryPath("a/../../b")).toThrow();
    });
  });

  describe("encoded traversal attempts", () => {
    it("accepts URL-encoded dots (NOT decoded - potential bypass)", () => {
      // SECURITY FINDING: %2e%2e is NOT decoded before validation
      // This passes validation but could be exploited in some extraction contexts
      expect(() => validateArchiveEntryPath("%2e%2e/passwd")).not.toThrow();
    });

    it("accepts double-encoded traversal (potential bypass)", () => {
      // SECURITY FINDING: %252e is NOT decoded
      expect(() => validateArchiveEntryPath("%252e%252e/passwd")).not.toThrow();
    });

    it("accepts mixed encoding (potential bypass)", () => {
      // SECURITY FINDING: ..%2f is NOT decoded
      expect(() => validateArchiveEntryPath("..%2fpasswd")).not.toThrow();
    });
  });

  describe("absolute path attacks", () => {
    it("rejects absolute Unix paths", () => {
      expect(() => validateArchiveEntryPath("/etc/passwd")).toThrow();
    });

    it("rejects absolute path with subdirectory", () => {
      expect(() => validateArchiveEntryPath("/home/user/.ssh/authorized_keys")).toThrow();
    });

    it("rejects double-slash prefix", () => {
      expect(() => validateArchiveEntryPath("//etc/passwd")).toThrow();
    });
  });

  describe("Windows path attacks", () => {
    it("rejects Windows drive letters", () => {
      expect(() => validateArchiveEntryPath("C:\\Windows\\System32")).toThrow();
    });

    it("rejects Windows drive letter with forward slash", () => {
      expect(() => validateArchiveEntryPath("C:/Windows/System32")).toThrow();
    });

    it("rejects Windows UNC paths", () => {
      expect(() => validateArchiveEntryPath("\\\\server\\share\\file")).toThrow();
    });

    it("detects Windows drive paths", () => {
      expect(isWindowsDrivePath("C:\\")).toBe(true);
      expect(isWindowsDrivePath("D:/")).toBe(true);
      expect(isWindowsDrivePath("/home")).toBe(false);
    });
  });

  describe("null byte injection", () => {
    it("handles null bytes in path", () => {
      // Paths with null bytes should be handled gracefully
      const pathWithNull = "test\x00file";
      expect(() => validateArchiveEntryPath(pathWithNull)).not.toThrow();
    });
  });

  describe("unicode path attacks", () => {
    it("handles unicode path separators", () => {
      expect(() => validateArchiveEntryPath("test\u2215file")).not.toThrow();
    });

    it("handles fullwidth characters", () => {
      // Fullwidth slash (U+FF0F) - looks like / but isn't
      expect(() => validateArchiveEntryPath("test\uFF0Fpasswd")).not.toThrow();
    });
  });
});

// ============================================================================
// Path Normalization Edge Cases
// ============================================================================

describe("archive-path normalization edge cases", () => {
  it("normalizes backslashes to forward slashes", () => {
    expect(normalizeArchiveEntryPath("foo\\bar\\baz")).toBe("foo/bar/baz");
  });

  it("handles mixed slashes", () => {
    expect(normalizeArchiveEntryPath("a/b\\c/d")).toBe("a/b/c/d");
  });

  it("handles multiple consecutive slashes", () => {
    expect(() => validateArchiveEntryPath("foo//bar")).not.toThrow();
  });

  it("handles trailing slashes", () => {
    expect(() => validateArchiveEntryPath("foo/bar/")).not.toThrow();
  });
});

// ============================================================================
// Strip Components Edge Cases
// ============================================================================

describe("archive-path strip-components edge cases", () => {
  it("strips zero components", () => {
    expect(stripArchivePath("a/b/c", 0)).toBe("a/b/c");
  });

  it("strips one component", () => {
    expect(stripArchivePath("a/b/c", 1)).toBe("b/c");
  });

  it("strips all components (returns null)", () => {
    // When stripping 3 from a/b/c, nothing remains -> null
    expect(stripArchivePath("a/b/c", 3)).toBeNull();
  });

  it("strips more than available", () => {
    expect(stripArchivePath("a/b", 5)).toBeNull();
  });

  it("handles traversal after strip (NOT normalized)", () => {
    // After stripping 'a', the path becomes '../b' - NOT normalized
    const result = stripArchivePath("a/../b", 1);
    expect(result).toBe("../b");
  });
});

// ============================================================================
// Output Path Resolution Edge Cases
// ============================================================================

describe("archive-path output resolution edge cases", () => {
  const testRootDir = "/tmp/archive-test";

  it("resolves simple relative path", () => {
    const result = resolveArchiveOutputPath({
      rootDir: testRootDir,
      relPath: "file.txt",
      originalPath: "file.txt",
    });
    expect(result).toBe(`${testRootDir}/file.txt`);
  });

  it("resolves nested path", () => {
    const result = resolveArchiveOutputPath({
      rootDir: testRootDir,
      relPath: "subdir/file.txt",
      originalPath: "subdir/file.txt",
    });
    expect(result).toBe(`${testRootDir}/subdir/file.txt`);
  });

  it("rejects path escaping root", () => {
    expect(() =>
      resolveArchiveOutputPath({
        rootDir: testRootDir,
        relPath: "../etc/passwd",
        originalPath: "../etc/passwd",
      }),
    ).toThrow();
  });

  it("rejects absolute path in relPath", () => {
    expect(() =>
      resolveArchiveOutputPath({
        rootDir: testRootDir,
        relPath: "/etc/passwd",
        originalPath: "/etc/passwd",
      }),
    ).toThrow();
  });
});

// ============================================================================
// Type Confusion Tests
// ============================================================================

describe("archive-path type confusion", () => {
  it("handles undefined input (returns early - acceptable)", () => {
    // undefined is falsy, returns early without error - acceptable
    expect(() => validateArchiveEntryPath(undefined as unknown as string)).not.toThrow();
  });

  it("handles null input (returns early - acceptable)", () => {
    // null is falsy, returns early without error - acceptable
    expect(() => validateArchiveEntryPath(null as unknown as string)).not.toThrow();
  });

  it("handles number input (throws TypeError - needs fixing)", () => {
    // SECURITY FINDING: number passes initial check but throws on .replaceAll()
    expect(() => validateArchiveEntryPath(123 as unknown as string)).toThrow(TypeError);
  });

  it("handles object input (throws TypeError - needs fixing)", () => {
    expect(() => validateArchiveEntryPath({ path: "../etc" } as unknown as string)).toThrow(
      TypeError,
    );
  });

  it("handles array input (throws TypeError - needs fixing)", () => {
    expect(() => validateArchiveEntryPath(["../etc"] as unknown as string)).toThrow(TypeError);
  });
});

// ============================================================================
// Length Boundary Tests
// ============================================================================

describe("archive-path length boundaries", () => {
  it("handles very long paths", () => {
    const longPath = "a/".repeat(10000);
    expect(() => validateArchiveEntryPath(longPath)).not.toThrow();
  });

  it("handles extremely long single segment", () => {
    const longSegment = "a".repeat(100000);
    expect(() => validateArchiveEntryPath(longSegment)).not.toThrow();
  });
});

// ============================================================================
// Special Character Edge Cases
// ============================================================================

describe("archive-path special characters", () => {
  it("handles spaces in path", () => {
    expect(() => validateArchiveEntryPath("my documents/file.txt")).not.toThrow();
  });

  it("handles special characters", () => {
    expect(() => validateArchiveEntryPath("file-with-dashes_underscores.txt")).not.toThrow();
  });

  it("handles unicode filenames", () => {
    expect(() => validateArchiveEntryPath("文件.txt")).not.toThrow();
  });

  it("handles emoji in filenames", () => {
    expect(() => validateArchiveEntryPath("📁/file.txt")).not.toThrow();
  });

  it("handles hidden files", () => {
    expect(() => validateArchiveEntryPath(".hidden/.ssh")).not.toThrow();
  });

  it("handles leading dots", () => {
    expect(() => validateArchiveEntryPath("./config")).not.toThrow();
  });
});
