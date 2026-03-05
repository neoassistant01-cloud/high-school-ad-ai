import { describe, expect, it } from "vitest";
import { validateDottedDecimalIPv4Input, validateIPv4AddressInput } from "./ipv4.js";

// ============================================================================
// IPv4 Validation Attack Vectors
// ============================================================================

describe("ipv4 validation attacks", () => {
  describe("IP octet overflow", () => {
    it("rejects octet > 255 (single)", () => {
      expect(validateDottedDecimalIPv4Input("256.0.0.1")).not.toBeUndefined();
    });

    it("rejects octet > 255 (multiple)", () => {
      expect(validateDottedDecimalIPv4Input("256.256.256.256")).not.toBeUndefined();
    });

    it("rejects extremely large octet", () => {
      expect(validateDottedDecimalIPv4Input("999.0.0.1")).not.toBeUndefined();
    });

    it("rejects max uint8 overflow", () => {
      expect(validateDottedDecimalIPv4Input("300.0.0.1")).not.toBeUndefined();
    });
  });

  describe("Dotted-decimal edge cases", () => {
    it("accepts valid 0.0.0.0", () => {
      expect(validateDottedDecimalIPv4Input("0.0.0.0")).toBeUndefined();
    });

    it("accepts valid 127.0.0.1 (localhost)", () => {
      expect(validateDottedDecimalIPv4Input("127.0.0.1")).toBeUndefined();
    });

    it("accepts valid 255.255.255.255 (broadcast)", () => {
      expect(validateDottedDecimalIPv4Input("255.255.255.255")).toBeUndefined();
    });

    it("accepts valid private IP 192.168.1.1", () => {
      expect(validateDottedDecimalIPv4Input("192.168.1.1")).toBeUndefined();
    });

    it("accepts valid 10.0.0.1", () => {
      expect(validateDottedDecimalIPv4Input("10.0.0.1")).toBeUndefined();
    });

    it("accepts valid 172.16.0.1", () => {
      expect(validateDottedDecimalIPv4Input("172.16.0.1")).toBeUndefined();
    });
  });

  describe("Insufficient octets", () => {
    it("rejects single octet", () => {
      expect(validateDottedDecimalIPv4Input("1")).not.toBeUndefined();
    });

    it("rejects two octets", () => {
      expect(validateDottedDecimalIPv4Input("1.2")).not.toBeUndefined();
    });

    it("rejects three octets", () => {
      expect(validateDottedDecimalIPv4Input("1.2.3")).not.toBeUndefined();
    });
  });

  describe("Too many octets", () => {
    it("rejects five octets", () => {
      expect(validateDottedDecimalIPv4Input("1.2.3.4.5")).not.toBeUndefined();
    });

    it("rejects six octets", () => {
      expect(validateDottedDecimalIPv4Input("1.2.3.4.5.6")).not.toBeUndefined();
    });
  });

  describe("Empty/missing octets", () => {
    it("rejects empty string", () => {
      expect(validateDottedDecimalIPv4Input("")).not.toBeUndefined();
    });

    it("rejects single dot", () => {
      expect(validateDottedDecimalIPv4Input(".")).not.toBeUndefined();
    });

    it("rejects double dot", () => {
      expect(validateDottedDecimalIPv4Input("..")).not.toBeUndefined();
    });

    it("rejects leading dot", () => {
      expect(validateDottedDecimalIPv4Input(".1.2.3")).not.toBeUndefined();
    });

    it("rejects trailing dot", () => {
      expect(validateDottedDecimalIPv4Input("1.2.3.")).not.toBeUndefined();
    });

    it("rejects consecutive dots", () => {
      expect(validateDottedDecimalIPv4Input("1..2.3")).not.toBeUndefined();
    });
  });

  describe("Non-numeric octets", () => {
    it("rejects letters in octet", () => {
      expect(validateDottedDecimalIPv4Input("abc.0.0.1")).not.toBeUndefined();
    });

    it("rejects mixed alphanumeric", () => {
      expect(validateDottedDecimalIPv4Input("1a.0.0.1")).not.toBeUndefined();
    });

    it("rejects hex in octet", () => {
      expect(validateDottedDecimalIPv4Input("0xFF.0.0.1")).not.toBeUndefined();
    });

    it("rejects octal in octet", () => {
      expect(validateDottedDecimalIPv4Input("010.0.0.1")).not.toBeUndefined(); // Treated as decimal 10, valid
    });
  });

  describe("Whitespace issues", () => {
    it("accepts leading whitespace (trimmed by underlying)", () => {
      // The underlying isCanonicalDottedDecimalIPv4 trims the input
      expect(validateDottedDecimalIPv4Input(" 192.168.1.1")).toBeUndefined();
    });

    it("accepts trailing whitespace (trimmed by underlying)", () => {
      expect(validateDottedDecimalIPv4Input("192.168.1.1 ")).toBeUndefined();
    });

    it("rejects whitespace in middle", () => {
      expect(validateDottedDecimalIPv4Input("192.168 .1.1")).not.toBeUndefined();
    });

    it("rejects tab in IP", () => {
      expect(validateDottedDecimalIPv4Input("192.168.\t1.1")).not.toBeUndefined();
    });

    it("rejects newline in IP", () => {
      expect(validateDottedDecimalIPv4Input("192.168.\n1.1")).not.toBeUndefined();
    });
  });

  describe("Negative numbers", () => {
    it("rejects negative octet", () => {
      expect(validateDottedDecimalIPv4Input("-1.0.0.1")).not.toBeUndefined();
    });

    it("rejects all negative octets", () => {
      expect(validateDottedDecimalIPv4Input("-1.-2.-3.-4")).not.toBeUndefined();
    });
  });

  describe("Special characters in IP", () => {
    it("rejects special chars", () => {
      expect(validateDottedDecimalIPv4Input("192!168.1.1")).not.toBeUndefined();
    });

    it("rejects @ symbol", () => {
      expect(validateDottedDecimalIPv4Input("192@168.1.1")).not.toBeUndefined();
    });

    it("rejects # symbol", () => {
      expect(validateDottedDecimalIPv4Input("192.168#1.1")).not.toBeUndefined();
    });

    it("rejects $ symbol", () => {
      expect(validateDottedDecimalIPv4Input("192.168.$1.1")).not.toBeUndefined();
    });

    it("rejects % symbol", () => {
      expect(validateDottedDecimalIPv4Input("192.168.%1.1")).not.toBeUndefined();
    });

    it("rejects ^ symbol", () => {
      expect(validateDottedDecimalIPv4Input("192.168.^1.1")).not.toBeUndefined();
    });

    it("rejects & symbol", () => {
      expect(validateDottedDecimalIPv4Input("192.168.&1.1")).not.toBeUndefined();
    });
  });
});

