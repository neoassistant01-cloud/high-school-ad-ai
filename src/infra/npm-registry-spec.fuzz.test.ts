import { describe, expect, it } from "vitest";
import { validateRegistryNpmSpec } from "./npm-registry-spec.js";

// ============================================================================
// Protocol Attack Vectors
// ============================================================================

describe("npm-registry-spec protocol attacks", () => {
  describe("URL protocol injection", () => {
    it("rejects http:// protocol", () => {
      expect(validateRegistryNpmSpec("http://example.com/pkg")).not.toBeNull();
    });

    it("rejects https:// protocol", () => {
      expect(validateRegistryNpmSpec("https://evil.com/pkg")).not.toBeNull();
    });

    it("rejects file:// protocol", () => {
      expect(validateRegistryNpmSpec("file:///etc/passwd")).not.toBeNull();
    });

    it("rejects git:// protocol", () => {
      expect(validateRegistryNpmSpec("git://github.com/user/repo")).not.toBeNull();
    });

    it("rejects ssh:// protocol", () => {
      expect(validateRegistryNpmSpec("ssh://git@github.com/user/repo")).not.toBeNull();
    });

    it("rejects data: protocol", () => {
      expect(validateRegistryNpmSpec("data:text/html,<script>alert(1)</script>")).not.toBeNull();
    });

    it("rejects javascript: protocol", () => {
      expect(validateRegistryNpmSpec("javascript:alert(1)")).not.toBeNull();
    });

    it("rejects nested protocols", () => {
      expect(validateRegistryNpmSpec("pkg@https://evil.com")).not.toBeNull();
    });
  });

  describe("git ref injection", () => {
    it("rejects git hash refs", () => {
      expect(validateRegistryNpmSpec("pkg#abc123")).not.toBeNull();
    });

    it("rejects git branch refs", () => {
      expect(validateRegistryNpmSpec("pkg#feature-branch")).not.toBeNull();
    });

    it("rejects git semver refs", () => {
      expect(validateRegistryNpmSpec("pkg#^1.0.0")).not.toBeNull();
    });

    it("rejects git v-prefixed refs", () => {
      expect(validateRegistryNpmSpec("pkg#v1.2.3")).not.toBeNull();
    });
  });

  describe("protocol-like patterns", () => {
    it("rejects colons in package name", () => {
      expect(validateRegistryNpmSpec("my:package")).not.toBeNull();
    });

    it("rejects scoped with colon", () => {
      expect(validateRegistryNpmSpec("@scope/my:package")).not.toBeNull();
    });

    it("rejects version with colon", () => {
      expect(validateRegistryNpmSpec("pkg@1.0:beta")).not.toBeNull();
    });
  });
});

// ============================================================================
// Path Traversal Attempts
// ============================================================================

describe("npm-registry-spec path traversal", () => {
  it("rejects ../ in package name", () => {
    expect(validateRegistryNpmSpec("../etc/passwd")).not.toBeNull();
  });

  it("rejects ../ in version", () => {
    expect(validateRegistryNpmSpec("pkg@../1.0.0")).not.toBeNull();
  });

  it("rejects path-like segments", () => {
    expect(validateRegistryNpmSpec("../../../etc/passwd")).not.toBeNull();
  });

  it("rejects absolute paths", () => {
    expect(validateRegistryNpmSpec("/etc/passwd")).not.toBeNull();
  });

  it("rejects windows paths", () => {
    expect(validateRegistryNpmSpec("C:\\Windows\\System32")).not.toBeNull();
  });
});

// ============================================================================
// Valid Package Names (Positive Tests)
// ============================================================================

describe("npm-registry-spec valid packages", () => {
  it("accepts simple package name", () => {
    expect(validateRegistryNpmSpec("lodash")).toBeNull();
  });

  it("accepts scoped package", () => {
    expect(validateRegistryNpmSpec("@babel/core")).toBeNull();
  });

  it("accepts package with version", () => {
    expect(validateRegistryNpmSpec("lodash@4.17.21")).toBeNull();
  });

  it("accepts scoped with version", () => {
    expect(validateRegistryNpmSpec("@babel/core@7.24.0")).toBeNull();
  });

  it("accepts package with semver range", () => {
    expect(validateRegistryNpmSpec("lodash@^4.0.0")).toBeNull();
  });

  it("accepts package with tag", () => {
    expect(validateRegistryNpmSpec("lodash@latest")).toBeNull();
  });

  it("accepts package with tilde", () => {
    expect(validateRegistryNpmSpec("lodash@~4.17.0")).toBeNull();
  });

  it("accepts scoped with tag", () => {
    expect(validateRegistryNpmSpec("@babel/core@next")).toBeNull();
  });

  it("accepts package with dash", () => {
    expect(validateRegistryNpmSpec("my-package-name")).toBeNull();
  });

  it("accepts package with underscore", () => {
    expect(validateRegistryNpmSpec("my_package_name")).toBeNull();
  });

  it("accepts package with dot", () => {
    expect(validateRegistryNpmSpec("my.package.name")).toBeNull();
  });

  it("accepts package with tilde", () => {
    expect(validateRegistryNpmSpec("my~package")).toBeNull();
  });

  it("accepts package with underscore", () => {
    expect(validateRegistryNpmSpec("my_package")).toBeNull();
  });

  it("rejects package with slash (not valid npm name)", () => {
    // SECURITY FINDING: slash is not validated - this passes validation
    // Actually this is invalid per npm spec (no slashes in names)
    expect(validateRegistryNpmSpec("my/package")).not.toBeNull();
  });
});

