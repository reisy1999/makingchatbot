# チャットボット構築プラットフォーム

非IT職員が自由にチャットボットを構築・実験できるプラットフォームです。

## 📁 ドキュメント

- **[システム設計書](docs/design/20251114_システム設計書.md)** - システム全体のアーキテクチャ
- **[API設計書](docs/design/20251114_API設計書.md)** - 全APIエンドポイントの仕様
- **[データベース設計書](docs/design/20251114_データベース設計書.md)** - テーブル定義・ER図
- **[Ollama設定ガイド](docs/design/20251114_Ollama設定ガイド.md)** - Ollamaのセットアップ・運用
- **[セットアップガイド](SETUP.md)** - 初回環境構築手順

## 概要

- **目的**: 職員がチャットボットの動作を実験し、コンテキスト（参考資料）を調整できる環境を提供
- **対象**: 従業員600人、利用想定50人、同時利用6人程度
- **環境**: 閉域ネットワーク、Chrome 88対応、RTX4060搭載PC 1台

## 重要: Ollamaについて

**開発環境（現在）:**
- Ollamaが **localhost:11434 で稼働している前提**
- モデルは手動でダウンロード必要: `ollama pull llama2`
- 詳細は [Ollama設定ガイド](docs/design/20251114_Ollama設定ガイド.md) を参照

**本番環境（将来）:**
- Ollama を Docker コンテナ化予定（現在は非スコープ）

## 技術スタック

- **フロントエンド**: React 17 (Chrome 88対応)
- **バックエンド**: Node.js + Express
- **データベース**: SQLite3
- **LLM**: Ollama (ローカル実行)
- **インフラ**: Docker + nginx

## 主要機能

1. **認証システム**
   - CSVファイルから職員情報一括登録
   - 4桁パスコードによるログイン

2. **コンテキスト管理**
   - 参考資料・ドキュメントの登録
   - 下書き保存機能
   - メモ欄（コンテキストに影響しない記録用）

3. **公開設定**
   - 全員に公開
   - 部署単位で公開
   - 非公開（作成者のみ）

4. **実験パネル**
   - 編集中のコンテキストでAIの応答をテスト
   - 実験履歴の記録

5. **コンテキスト検索**
   - 公開されたコンテキストを検索・閲覧

## セットアップ

### 前提条件

- Docker & Docker Compose
- Node.js 18以上（開発時のみ）
- Ollama（ローカルまたは別サーバーで稼働）

### インストール

```bash
# リポジトリをクローン
git clone <repository-url>
cd makingchatbot

# 環境変数設定
cp backend/.env.example backend/.env
# backend/.env を編集（OLLAMA_URLなど）

# Dockerで起動
cd docker
docker-compose up -d

# データベース初期化
docker-compose exec backend npm run init-db
```

### 職員データのインポート

CSVファイル形式（UTF-8）:
```csv
staffId,name,department
1001,山田太郎,総務部
1002,佐藤花子,人事部
```

インポート方法:
- ログイン後、管理画面からCSVファイルをアップロード
- または `backend/src/scripts/import-users.js` を実行

## 開発

### バックエンド

```bash
cd backend
npm install
npm run dev  # 開発サーバー起動（http://localhost:3000）
```

### フロントエンド

```bash
cd frontend
npm install
npm run dev  # 開発サーバー起動（http://localhost:8080）
```

## ディレクトリ構造

```
makingchatbot/
├── backend/           # Node.js/Express バックエンド
│   ├── src/
│   │   ├── server.js
│   │   ├── db/       # データベース関連
│   │   ├── routes/   # APIルート
│   │   ├── middleware/
│   │   └── utils/
│   └── package.json
├── frontend/          # React フロントエンド
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   └── package.json
├── docker/            # Docker設定
│   ├── docker-compose.yml
│   └── nginx/
└── README.md
```

## ライセンス

社内利用限定
