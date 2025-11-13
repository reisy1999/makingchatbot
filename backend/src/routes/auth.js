const express = require('express');
const bcrypt = require('bcrypt');
const { getDatabase } = require('../db/database');

const router = express.Router();

/**
 * POST /api/auth/check-user
 * Check if user exists and needs passcode setup
 */
router.post('/check-user', (req, res) => {
  try {
    const { staffId } = req.body;

    if (!staffId) {
      return res.status(400).json({ error: 'staffIdが必要です' });
    }

    const db = getDatabase();
    const user = db.prepare('SELECT id, staff_id, name, department, passcode_hash, is_active FROM users WHERE staff_id = ?')
      .get(staffId);

    if (!user) {
      return res.status(404).json({ error: 'ユーザーが見つかりません' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'このアカウントは無効化されています' });
    }

    res.json({
      exists: true,
      needsPasscodeSetup: !user.passcode_hash,
      user: {
        id: user.id,
        staffId: user.staff_id,
        name: user.name,
        department: user.department
      }
    });
  } catch (error) {
    console.error('Check user error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * POST /api/auth/setup-passcode
 * Set up passcode for first-time login
 */
router.post('/setup-passcode', async (req, res) => {
  try {
    const { staffId, passcode } = req.body;

    if (!staffId || !passcode) {
      return res.status(400).json({ error: 'staffIdとパスコードが必要です' });
    }

    // Validate passcode format (4 digits)
    if (!/^\d{4}$/.test(passcode)) {
      return res.status(400).json({ error: 'パスコードは4桁の数字である必要があります' });
    }

    const db = getDatabase();
    const user = db.prepare('SELECT id, staff_id, passcode_hash, is_active FROM users WHERE staff_id = ?')
      .get(staffId);

    if (!user) {
      return res.status(404).json({ error: 'ユーザーが見つかりません' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'このアカウントは無効化されています' });
    }

    if (user.passcode_hash) {
      return res.status(400).json({ error: 'パスコードは既に設定されています' });
    }

    // Hash passcode
    const passcodeHash = await bcrypt.hash(passcode, 10);

    // Update user
    db.prepare('UPDATE users SET passcode_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(passcodeHash, user.id);

    res.json({ success: true, message: 'パスコードを設定しました' });
  } catch (error) {
    console.error('Setup passcode error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * POST /api/auth/login
 * Login with staffId and passcode
 */
router.post('/login', async (req, res) => {
  try {
    const { staffId, passcode } = req.body;

    if (!staffId || !passcode) {
      return res.status(400).json({ error: 'staffIdとパスコードが必要です' });
    }

    const db = getDatabase();
    const user = db.prepare('SELECT id, staff_id, name, department, passcode_hash, is_active FROM users WHERE staff_id = ?')
      .get(staffId);

    if (!user) {
      return res.status(401).json({ error: '認証に失敗しました' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'このアカウントは無効化されています' });
    }

    if (!user.passcode_hash) {
      return res.status(400).json({ error: 'パスコードが設定されていません' });
    }

    // Verify passcode
    const isValid = await bcrypt.compare(passcode, user.passcode_hash);

    if (!isValid) {
      return res.status(401).json({ error: '認証に失敗しました' });
    }

    // Set session
    req.session.userId = user.id;
    req.session.staffId = user.staff_id;
    req.session.name = user.name;
    req.session.department = user.department;

    res.json({
      success: true,
      user: {
        id: user.id,
        staffId: user.staff_id,
        name: user.name,
        department: user.department
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * POST /api/auth/logout
 * Logout current user
 */
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ error: 'ログアウトに失敗しました' });
    }
    res.json({ success: true, message: 'ログアウトしました' });
  });
});

/**
 * GET /api/auth/me
 * Get current user info
 */
router.get('/me', (req, res) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'ログインしていません' });
  }

  res.json({
    user: {
      id: req.session.userId,
      staffId: req.session.staffId,
      name: req.session.name,
      department: req.session.department
    }
  });
});

module.exports = router;
