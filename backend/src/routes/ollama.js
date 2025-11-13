const express = require('express');
const axios = require('axios');
const { getDatabase } = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

/**
 * POST /api/ollama/chat
 * Send message to Ollama with context
 */
router.post('/chat', async (req, res) => {
  try {
    const { message, contextId } = req.body;
    const userId = req.session.userId;

    if (!message) {
      return res.status(400).json({ error: 'メッセージが必要です' });
    }

    const db = getDatabase();
    let contextContent = '';
    let contextTitle = '';

    // Get context if provided
    if (contextId) {
      const context = db.prepare('SELECT * FROM contexts WHERE id = ?').get(contextId);

      if (!context) {
        return res.status(404).json({ error: 'コンテキストが見つかりません' });
      }

      // Check access permission
      const department = req.session.department;
      const hasAccess =
        context.visibility === 'public' ||
        (context.visibility === 'department' && context.target_departments.includes(department)) ||
        (context.visibility === 'private' && context.owner_id === userId);

      if (!hasAccess) {
        return res.status(403).json({ error: 'このコンテキストにアクセスする権限がありません' });
      }

      contextContent = context.content;
      contextTitle = context.title;
    }

    // Build prompt with context
    const systemPrompt = contextContent ?
      `以下の参考資料を考慮して回答してください:\n\n${contextContent}\n\n---\n\n` : '';

    const fullPrompt = systemPrompt + message;

    // Call Ollama API
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || 'llama2';

    const response = await axios.post(`${ollamaUrl}/api/generate`, {
      model: model,
      prompt: fullPrompt,
      stream: false
    }, {
      timeout: 300000 // 5 minutes timeout
    });

    const aiResponse = response.data.response;

    // Log experiment
    db.prepare(`
      INSERT INTO experiment_logs (user_id, context_id, context_title, context_content, user_input, ai_response)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, contextId || null, contextTitle || null, contextContent || null, message, aiResponse);

    res.json({
      success: true,
      response: aiResponse,
      contextUsed: !!contextId
    });

  } catch (error) {
    console.error('Ollama chat error:', error);

    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ error: 'Ollamaサーバーに接続できません' });
    }

    if (error.code === 'ETIMEDOUT') {
      return res.status(504).json({ error: 'Ollamaサーバーからの応答がタイムアウトしました' });
    }

    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * GET /api/ollama/experiments
 * Get experiment history for current user
 */
router.get('/experiments', (req, res) => {
  try {
    const userId = req.session.userId;
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const db = getDatabase();

    const experiments = db.prepare(`
      SELECT * FROM experiment_logs
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(userId, limit, offset);

    const total = db.prepare('SELECT COUNT(*) as count FROM experiment_logs WHERE user_id = ?')
      .get(userId).count;

    res.json({
      experiments,
      total,
      limit,
      offset
    });

  } catch (error) {
    console.error('Get experiments error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * GET /api/ollama/models
 * Get available Ollama models
 */
router.get('/models', async (req, res) => {
  try {
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';

    const response = await axios.get(`${ollamaUrl}/api/tags`, {
      timeout: 10000
    });

    res.json({
      models: response.data.models || [],
      currentModel: process.env.OLLAMA_MODEL || 'llama2'
    });

  } catch (error) {
    console.error('Get models error:', error);

    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ error: 'Ollamaサーバーに接続できません' });
    }

    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

module.exports = router;
