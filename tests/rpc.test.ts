import { describe, test, expect } from "bun:test";
import { signTransaction } from "../src/lib/transaction";
import type { SignTransactionParams } from "../src/lib/types";

// Test constants
const TEST_PRIVATE_KEY =
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const TEST_ADDRESS = "0x1234567890123456789012345678901234567890";

// RPC tests require RPC_URL_SEPOLIA environment variable
const RPC_URL = process.env.RPC_URL_SEPOLIA || process.env.RPC_URL;
const SKIP_RPC_TESTS = !RPC_URL;

if (SKIP_RPC_TESTS) {
  console.warn(
    "⚠️  Skipping RPC tests: RPC_URL_SEPOLIA not set in environment variables"
  );
  console.warn(
    "   Set RPC_URL_SEPOLIA to a Sepolia endpoint to enable RPC integration tests"
  );
}

describe("RPC Integration Tests (Sepolia)", () => {
  describe("signTransaction with RPC nonce fetch", () => {
    test.skipIf(SKIP_RPC_TESTS)(
      "should fetch nonce from RPC automatically",
      async () => {
        const params: SignTransactionParams = {
          to: TEST_ADDRESS,
          amount: "0.01",
          privateKey: TEST_PRIVATE_KEY,
          chain: "sepolia",
          rpcUrl: RPC_URL,
          gasPrice: "20",
          gasLimit: "21000",
        };

        const result = await signTransaction(params);

        // Nonce should be a non-negative integer
        expect(result.nonce).toBeGreaterThanOrEqual(0);
        expect(Number.isInteger(result.nonce)).toBe(true);
        expect(result.to).toBe(TEST_ADDRESS);
        expect(result.amount).toBe("0.01");
        expect(result.signedTransaction).toMatch(/^0x/);
      },
      { timeout: 10000 } // 10 second timeout for network request
    );

    test.skipIf(SKIP_RPC_TESTS)(
      "should use fetched nonce in signature",
      async () => {
        const params: SignTransactionParams = {
          to: TEST_ADDRESS,
          amount: "0.01",
          privateKey: TEST_PRIVATE_KEY,
          chain: "sepolia",
          rpcUrl: RPC_URL,
          gasPrice: "20",
          gasLimit: "21000",
        };

        const result1 = await signTransaction(params);
        const result2 = await signTransaction(params);

        // Both should fetch the same nonce (assuming no transactions in between)
        expect(result1.nonce).toBe(result2.nonce);
        // And produce the same signature
        expect(result1.signedTransaction).toBe(result2.signedTransaction);
      },
      { timeout: 10000 }
    );

    test.skipIf(SKIP_RPC_TESTS)(
      "should prefer manual nonce over RPC fetch when both provided",
      async () => {
        const manualNonce = 999;
        const params: SignTransactionParams = {
          to: TEST_ADDRESS,
          amount: "0.01",
          privateKey: TEST_PRIVATE_KEY,
          chain: "sepolia",
          nonce: manualNonce,
          rpcUrl: RPC_URL,
          gasPrice: "20",
          gasLimit: "21000",
        };

        const result = await signTransaction(params);

        // Should use manual nonce, not fetch from RPC
        expect(result.nonce).toBe(manualNonce);
      },
      { timeout: 10000 }
    );
  });

  describe("RPC error handling", () => {
    test(
      "should throw error for invalid RPC endpoint",
      async () => {
        const params: SignTransactionParams = {
          to: TEST_ADDRESS,
          amount: "0.01",
          privateKey: TEST_PRIVATE_KEY,
          chain: "sepolia",
          rpcUrl: "https://invalid.rpc.endpoint.that.does.not.exist.example",
          gasPrice: "20",
          gasLimit: "21000",
        };

        await expect(signTransaction(params)).rejects.toThrow();
      },
      { timeout: 10000 }
    );
  });
});
