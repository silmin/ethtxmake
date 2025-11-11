import { describe, test, expect, mock, beforeEach } from "bun:test";
import {
  signTransaction,
  broadcastTransaction,
  sendTransaction,
} from "../src/lib/transaction";
import type {
  SignTransactionParams,
  BroadcastTransactionParams,
  SendTransactionParams,
} from "../src/lib/types";

// Test private key (dummy - do not use in production)
const TEST_PRIVATE_KEY =
  "0x1234567890123456789012345678901234567890123456789012345678901234";
const TEST_ADDRESS = "0x1234567890123456789012345678901234567890";

describe("signTransaction", () => {
  test("should sign transaction with provided nonce", async () => {
    const params: SignTransactionParams = {
      to: TEST_ADDRESS,
      amount: "0.01",
      privateKey: TEST_PRIVATE_KEY,
      chain: "mainnet",
      nonce: 5,
      gasPrice: "20",
      gasLimit: "21000",
      data: "0x",
    };

    const result = await signTransaction(params);

    expect(result.nonce).toBe(5);
    expect(result.to).toBe(TEST_ADDRESS);
    expect(result.amount).toBe("0.01");
    expect(result.signedTransaction).toMatch(/^0x/);
    expect(result.from).toMatch(/^0x/);
  });

  test("should throw error when neither nonce nor rpcUrl provided", async () => {
    const params: SignTransactionParams = {
      to: TEST_ADDRESS,
      amount: "0.01",
      privateKey: TEST_PRIVATE_KEY,
      chain: "mainnet",
    };

    await expect(signTransaction(params)).rejects.toThrow(
      "Nonce must be provided, or RPC endpoint must be specified"
    );
  });

  test("should throw error for invalid hex in 'to' address", async () => {
    const params: SignTransactionParams = {
      to: "invalid",
      amount: "0.01",
      privateKey: TEST_PRIVATE_KEY,
      chain: "mainnet",
      nonce: 0,
    };

    await expect(signTransaction(params)).rejects.toThrow(
      "Destination address must start with 0x"
    );
  });

  test("should throw error for invalid private key", async () => {
    const params: SignTransactionParams = {
      to: TEST_ADDRESS,
      amount: "0.01",
      privateKey: "invalid",
      chain: "mainnet",
      nonce: 0,
    };

    await expect(signTransaction(params)).rejects.toThrow(
      "Private key must start with 0x"
    );
  });

  test("should throw error for unsupported chain", async () => {
    const params: SignTransactionParams = {
      to: TEST_ADDRESS,
      amount: "0.01",
      privateKey: TEST_PRIVATE_KEY,
      chain: "unsupported" as any,
      nonce: 0,
    };

    await expect(signTransaction(params)).rejects.toThrow("Unsupported chain");
  });
});

describe("broadcastTransaction", () => {
  test("should throw error for invalid hex signed transaction", async () => {
    const params: BroadcastTransactionParams = {
      signedTransaction: "invalid",
      rpcUrl: "https://eth.llamarpc.com",
      chain: "mainnet",
    };

    await expect(broadcastTransaction(params)).rejects.toThrow(
      "Signed transaction must start with 0x"
    );
  });

  test("should throw error for unsupported chain", async () => {
    const params: BroadcastTransactionParams = {
      signedTransaction: "0xf86c",
      rpcUrl: "https://eth.llamarpc.com",
      chain: "unsupported" as any,
    };

    await expect(broadcastTransaction(params)).rejects.toThrow(
      "Unsupported chain"
    );
  });
});

describe("sendTransaction", () => {
  test("should throw error for invalid hex in 'to' address", async () => {
    const params: SendTransactionParams = {
      to: "invalid",
      amount: "0.01",
      privateKey: TEST_PRIVATE_KEY,
      rpcUrl: "https://eth.llamarpc.com",
      chain: "mainnet",
    };

    await expect(sendTransaction(params)).rejects.toThrow(
      "Destination address must start with 0x"
    );
  });

  test("should throw error for invalid private key", async () => {
    const params: SendTransactionParams = {
      to: TEST_ADDRESS,
      amount: "0.01",
      privateKey: "invalid",
      rpcUrl: "https://eth.llamarpc.com",
      chain: "mainnet",
    };

    await expect(sendTransaction(params)).rejects.toThrow(
      "Private key must start with 0x"
    );
  });

  test("should throw error for unsupported chain", async () => {
    const params: SendTransactionParams = {
      to: TEST_ADDRESS,
      amount: "0.01",
      privateKey: TEST_PRIVATE_KEY,
      rpcUrl: "https://eth.llamarpc.com",
      chain: "unsupported" as any,
    };

    await expect(sendTransaction(params)).rejects.toThrow("Unsupported chain");
  });
});
