/**
 * Database schema definitions for SQLite
 */

const SCHEMA = {
  // ユーザー情報テーブル
  users: `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      staff_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      passcode_hash TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,

  // コンテキスト情報テーブル
  contexts: `
    CREATE TABLE IF NOT EXISTS contexts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      memo TEXT,
      visibility TEXT NOT NULL CHECK(visibility IN ('public', 'department', 'private')),
      target_departments TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `,

  // コンテキスト下書きテーブル
  context_drafts: `
    CREATE TABLE IF NOT EXISTS context_drafts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      context_id INTEGER NOT NULL,
      owner_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      memo TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (context_id) REFERENCES contexts (id) ON DELETE CASCADE,
      FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `,

  // 実験ログテーブル
  experiment_logs: `
    CREATE TABLE IF NOT EXISTS experiment_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      context_id INTEGER,
      context_title TEXT,
      context_content TEXT,
      user_input TEXT NOT NULL,
      ai_response TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (context_id) REFERENCES contexts (id) ON DELETE SET NULL
    )
  `,

  // セッション情報テーブル（express-sessionで自動管理）
  sessions: `
    CREATE TABLE IF NOT EXISTS sessions (
      session_id TEXT PRIMARY KEY,
      expires INTEGER NOT NULL,
      data TEXT NOT NULL
    )
  `
};

// インデックス定義
const INDEXES = {
  users_staff_id: `
    CREATE INDEX IF NOT EXISTS idx_users_staff_id
    ON users(staff_id)
  `,
  contexts_owner: `
    CREATE INDEX IF NOT EXISTS idx_contexts_owner
    ON contexts(owner_id)
  `,
  contexts_visibility: `
    CREATE INDEX IF NOT EXISTS idx_contexts_visibility
    ON contexts(visibility)
  `,
  experiment_logs_user: `
    CREATE INDEX IF NOT EXISTS idx_experiment_logs_user
    ON experiment_logs(user_id)
  `,
  experiment_logs_context: `
    CREATE INDEX IF NOT EXISTS idx_experiment_logs_context
    ON experiment_logs(context_id)
  `
};

module.exports = { SCHEMA, INDEXES };