// ============================================================================
// Invalid Package Names (Negative Tests)
// ============================================================================

describe("npm-registry-spec invalid packages", () => {
  it("rejects empty string", () => {
    expect(validateRegistryNpmSpec("")).not.toBeNull();
  });

  it("rejects whitespace only", () => {
    expect(validateRegistryNpmSpec("   ")).not.toBeNull();
  });

  it("rejects package with space", () => {
    expect(validateRegistryNpmSpec("my package")).not.toBeNull();
  });

  it("rejects uppercase letters", () => {
    expect(validateRegistryNpmSpec("MyPackage")).not.toBeNull();
  });

  it("rejects package starting with underscore", () => {
    expect(validateRegistryNpmSpec("_package")).not.toBeNull();
  });

  it("rejects package starting with dash", () => {
    expect(validateRegistryNpmSpec("-package")).not.toBeNull();
  });

  it("rejects scoped package without name", () => {
    expect(validateRegistryNpmSpec("@")).not.toBeNull();
  });

  it("rejects scoped package without scope name", () => {
    expect(validateRegistryNpmSpec("@/package")).not.toBeNull();
  });

  it("rejects missing version after @", () => {
    expect(validateRegistryNpmSpec("pkg@")).not.toBeNull();
  });

  it("rejects version with backslash", () => {
    expect(validateRegistryNpmSpec("pkg@1.0\\.0")).not.toBeNull();
  });

  it("rejects version with forward slash", () => {
    expect(validateRegistryNpmSpec("pkg@1.0/0")).not.toBeNull();
  });
});

// ============================================================================
// Type Confusion Tests
// ============================================================================

describe("npm-registry-spec type confusion", () => {
  it("handles null input (throws TypeError - needs fixing)", () => {
    // SECURITY FINDING: throws TypeError instead of returning validation error
    expect(() => validateRegistryNpmSpec(null as unknown as string)).toThrow(TypeError);
  });

  it("handles undefined input (throws TypeError - needs fixing)", () => {
    expect(() => validateRegistryNpmSpec(undefined as unknown as string)).toThrow(TypeError);
  });

  it("handles number input (throws TypeError - needs fixing)", () => {
    expect(() => validateRegistryNpmSpec(123 as unknown as string)).toThrow(TypeError);
  });

  it("handles object input (throws TypeError - needs fixing)", () => {
    expect(() => validateRegistryNpmSpec({ name: "pkg" } as unknown as string)).toThrow(TypeError);
  });

  it("handles array input (throws TypeError - needs fixing)", () => {
    expect(() => validateRegistryNpmSpec(["pkg"] as unknown as string)).toThrow(TypeError);
  });

  it("handles boolean input (throws TypeError - needs fixing)", () => {
    expect(() => validateRegistryNpmSpec(true as unknown as string)).toThrow(TypeError);
  });
});

// ============================================================================
// Injection Attempts
// ============================================================================

describe("npm-registry-spec injection attempts", () => {
  it("rejects shell command injection", () => {
    expect(validateRegistryNpmSpec("pkg; rm -rf /")).not.toBeNull();
  });

  it("rejects pipe in package name", () => {
    expect(validateRegistryNpmSpec("pkg | cat /etc/passwd")).not.toBeNull();
  });

  it("rejects backtick injection", () => {
    expect(validateRegistryNpmSpec("pkg`whoami`")).not.toBeNull();
  });

  it("rejects dollar expansion", () => {
    expect(validateRegistryNpmSpec("pkg$(whoami)")).not.toBeNull();
  });

  it("rejects newlines in package name", () => {
    expect(validateRegistryNpmSpec("pkg\nmalicious")).not.toBeNull();
  });

  it("rejects carriage return injection", () => {
    expect(validateRegistryNpmSpec("pkg\rrm -rf /")).not.toBeNull();
  });

  it("rejects tab injection", () => {
    expect(validateRegistryNpmSpec("pkg\tmalicious")).not.toBeNull();
  });

  it("rejects null byte injection", () => {
    expect(validateRegistryNpmSpec("pkg\x00malicious")).not.toBeNull();
  });
});

// ============================================================================
// Length Boundary Tests
// ============================================================================

describe("npm-registry-spec length boundaries", () => {
  it("accepts very long package name (no explicit limit)", () => {
    const longName = "a".repeat(10000);
    // Current validation accepts valid patterns regardless of length
    expect(validateRegistryNpmSpec(longName)).toBeNull();
  });

  it("accepts very long version string (no explicit limit)", () => {
    const longVersion = "1.".repeat(10000);
    expect(validateRegistryNpmSpec(`pkg@${longVersion}`)).toBeNull();
  });

  it("handles many @ symbols", () => {
    const manyAts = "@".repeat(1000);
    expect(validateRegistryNpmSpec(manyAts)).not.toBeNull();
  });
});

// ============================================================================
// Unicode Edge Cases
// ============================================================================

describe("npm-registry-spec unicode edge cases", () => {
  it("rejects unicode package names", () => {
    expect(validateRegistryNpmSpec("中文包")).not.toBeNull();
  });

  it("rejects cyrillic package names", () => {
    expect(validateRegistryNpmSpec("пакет")).not.toBeNull();
  });

  it("rejects emoji in package name", () => {
    expect(validateRegistryNpmSpec("📦")).not.toBeNull();
  });

  it("rejects zero-width characters", () => {
    expect(validateRegistryNpmSpec("pkg\u200B")).not.toBeNull();
  });
});