// ============================================================================
// IPv4 Alternative Formats
// ============================================================================

describe("ipv4 alternative format handling", () => {
  describe("Integer representation (dword)", () => {
    it("rejects single large integer", () => {
      // Some systems interpret this as 1.0.0.1 (1 * 256^3 + 0 * 256^2 + 0 * 256 + 1)
      expect(validateDottedDecimalIPv4Input("16777217")).not.toBeUndefined();
    });
  });

  describe("Hex representation", () => {
    it("rejects hex format", () => {
      expect(validateDottedDecimalIPv4Input("0xC0.0xA8.0x01.0x01")).not.toBeUndefined();
    });
  });

  describe("IPv4-mapped IPv6", () => {
    it("rejects IPv6-mapped IPv4", () => {
      expect(validateDottedDecimalIPv4Input("::ffff:192.168.1.1")).not.toBeUndefined();
    });
  });
});

// ============================================================================
// Injection Attempts
// ============================================================================

describe("ipv4 injection attempts", () => {
  it("rejects command injection", () => {
    expect(validateDottedDecimalIPv4Input("192.168.1.1; rm -rf /")).not.toBeUndefined();
  });

  it("rejects pipe in IP", () => {
    expect(validateDottedDecimalIPv4Input("192.168.1.1 | cat /etc/passwd")).not.toBeUndefined();
  });

  it("rejects backtick injection", () => {
    expect(validateDottedDecimalIPv4Input("192.`whoami`.1.1")).not.toBeUndefined();
  });

  it("rejects newlines", () => {
    expect(validateDottedDecimalIPv4Input("192.168.\n1.1")).not.toBeUndefined();
  });

  it("rejects null bytes", () => {
    expect(validateDottedDecimalIPv4Input("192.168.\x001.1")).not.toBeUndefined();
  });

  it("rejects null byte at end", () => {
    expect(validateDottedDecimalIPv4Input("192.168.1.1\x00")).not.toBeUndefined();
  });
});

