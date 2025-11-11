# ethtxmake

Ethereumトランザクションの作成・署名・送信を行うCLIツール

## 概要

`ethtxmake`は、viemライブラリを使用してEthereumトランザクションを扱うためのコマンドラインツールです。オフライン署名とブロードキャストの分離、即座の送信など、柔軟なトランザクション処理が可能です。

## インストール

```bash
# 依存関係のインストール
bun install

# ビルド
bun run build

# 開発モード
bun run dev
```

## 環境変数

`.env`ファイルで以下の環境変数を設定できます（Bunが自動で読み込みます）：

```env
PRIVATE_KEY=0x...
RPC_URL=https://...
```

## コマンド

### 1. `send` - トランザクションの署名と送信

新しいトランザクションを作成し、署名して即座にブロードキャストします。

```bash
ethtxmake send -t <address> -a <amount> [options]
```

**必須オプション:**
- `-t, --to <address>` - 送信先アドレス
- `-a, --amount <ether>` - 送金額（ETH単位）

**オプション:**
- `-k, --private-key <key>` - プライベートキー（または環境変数`PRIVATE_KEY`）
- `-r, --rpc <url>` - RPCエンドポイント（または環境変数`RPC_URL`）
- `-c, --chain <name>` - チェーン名（`mainnet`, `sepolia`）デフォルト: `mainnet`
- `-g, --gas-price <gwei>` - ガス価格（Gwei単位）
- `-l, --gas-limit <limit>` - ガスリミット デフォルト: `21000`
- `-d, --data <hex>` - トランザクションデータ（hex形式）デフォルト: `0x`

**例:**
```bash
# Sepoliaに0.01 ETHを送信
ethtxmake send -t 0x1234567890123456789012345678901234567890 -a 0.01 -c sepolia

# カスタムガス設定
ethtxmake send -t 0x1234567890123456789012345678901234567890 -a 0.1 -g 30 -l 25000 -c mainnet
```

**動作:**
1. RPCから現在のnonceを自動取得
2. トランザクションに署名
3. 即座にブロードキャスト
4. トランザクションハッシュとExplorerリンクを表示

---

### 2. `sign` - トランザクションのオフライン署名

トランザクションに署名のみを行い、ブロードキャストは行いません。オフライン環境での署名に最適です。

```bash
ethtxmake sign -t <address> -a <amount> [options]
```

**必須オプション:**
- `-t, --to <address>` - 送信先アドレス
- `-a, --amount <ether>` - 送金額（ETH単位）
- **以下のいずれか:**
  - `-n, --nonce <number>` - トランザクションnonce（手動指定）
  - `-r, --rpc <url>` - RPCエンドポイント（nonce自動取得用）

**オプション:**
- `-k, --private-key <key>` - プライベートキー（または環境変数`PRIVATE_KEY`）
- `-c, --chain <name>` - チェーン名（`mainnet`, `sepolia`）デフォルト: `mainnet`
- `-g, --gas-price <gwei>` - ガス価格（Gwei単位）デフォルト: `20`
- `-l, --gas-limit <limit>` - ガスリミット デフォルト: `21000`
- `-d, --data <hex>` - トランザクションデータ（hex形式）デフォルト: `0x`

**例:**
```bash
# オフライン署名（nonceを手動指定）
ethtxmake sign -t 0x1234567890123456789012345678901234567890 -a 0.01 -n 7 -c sepolia

# RPC接続でnonce自動取得
ethtxmake sign -t 0x1234567890123456789012345678901234567890 -a 0.01 -r https://sepolia.infura.io/v3/YOUR_API_KEY -c sepolia
```

**出力例:**
```
Using provided nonce: 7
From: 0xAbCdEf1234567890AbCdEf1234567890AbCdEf12
To: 0x1234567890123456789012345678901234567890
Amount: 0.01 ETH
Nonce: 7

✓ Signed transaction:
0xf86f078504a817c8008259d8941234567890123456789012345678901234567890872386f26fc10000808401546d71a01234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdefa01234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

**重要:**
- nonceは署名の一部であり、署名後に変更できません
- nonceは「そのアドレスから送信されたトランザクション総数」と同義です
- `-n`と`-r`のどちらも指定しない場合はエラーになります

---

### 3. `broadcast` - 署名済みトランザクションのブロードキャスト

事前に署名されたトランザクションをネットワークにブロードキャストします。

```bash
ethtxmake broadcast -s <signed-tx> [options]
```

**必須オプション:**
- `-s, --signed <hex>` - 署名済みトランザクション（hex形式）
- `-r, --rpc <url>` - RPCエンドポイント（または環境変数`RPC_URL`）

**オプション:**
- `-c, --chain <name>` - チェーン名（`mainnet`, `sepolia`）デフォルト: `mainnet`

**例:**
```bash
# 署名済みトランザクションをブロードキャスト
ethtxmake broadcast -s 0xf86f078504a817c8008259d8941234567890123456789012345678901234567890872386f26fc10000808401546d71a01234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdefa01234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef -c sepolia
```

**出力例:**
```
Broadcasting transaction to sepolia...
Signed transaction: 0xf86f078504a817c800...

