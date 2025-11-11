import type { ChainName } from "./types.js";

/**
 * Get RPC URL for the specified chain from environment variables
 * @param chain - The chain name (mainnet or sepolia)
 * @param providedUrl - Optional RPC URL provided by user
 * @returns RPC URL for the chain
 */
export function getRpcUrl(
  chain: ChainName,
  providedUrl?: string
): string | undefined {
  // If user provided RPC URL, use it
  if (providedUrl) {
    return providedUrl;
  }

  // Otherwise, get from environment variables based on chain
  const envVarName =
    chain === "mainnet" ? "RPC_URL_MAINNET" : "RPC_URL_SEPOLIA";
  const rpcUrl = process.env[envVarName];

  if (rpcUrl) {
    return rpcUrl;
  }

  // Fallback to generic RPC_URL if available (for backward compatibility)
  return process.env.RPC_URL;
}
