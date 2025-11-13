require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const { initDatabase } = require('./db/database');
const { SCHEMA, INDEXES } = require('./db/schema');

// Import routes
const authRoutes = require('./routes/auth');
const contextsRoutes = require('./routes/contexts');
const ollamaRoutes = require('./routes/ollama');
const usersRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Initialize database
const dbPath = process.env.DB_PATH || path.join(__dirname, '../data/chatbot-builder.db');
const db = initDatabase(dbPath);

// Create tables if they don't exist
Object.values(SCHEMA).forEach(sql => db.exec(sql));
Object.values(INDEXES).forEach(sql => db.exec(sql));

// SQLite session store
const SqliteStore = require('better-sqlite3-session-store')(session);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  store: new SqliteStore({
    client: db,
    expired: {
      clear: true,
      intervalMs: 900000 // Clear expired sessions every 15 minutes
    }
  }),
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/contexts', contextsRoutes);
app.use('/api/ollama', ollamaRoutes);
app.use('/api/users', usersRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    database: 'connected',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);

  if (err.message && err.message.includes('CSV')) {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({
    error: 'サーバーエラーが発生しました',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'エンドポイントが見つかりません' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n=== チャットボット構築プラットフォーム ===`);
  console.log(`Server running on port ${PORT}`);
  console.log(`Database: ${dbPath}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Ollama URL: ${process.env.OLLAMA_URL || 'http://localhost:11434'}`);
  console.log(`=========================================\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing database connection...');
  db.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, closing database connection...');
  db.close();
  process.exit(0);
});
