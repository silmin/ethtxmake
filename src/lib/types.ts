import type { Hex } from "viem";
import { mainnet, sepolia } from "viem/chains";

export const chains = {
  mainnet,
  sepolia,
} as const;

export type ChainName = keyof typeof chains;

export interface SignTransactionParams {
  to: string;
  amount: string;
  privateKey: string;
  chain: ChainName;
  nonce?: number;
  rpcUrl?: string;
  gasPrice?: string;
  gasLimit?: string;
  data?: string;
}

export interface BroadcastTransactionParams {
  signedTransaction: string;
  rpcUrl: string;
  chain: ChainName;
}

export interface SendTransactionParams {
  to: string;
  amount: string;
  privateKey: string;
  rpcUrl: string;
  chain: ChainName;
  gasPrice?: string;
  gasLimit?: string;
  data?: string;
}

export interface TransactionResult {
  hash: Hex;
  explorerUrl: string;
}

export interface SignedTransactionResult {
  signedTransaction: Hex;
  from: string;
  to: string;
  amount: string;
  nonce: number;
}
