import type { Hex } from "viem";
import { chains, type ChainName } from "./types.js";

/**
 * Validates that a string starts with "0x" prefix
 * @param value - The string to validate
 * @param name - The name of the field for error messages
 * @returns The validated hex string
 */
export function validateHex(value: string, name: string): Hex {
  if (!value.startsWith("0x")) {
    throw new Error(`${name} must start with 0x`);
  }
  return value as Hex;
}

/**
 * Validates chain name and returns chain object
 * @param chainName - The chain name to validate
 * @returns The chain object
 */
export function validateChain(chainName: string) {
  const chain = chains[chainName as ChainName];
  if (!chain) {
    throw new Error(
      `Unsupported chain: ${chainName}. Supported chains: ${Object.keys(
        chains
      ).join(", ")}`
    );
  }
  return chain;
}
