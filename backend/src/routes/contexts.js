const express = require('express');
const { getDatabase } = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

/**
 * GET /api/contexts
 * Get contexts accessible by current user
 */
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    const userId = req.session.userId;
    const department = req.session.department;

    // Get contexts visible to user:
    // 1. Public contexts
    // 2. Department contexts (where user's department matches)
    // 3. Private contexts owned by user
    const contexts = db.prepare(`
      SELECT
        c.*,
        u.name as owner_name,
        u.department as owner_department
      FROM contexts c
      JOIN users u ON c.owner_id = u.id
      WHERE
        c.visibility = 'public'
        OR (c.visibility = 'department' AND c.target_departments LIKE ?)
        OR (c.visibility = 'private' AND c.owner_id = ?)
      ORDER BY c.updated_at DESC
    `).all(`%${department}%`, userId);

    res.json({ contexts });
  } catch (error) {
    console.error('Get contexts error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * GET /api/contexts/:id
 * Get specific context by ID
 */
router.get('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const contextId = req.params.id;
    const userId = req.session.userId;
    const department = req.session.department;

    const context = db.prepare(`
      SELECT
        c.*,
        u.name as owner_name,
        u.department as owner_department
      FROM contexts c
      JOIN users u ON c.owner_id = u.id
      WHERE c.id = ?
    `).get(contextId);

    if (!context) {
      return res.status(404).json({ error: 'コンテキストが見つかりません' });
    }

    // Check access permission
    const hasAccess =
      context.visibility === 'public' ||
      (context.visibility === 'department' && context.target_departments.includes(department)) ||
      (context.visibility === 'private' && context.owner_id === userId);

    if (!hasAccess) {
      return res.status(403).json({ error: 'このコンテキストにアクセスする権限がありません' });
    }

    res.json({ context });
  } catch (error) {
    console.error('Get context error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * POST /api/contexts
 * Create new context
 */
router.post('/', (req, res) => {
  try {
    const { title, content, memo, visibility, targetDepartments } = req.body;
    const userId = req.session.userId;

    if (!title || !content) {
      return res.status(400).json({ error: 'タイトルとコンテンツは必須です' });
    }

    if (!['public', 'department', 'private'].includes(visibility)) {
      return res.status(400).json({ error: '無効な公開設定です' });
    }

    const db = getDatabase();

    // If department visibility, ensure target departments are set
    const departments = visibility === 'department' ?
      (targetDepartments || req.session.department) : null;

    const result = db.prepare(`
      INSERT INTO contexts (owner_id, title, content, memo, visibility, target_departments)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, title, content, memo || null, visibility, departments);

    const newContext = db.prepare('SELECT * FROM contexts WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      context: newContext
    });
  } catch (error) {
    console.error('Create context error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * PUT /api/contexts/:id
 * Update context
 */
router.put('/:id', (req, res) => {
  try {
    const contextId = req.params.id;
    const userId = req.session.userId;
    const { title, content, memo, visibility, targetDepartments } = req.body;

    const db = getDatabase();

    // Check ownership
    const context = db.prepare('SELECT * FROM contexts WHERE id = ?').get(contextId);

    if (!context) {
      return res.status(404).json({ error: 'コンテキストが見つかりません' });
    }

    if (context.owner_id !== userId) {
      return res.status(403).json({ error: '編集する権限がありません' });
    }

    if (!['public', 'department', 'private'].includes(visibility)) {
      return res.status(400).json({ error: '無効な公開設定です' });
    }

    const departments = visibility === 'department' ?
      (targetDepartments || req.session.department) : null;

    db.prepare(`
      UPDATE contexts
      SET title = ?, content = ?, memo = ?, visibility = ?, target_departments = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(title, content, memo || null, visibility, departments, contextId);

    const updated = db.prepare('SELECT * FROM contexts WHERE id = ?').get(contextId);

    res.json({ success: true, context: updated });
  } catch (error) {
    console.error('Update context error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * DELETE /api/contexts/:id
 * Delete context
 */
router.delete('/:id', (req, res) => {
  try {
    const contextId = req.params.id;
    const userId = req.session.userId;

    const db = getDatabase();

    // Check ownership
    const context = db.prepare('SELECT * FROM contexts WHERE id = ?').get(contextId);

    if (!context) {
      return res.status(404).json({ error: 'コンテキストが見つかりません' });
    }

    if (context.owner_id !== userId) {
      return res.status(403).json({ error: '削除する権限がありません' });
    }

    db.prepare('DELETE FROM contexts WHERE id = ?').run(contextId);

    res.json({ success: true, message: 'コンテキストを削除しました' });
  } catch (error) {
    console.error('Delete context error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * POST /api/contexts/:id/draft
 * Save draft for context
 */
router.post('/:id/draft', (req, res) => {
  try {
    const contextId = req.params.id;
    const userId = req.session.userId;
    const { title, content, memo } = req.body;

    const db = getDatabase();

    // Check if context exists and user owns it
    const context = db.prepare('SELECT * FROM contexts WHERE id = ?').get(contextId);

    if (!context) {
      return res.status(404).json({ error: 'コンテキストが見つかりません' });
    }

    if (context.owner_id !== userId) {
      return res.status(403).json({ error: '下書き保存する権限がありません' });
    }

    // Check if draft already exists
    const existingDraft = db.prepare('SELECT * FROM context_drafts WHERE context_id = ?').get(contextId);

    if (existingDraft) {
      // Update existing draft
      db.prepare(`
        UPDATE context_drafts
        SET title = ?, content = ?, memo = ?, updated_at = CURRENT_TIMESTAMP
        WHERE context_id = ?
      `).run(title, content, memo || null, contextId);
    } else {
      // Create new draft
      db.prepare(`
        INSERT INTO context_drafts (context_id, owner_id, title, content, memo)
        VALUES (?, ?, ?, ?, ?)
      `).run(contextId, userId, title, content, memo || null);
    }

    const draft = db.prepare('SELECT * FROM context_drafts WHERE context_id = ?').get(contextId);

    res.json({ success: true, draft });
  } catch (error) {
    console.error('Save draft error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * GET /api/contexts/:id/draft
 * Get draft for context
 */
router.get('/:id/draft', (req, res) => {
  try {
    const contextId = req.params.id;
    const userId = req.session.userId;

    const db = getDatabase();

    const draft = db.prepare(`
      SELECT * FROM context_drafts
      WHERE context_id = ? AND owner_id = ?
    `).get(contextId, userId);

    if (!draft) {
      return res.status(404).json({ error: '下書きが見つかりません' });
    }

    res.json({ draft });
  } catch (error) {
    console.error('Get draft error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

module.exports = router;
