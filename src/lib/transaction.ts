import {
  createWalletClient,
  createPublicClient,
  http,
  parseEther,
  parseGwei,
  type TransactionRequest,
  type TransactionSerializable,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { validateHex, validateChain } from "./validation.js";
import type {
  SignTransactionParams,
  BroadcastTransactionParams,
  SendTransactionParams,
  TransactionResult,
  SignedTransactionResult,
} from "./types.js";

/**
 * Sign a transaction without broadcasting
 */
export async function signTransaction(
  params: SignTransactionParams
): Promise<SignedTransactionResult> {
  const {
    to,
    amount,
    privateKey,
    chain: chainName,
    nonce: providedNonce,
    rpcUrl,
    gasPrice,
    gasLimit,
    data = "0x",
  } = params;

  const chain = validateChain(chainName);
  const validatedPrivateKey = validateHex(privateKey, "Private key");
  const account = privateKeyToAccount(validatedPrivateKey);

  // Determine nonce: either from parameter or fetch from RPC
  let nonce: number;

  if (providedNonce !== undefined) {
    nonce = providedNonce;
  } else if (rpcUrl) {
    const publicClient = createPublicClient({
      chain,
      transport: http(rpcUrl),
    });
    nonce = await publicClient.getTransactionCount({
      address: account.address,
    });
  } else {
    throw new Error(
      "Nonce must be provided, or RPC endpoint must be specified to fetch nonce automatically"
    );
  }

  const validatedTo = validateHex(to, "Destination address");
  const validatedData = validateHex(data, "Transaction data");

  const txParams: TransactionSerializable = {
    to: validatedTo,
    value: parseEther(amount),
    data: validatedData,
    chainId: chain.id,
    nonce,
    gasPrice: gasPrice ? parseGwei(gasPrice) : parseGwei("20"),
    gas: gasLimit ? BigInt(gasLimit) : undefined,
  };

  const signature = await account.signTransaction(txParams);

  return {
    signedTransaction: signature,
    from: account.address,
    to: validatedTo,
    amount,
    nonce,
  };
}

/**
 * Broadcast a signed transaction
 */
export async function broadcastTransaction(
  params: BroadcastTransactionParams
): Promise<TransactionResult> {
  const { signedTransaction, rpcUrl, chain: chainName } = params;

  const chain = validateChain(chainName);
  const validatedSigned = validateHex(signedTransaction, "Signed transaction");

  const client = createPublicClient({
    chain,
    transport: http(rpcUrl),
  });

  const hash = await client.sendRawTransaction({
    serializedTransaction: validatedSigned,
  });

  const explorerUrl = `${chain.blockExplorers?.default.url}/tx/${hash}`;

  return {
    hash,
    explorerUrl,
  };
}

/**
 * Sign and send a transaction in one step
 */
export async function sendTransaction(
  params: SendTransactionParams
): Promise<TransactionResult> {
  const {
    to,
    amount,
    privateKey,
    rpcUrl,
    chain: chainName,
    gasPrice,
    gasLimit,
    data = "0x",
  } = params;

  const chain = validateChain(chainName);
  const validatedPrivateKey = validateHex(privateKey, "Private key");
  const account = privateKeyToAccount(validatedPrivateKey);

  const client = createWalletClient({
    account,
    chain,
    transport: http(rpcUrl),
  });

  const validatedTo = validateHex(to, "Destination address");
  const validatedData = validateHex(data, "Transaction data");

  const txParams: TransactionRequest = {
    to: validatedTo,
    value: parseEther(amount),
    data: validatedData,
    ...(gasPrice && { gasPrice: parseGwei(gasPrice) }),
    ...(gasLimit && { gas: BigInt(gasLimit) }),
  };

  const hash = await client.sendTransaction(txParams);

  const explorerUrl = `${chain.blockExplorers?.default.url}/tx/${hash}`;

  return {
    hash,
    explorerUrl,
  };
}