✓ Transaction broadcast successfully
Transaction hash: 0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
Explorer: https://sepolia.etherscan.io/tx/0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
```

---

## ワークフロー例

### パターン1: 即座に送信

```bash
# ワンステップで署名＋送信
ethtxmake send -t 0x1234567890123456789012345678901234567890 -a 0.01 -c sepolia
```

### パターン2: オフライン署名 → ブロードキャスト

```bash
# ステップ1: オフライン環境で署名
ethtxmake sign -t 0x1234567890123456789012345678901234567890 -a 0.01 -n 7 -c sepolia -l 23000
# 出力: 0xf86f078504a817c800...

# ステップ2: オンライン環境でブロードキャスト
ethtxmake broadcast -s 0xf86f078504a817c800... -c sepolia
```

### パターン3: RPC経由でnonce取得 → 署名 → ブロードキャスト

```bash
# ステップ1: RPC接続してnonceを自動取得し署名
ethtxmake sign -t 0x1234567890123456789012345678901234567890 -a 0.01 -r https://sepolia.infura.io/v3/YOUR_API_KEY -c sepolia

# ステップ2: ブロードキャスト
ethtxmake broadcast -s 0xf86f... -c sepolia
```

---

## 技術仕様

### 依存関係

- **Bun**: JavaScriptランタイム（TypeScriptネイティブサポート、高速）
- **viem**: Ethereumインタラクション用ライブラリ
- **commander**: CLIフレームワーク

### 対応チェーン

- `mainnet` - Ethereum Mainnet
- `sepolia` - Sepolia Testnet

### プロジェクト構成

```
src/
├── index.ts              # CLIエントリーポイント
└── lib/
    ├── types.ts          # 型定義
    ├── validation.ts     # バリデーション関数
    ├── transaction.ts    # トランザクション処理ロジック
    ├── rpc.ts            # RPC URL解決
    └── env.ts            # .env読み込み
tests/
├── validation.test.ts    # バリデーションテスト
├── transaction.test.ts   # トランザクション関数テスト
├── integration.test.ts   # 統合テスト
└── rpc.test.ts           # RPC統合テスト
```

### 型安全性

- TypeScript strict mode有効
- viemの型（`Hex`, `TransactionRequest`, `TransactionSerializable`）を使用
- コンパイル時の型チェック完備
- ビジネスロジックとCLIレイヤーの分離によるテスタビリティ向上

### トランザクション署名について

**署名に含まれるパラメータ:**
- `nonce` - トランザクション番号
- `to` - 送信先アドレス
- `value` - 送金額
- `data` - トランザクションデータ
- `gasPrice` - ガス価格
- `gas` - ガスリミット
- `chainId` - チェーンID

**重要な注意点:**
- 署名後にパラメータを変更すると署名が無効になります
- 同じパラメータで署名すると、毎回同じ署名文字列が生成されます
- nonceは連番である必要があります（飛ばすことはできません）

---

## トラブルシューティング

### Q: `sendRawTransaction`でエラーが出る

A: nonceが正しいか確認してください。以下のコマンドで現在のnonceを確認できます:
```bash
cast nonce <address> --rpc-url <rpc-url>
```

### Q: 署名したnonceと実際のトランザクションのnonceが違う

A: `send`コマンドで署名済みトランザクションを`-d`オプションに渡していませんか？
署名済みトランザクションのブロードキャストには必ず`broadcast`コマンドを使用してください。

### Q: 環境変数が読み込まれない

A: Bunは`.env`ファイルを自動で読み込みます。`dotenv`パッケージは不要です。
プロジェクトルートに`.env`ファイルがあることを確認してください。

---

## テスト

### テストの実行

```bash
# 全テストを実行
bun test

# 特定のテストファイルを実行
bun test tests/validation.test.ts
bun test tests/transaction.test.ts
```

### テストカバレッジ

- **バリデーション関数**: `validateHex()`, `validateChain()` の完全なテスト
- **トランザクション関数**: エラーハンドリング、パラメータ検証のテスト

### テスト構成

- Bunビルトインのテストランナーを使用
- ユニットテストでビジネスロジックを網羅

---

## ライセンス

ISC

## Author

silmin <silmin4@pm.me>
