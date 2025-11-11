#!/usr/bin/env node
import { program } from "commander";
import {
  signTransaction,
  broadcastTransaction,
  sendTransaction,
} from "./lib/transaction";
import { getRpcUrl } from "./lib/rpc";
import { loadEnv } from "./lib/env";
import type { ChainName } from "./lib/types";

// Load .env file
loadEnv();

program
  .name("ethtxmake")
  .description("CLI tool for creating and sending signed Ethereum transactions")
  .version("1.0.0");

program
  .command("send")
  .description("Sign and broadcast a transaction")
  .requiredOption("-t, --to <address>", "Destination address")
  .requiredOption("-a, --amount <ether>", "Amount to send in ETH")
  .option("-k, --private-key <key>", "Private key (or use PRIVATE_KEY env var)")
  .option("-r, --rpc <url>", "RPC endpoint URL (or use RPC_URL env var)")
  .option("-c, --chain <name>", "Chain name (mainnet, sepolia)", "mainnet")
  .option("-g, --gas-price <gwei>", "Gas price in Gwei")
  .option("-l, --gas-limit <limit>", "Gas limit", "21000")
  .option("-d, --data <hex>", "Transaction data in hex", "0x")
  .action(async (options) => {
    try {
      const privateKey = options.privateKey || process.env.PRIVATE_KEY;
      if (!privateKey) {
        throw new Error(
          "Private key not specified (use -k or PRIVATE_KEY env var)"
        );
      }

      const rpcUrl = options.rpc || process.env.RPC_URL;
      if (!rpcUrl) {
        throw new Error(
          "RPC endpoint not specified (use -r or RPC_URL env var)"
        );
      }

      const chainName = options.chain as ChainName;

      console.log(`Sending transaction on ${options.chain}...`);
      console.log(`To: ${options.to}`);
      console.log(`Amount: ${options.amount} ETH`);

      const result = await sendTransaction({
        to: options.to,
        amount: options.amount,
        privateKey,
        rpcUrl,
        chain: chainName,
        gasPrice: options.gasPrice,
        gasLimit: options.gasLimit,
        data: options.data,
      });

      console.log(`\n✓ Transaction sent successfully`);
      console.log(`Transaction hash: ${result.hash}`);
      console.log(`Explorer: ${result.explorerUrl}`);
    } catch (error) {
      console.error("Error:", error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command("sign")
  .description("Sign a transaction (without broadcasting)")
  .requiredOption("-t, --to <address>", "Destination address")
  .requiredOption("-a, --amount <ether>", "Amount to send in ETH")
  .option("-k, --private-key <key>", "Private key (or use PRIVATE_KEY env var)")
  .option("-c, --chain <name>", "Chain name (mainnet, sepolia)", "mainnet")
  .option(
    "-n, --nonce <number>",
    "Transaction nonce (required if --rpc not provided)"
  )
  .option(
    "-r, --rpc <url>",
    "RPC endpoint URL to fetch nonce automatically (or use RPC_URL env var)"
  )
  .option("-g, --gas-price <gwei>", "Gas price in Gwei")
  .option("-l, --gas-limit <limit>", "Gas limit", "21000")
  .option("-d, --data <hex>", "Transaction data in hex", "0x")
  .action(async (options) => {
    try {
      const privateKey = options.privateKey || process.env.PRIVATE_KEY;
      if (!privateKey) {
        throw new Error(
          "Private key not specified (use -k or PRIVATE_KEY env var)"
        );
      }

      const chainName = options.chain as ChainName;
      const rpcUrl = getRpcUrl(chainName, options.rpc);

      const result = await signTransaction({
        to: options.to,
        amount: options.amount,
        privateKey,
        chain: chainName,
        nonce:
          options.nonce !== undefined ? parseInt(options.nonce) : undefined,
        rpcUrl,
        gasPrice: options.gasPrice,
        gasLimit: options.gasLimit,
        data: options.data,
      });

      console.log(`From: ${result.from}`);
      console.log(`To: ${result.to}`);
      console.log(`Amount: ${result.amount} ETH`);
      console.log(`Nonce: ${result.nonce}`);
      console.log(`\n✓ Signed transaction:`);
      console.log(result.signedTransaction);
    } catch (error) {
      console.error("Error:", error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command("broadcast")
  .description("Broadcast a signed transaction")
  .requiredOption("-s, --signed <hex>", "Signed transaction in hex")
  .option("-r, --rpc <url>", "RPC endpoint URL (or use RPC_URL env var)")
  .option("-c, --chain <name>", "Chain name (mainnet, sepolia)", "mainnet")
  .action(async (options) => {
    try {
      const chainName = options.chain as ChainName;
      const rpcUrl = getRpcUrl(chainName, options.rpc);
      if (!rpcUrl) {
        throw new Error(
          `RPC endpoint not specified (use -r option or set RPC_URL_${chainName.toUpperCase()} env var)`
        );
      }

      console.log(`Broadcasting transaction to ${options.chain}...`);
      console.log(`Signed transaction: ${options.signed.slice(0, 20)}...`);

      const result = await broadcastTransaction({
        signedTransaction: options.signed,
        rpcUrl,
        chain: chainName,
      });

      console.log(`\n✓ Transaction broadcast successfully`);
      console.log(`Transaction hash: ${result.hash}`);
      console.log(`Explorer: ${result.explorerUrl}`);
    } catch (error) {
      console.error("Error:", error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program.parse();
