const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getDatabase } = require('../db/database');
const { requireAuth } = require('../middleware/auth');
const { importUsersFromCSV } = require('../utils/csvImport');

const router = express.Router();

// Setup multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.csv') {
      return cb(new Error('CSVファイルのみアップロード可能です'));
    }
    cb(null, true);
  }
});

/**
 * POST /api/users/import
 * Import users from CSV file
 * Requires authentication (admin or authorized user)
 */
router.post('/import', requireAuth, upload.single('csvFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'CSVファイルが必要です' });
    }

    const filePath = req.file.path;

    try {
      const result = await importUsersFromCSV(filePath);

      // Clean up uploaded file
      fs.unlinkSync(filePath);

      res.json({
        success: true,
        message: 'ユーザーのインポートが完了しました',
        ...result
      });

    } catch (importError) {
      // Clean up uploaded file on error
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      throw importError;
    }

  } catch (error) {
    console.error('Import users error:', error);

    if (error.message.includes('CSV')) {
      return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * GET /api/users
 * Get all users (for admin purposes)
 */
router.get('/', requireAuth, (req, res) => {
  try {
    const db = getDatabase();

    const users = db.prepare(`
      SELECT id, staff_id, name, department, is_active, created_at
      FROM users
      ORDER BY name
    `).all();

    res.json({ users });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

/**
 * GET /api/users/departments
 * Get all departments
 */
router.get('/departments', requireAuth, (req, res) => {
  try {
    const db = getDatabase();

    const departments = db.prepare(`
      SELECT DISTINCT department
      FROM users
      WHERE is_active = 1
      ORDER BY department
    `).all();

    res.json({
      departments: departments.map(d => d.department)
    });

  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
});

module.exports = router;