// ============================================================================
// Type Confusion Tests
// ============================================================================

describe("ipv4 type confusion", () => {
  it("handles null input", () => {
    // null is treated as empty string - returns error
    expect(validateDottedDecimalIPv4Input(null as unknown as string)).not.toBeUndefined();
  });

  it("handles undefined input gracefully", () => {
    // undefined is allowed as param - returns "IP address is required"
    expect(validateDottedDecimalIPv4Input(undefined)).not.toBeUndefined();
  });

  it("handles number input (throws TypeError - needs fixing)", () => {
    // Number passed directly throws because .trim() doesn't exist on number
    expect(() => validateDottedDecimalIPv4Input(3232235777 as unknown as string)).toThrow(
      TypeError,
    );
  });

  it("handles object input (throws TypeError - needs fixing)", () => {
    // Object.toString() = "[object Object]" - throws on trim()
    expect(() =>
      validateDottedDecimalIPv4Input({ ip: "192.168.1.1" } as unknown as string),
    ).toThrow(TypeError);
  });

  it("handles array input (throws TypeError - needs fixing)", () => {
    // Array.toString() = "192.168.1.1" - but throws on trim()
    expect(() => validateDottedDecimalIPv4Input(["192.168.1.1"] as unknown as string)).toThrow(
      TypeError,
    );
  });

  it("handles boolean input (throws TypeError - needs fixing)", () => {
    // boolean.toString() = "true" - but throws on trim()
    expect(() => validateDottedDecimalIPv4Input(true as unknown as string)).toThrow(TypeError);
  });
});

// ============================================================================
// Backward Compatibility
// ============================================================================

describe("ipv4 backward compatibility", () => {
  it("validateIPv4AddressInput is alias for validateDottedDecimalIPv4Input", () => {
    expect(validateIPv4AddressInput("192.168.1.1")).toBeUndefined();
    expect(validateIPv4AddressInput("")).not.toBeUndefined();
  });
});

// ============================================================================
// Edge Cases
// ============================================================================

describe("ipv4 edge cases", () => {
  it("handles extremely long input", () => {
    const long = "1".repeat(10000);
    expect(validateDottedDecimalIPv4Input(long)).not.toBeUndefined();
  });

  it("handles only dots", () => {
    expect(validateDottedDecimalIPv4Input("....")).not.toBeUndefined();
  });

  it("handles single zero", () => {
    expect(validateDottedDecimalIPv4Input("0")).not.toBeUndefined();
  });

  it("handles zeros only", () => {
    expect(validateDottedDecimalIPv4Input("0.0.0.0")).toBeUndefined();
  });

  it("handles leading zeros", () => {
    // Some parsers accept 01.01.01.01, some don't - be strict
    expect(validateDottedDecimalIPv4Input("01.01.01.01")).not.toBeUndefined();
  });

  it("handles IPv4 with port notation", () => {
    expect(validateDottedDecimalIPv4Input("192.168.1.1:8080")).not.toBeUndefined();
  });

  it("handles CIDR notation", () => {
    expect(validateDottedDecimalIPv4Input("192.168.1.0/24")).not.toBeUndefined();
  });

  it("handles netmask notation", () => {
    expect(validateDottedDecimalIPv4Input("192.168.1.0/255.255.255.0")).not.toBeUndefined();
  });

  it("handles hostname that looks like IP", () => {
    expect(validateDottedDecimalIPv4Input("my.server.com")).not.toBeUndefined();
  });
});
