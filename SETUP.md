# セットアップガイド

## 前提条件

1. **Docker & Docker Compose** がインストールされていること
2. **Ollama が localhost:11434 で稼働していること**（重要！）
3. **RTX4060 搭載PC** でOllamaを実行することを推奨

> **注意**: このプロジェクトは **Ollama が既に稼働している前提** で設計されています。
> Ollamaのセットアップ方法は「1. Ollamaのセットアップ」を参照してください。
> 詳細な設定は [docs/design/20251114_Ollama設定ガイド.md](docs/design/20251114_Ollama設定ガイド.md) を確認してください。

## 初回セットアップ手順

### 1. Ollamaのセットアップ

```bash
# Ollamaのインストール（まだの場合）
curl https://ollama.ai/install.sh | sh

# モデルのダウンロード（例: llama2）
ollama pull llama2

# Ollamaサーバー起動確認
ollama list
```

### 2. 環境変数の設定

```bash
# backend/.envファイルを作成
cp backend/.env.example backend/.env

# backend/.envを編集
nano backend/.env
```

**設定項目:**
```env
# セッションシークレット（本番環境では必ず変更！）
SESSION_SECRET=本番環境用の長いランダム文字列に変更

# OllamaのURL（Dockerから見た場合のアドレス）
OLLAMA_URL=http://host.docker.internal:11434

# 使用するモデル
OLLAMA_MODEL=llama2
```

### 3. フロントエンドのビルド

```bash
cd frontend
npm install
npm run build
cd ..
```

### 4. Dockerコンテナの起動

```bash
cd docker
docker-compose up -d
```

### 5. データベースの初期化

```bash
# バックエンドコンテナに入る
docker-compose exec backend sh

# データベース初期化スクリプト実行
npm run init-db

# コンテナから出る
exit
```

### 6. 職員データのインポート

#### 方法1: CSVファイルで一括登録

1. サンプルCSVファイルを作成:
```csv
staffId,name,department
1001,山田太郎,総務部
1002,佐藤花子,人事部
1003,鈴木一郎,技術部
1004,田中美咲,営業部
1005,高橋健太,総務部
```

2. ブラウザでアクセス: `http://localhost`
3. 最初のユーザー（例: 1001）でログインを試みる
4. パスコード設定画面が表示されたら、4桁のパスコードを設定
5. ログイン後、管理機能からCSVファイルをアップロード

#### 方法2: 直接データベースに追加

```bash
docker-compose exec backend sh

# SQLiteコマンドラインで直接追加
sqlite3 /app/data/chatbot-builder.db

INSERT INTO users (staff_id, name, department) VALUES
  ('1001', '山田太郎', '総務部'),
  ('1002', '佐藤花子', '人事部');

.exit
exit
```

## 動作確認

1. ブラウザで `http://localhost` にアクセス
2. 職員IDを入力してログイン
3. 初回ログイン時は4桁のパスコードを設定
4. ダッシュボードが表示されれば成功

## トラブルシューティング

### Ollamaに接続できない

```bash
# Ollamaが起動しているか確認
curl http://localhost:11434/api/tags

# Dockerからアクセスできるか確認
docker-compose exec backend sh
curl http://host.docker.internal:11434/api/tags
```

### フロントエンドが表示されない

```bash
# フロントエンドのビルドを確認
cd frontend
npm run build

# distディレクトリが作成されているか確認
ls -la dist/
```

### データベースエラー

```bash
# データベースファイルの確認
docker-compose exec backend ls -la /app/data/

# データベースの再初期化
docker-compose exec backend npm run init-db
```

## 開発環境での起動

### バックエンド

```bash
cd backend
npm install
npm run dev  # http://localhost:3000
```

### フロントエンド

```bash
cd frontend
npm install
npm run dev  # http://localhost:8080
```

## Chrome 88対応について

このプロジェクトはChrome 88で動作するように設計されています:

- Babelで ES5 にトランスパイル
- core-js polyfill使用
- React 17使用（Concurrent Mode等は不使用）

## セキュリティ注意事項

1. **SESSION_SECRET** を本番環境では必ず変更してください
2. **パスコード** は4桁の数字ですが、閉域ネットワーク内での使用を前提としています
3. **HTTPS** の使用を検討してください（本番環境）
4. **定期的なバックアップ** を実施してください（SQLiteファイル）

## バックアップ

```bash
# データベースのバックアップ
docker cp chatbot-builder-backend:/app/data/chatbot-builder.db ./backup-$(date +%Y%m%d).db

# 定期バックアップの設定（cron例）
0 2 * * * docker cp chatbot-builder-backend:/app/data/chatbot-builder.db /backup/chatbot-$(date +\%Y\%m\%d).db
```
