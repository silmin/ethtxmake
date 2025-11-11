import { describe, test, expect } from "bun:test";
import { signTransaction } from "../src/lib/transaction";
import type { SignTransactionParams } from "../src/lib/types";

// Test constants
const TEST_PRIVATE_KEY =
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const TEST_ADDRESS = "0x1234567890123456789012345678901234567890";

describe("Integration Tests", () => {
  describe("signTransaction - offline signing", () => {
    test("should sign transaction with manual nonce", async () => {
      const params: SignTransactionParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        chain: "sepolia",
        nonce: 5,
        gasPrice: "20",
        gasLimit: "21000",
      };

      const result = await signTransaction(params);

      expect(result.nonce).toBe(5);
      expect(result.to).toBe(TEST_ADDRESS);
      expect(result.amount).toBe("0.01");
      expect(result.signedTransaction).toMatch(/^0x/);
      expect(result.signedTransaction.length).toBeGreaterThan(100);
      expect(result.from).toMatch(/^0x/);
    });

    test("should sign transaction with custom gas settings", async () => {
      const params: SignTransactionParams = {
        to: TEST_ADDRESS,
        amount: "0.05",
        privateKey: TEST_PRIVATE_KEY,
        chain: "mainnet",
        nonce: 10,
        gasPrice: "50",
        gasLimit: "30000",
        data: "0x1234",
      };

      const result = await signTransaction(params);

      expect(result.nonce).toBe(10);
      expect(result.to).toBe(TEST_ADDRESS);
      expect(result.amount).toBe("0.05");
      expect(result.signedTransaction).toMatch(/^0x/);
      expect(result.from).toMatch(/^0x/);
    });
  });

  describe("Signature determinism", () => {
    test("should create consistent signatures for same parameters", async () => {
      const params: SignTransactionParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        chain: "sepolia",
        nonce: 5,
        gasPrice: "20",
        gasLimit: "21000",
      };

      const result1 = await signTransaction(params);
      const result2 = await signTransaction(params);

      // Same parameters should produce same signature
      expect(result1.signedTransaction).toBe(result2.signedTransaction);
    });

    test("should create different signatures for different nonces", async () => {
      const baseParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        chain: "sepolia" as const,
        gasPrice: "20",
        gasLimit: "21000",
      };

      const result1 = await signTransaction({ ...baseParams, nonce: 5 });
      const result2 = await signTransaction({ ...baseParams, nonce: 6 });

      // Different nonces should produce different signatures
      expect(result1.signedTransaction).not.toBe(result2.signedTransaction);
      expect(result1.nonce).toBe(5);
      expect(result2.nonce).toBe(6);
    });

    test("should create different signatures for different amounts", async () => {
      const baseParams = {
        to: TEST_ADDRESS,
        privateKey: TEST_PRIVATE_KEY,
        chain: "sepolia" as const,
        nonce: 0,
        gasPrice: "20",
        gasLimit: "21000",
      };

      const result1 = await signTransaction({ ...baseParams, amount: "0.01" });
      const result2 = await signTransaction({ ...baseParams, amount: "0.02" });

      expect(result1.signedTransaction).not.toBe(result2.signedTransaction);
      expect(result1.amount).toBe("0.01");
      expect(result2.amount).toBe("0.02");
    });

    test("should create different signatures for different chains", async () => {
      const baseParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        nonce: 0,
        gasPrice: "20",
        gasLimit: "21000",
      };

      const result1 = await signTransaction({ ...baseParams, chain: "mainnet" });
      const result2 = await signTransaction({ ...baseParams, chain: "sepolia" });

      // Different chains should produce different signatures due to chainId
      expect(result1.signedTransaction).not.toBe(result2.signedTransaction);
    });
  });

  describe("Chain-specific behavior", () => {
    test("should sign for mainnet with correct chain ID", async () => {
      const params: SignTransactionParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        chain: "mainnet",
        nonce: 0,
        gasPrice: "20",
        gasLimit: "21000",
      };

      const result = await signTransaction(params);
      expect(result.signedTransaction).toMatch(/^0x/);
      // Mainnet signature will be different from sepolia due to chainId
    });

    test("should sign for sepolia with correct chain ID", async () => {
      const params: SignTransactionParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        chain: "sepolia",
        nonce: 0,
        gasPrice: "20",
        gasLimit: "21000",
      };

      const result = await signTransaction(params);
      expect(result.signedTransaction).toMatch(/^0x/);
    });
  });

  describe("Data field handling", () => {
    test("should sign transaction with empty data", async () => {
      const params: SignTransactionParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        chain: "sepolia",
        nonce: 0,
        gasPrice: "20",
        gasLimit: "21000",
        data: "0x",
      };

      const result = await signTransaction(params);
      expect(result.signedTransaction).toMatch(/^0x/);
    });

    test("should sign transaction with custom data", async () => {
      const params: SignTransactionParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        chain: "sepolia",
        nonce: 0,
        gasPrice: "20",
        gasLimit: "21000",
        data: "0xabcdef1234567890",
      };

      const result = await signTransaction(params);
      expect(result.signedTransaction).toMatch(/^0x/);
    });

    test("should create different signatures for different data", async () => {
      const baseParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        chain: "sepolia" as const,
        nonce: 0,
        gasPrice: "20",
        gasLimit: "21000",
      };

      const result1 = await signTransaction({ ...baseParams, data: "0x" });
      const result2 = await signTransaction({ ...baseParams, data: "0x1234" });

      expect(result1.signedTransaction).not.toBe(result2.signedTransaction);
    });
  });

  describe("Error handling", () => {
    test("should throw error when nonce and rpcUrl both missing", async () => {
      const params: SignTransactionParams = {
        to: TEST_ADDRESS,
        amount: "0.01",
        privateKey: TEST_PRIVATE_KEY,
        chain: "sepolia",
        gasPrice: "20",
        gasLimit: "21000",
      };

      await expect(signTransaction(params)).rejects.toThrow(
        "Nonce must be provided, or RPC endpoint must be specified"
      );
    });
  });
});
