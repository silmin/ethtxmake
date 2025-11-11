import { describe, test, expect } from "bun:test";
import { validateHex, validateChain } from "../src/lib/validation";

describe("validateHex", () => {
  test("should accept valid hex string", () => {
    const result = validateHex("0x1234", "test");
    expect(result).toBe("0x1234");
  });

  test("should accept empty hex string", () => {
    const result = validateHex("0x", "test");
    expect(result).toBe("0x");
  });

  test("should throw error if missing 0x prefix", () => {
    expect(() => validateHex("1234", "test")).toThrow(
      "test must start with 0x"
    );
  });

  test("should throw error for empty string", () => {
    expect(() => validateHex("", "test")).toThrow("test must start with 0x");
  });
});

describe("validateChain", () => {
  test("should accept mainnet", () => {
    const chain = validateChain("mainnet");
    expect(chain.name).toBe("Ethereum");
    expect(chain.id).toBe(1);
  });

  test("should accept sepolia", () => {
    const chain = validateChain("sepolia");
    expect(chain.name).toBe("Sepolia");
    expect(chain.id).toBe(11155111);
  });

  test("should throw error for unsupported chain", () => {
    expect(() => validateChain("unsupported")).toThrow(
      "Unsupported chain: unsupported"
    );
  });

  test("should throw error for empty chain name", () => {
    expect(() => validateChain("")).toThrow("Unsupported chain: ");
  });
});
