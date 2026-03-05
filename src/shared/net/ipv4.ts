import { isCanonicalDottedDecimalIPv4 } from "./ip.js";

export function validateDottedDecimalIPv4Input(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return "IP address must be a string";
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return "IP address is required for custom bind mode";
  }
  if (isCanonicalDottedDecimalIPv4(trimmed)) {
    return undefined;
  }
  return "Invalid IPv4 address (e.g., 192.168.1.100)";
}

// Backward-compatible alias for callers using the old helper name.
export function validateIPv4AddressInput(value: string | undefined): string | undefined {
  return validateDottedDecimalIPv4Input(value);
}
