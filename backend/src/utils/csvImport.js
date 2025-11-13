const fs = require('fs');
const { parse } = require('csv-parse/sync');
const { getDatabase } = require('../db/database');

/**
 * Import users from CSV file
 * CSV format: staffId,name,department
 */
async function importUsersFromCSV(filePath) {
  try {
    // Read CSV file
    const fileContent = fs.readFileSync(filePath, 'utf-8');

    // Parse CSV
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true // Handle BOM for UTF-8
    });

    if (records.length === 0) {
      throw new Error('CSVファイルにデータがありません');
    }

    const db = getDatabase();
    const insertStmt = db.prepare(`
      INSERT OR IGNORE INTO users (staff_id, name, department)
      VALUES (?, ?, ?)
    `);

    const updateStmt = db.prepare(`
      UPDATE users
      SET name = ?, department = ?, is_active = 1, updated_at = CURRENT_TIMESTAMP
      WHERE staff_id = ?
    `);

    let inserted = 0;
    let updated = 0;
    let errors = [];

    // Process each record
    for (let i = 0; i < records.length; i++) {
      const record = records[i];

      // Validate required fields
      if (!record.staffId || !record.name || !record.department) {
        errors.push({
          line: i + 2, // +2 for header and 0-index
          error: '必須フィールドが不足しています',
          data: record
        });
        continue;
      }

      try {
        // Try insert first
        const result = insertStmt.run(record.staffId, record.name, record.department);

        if (result.changes > 0) {
          inserted++;
        } else {
          // If insert failed (duplicate), try update
          const updateResult = updateStmt.run(record.name, record.department, record.staffId);
          if (updateResult.changes > 0) {
            updated++;
          }
        }
      } catch (error) {
        errors.push({
          line: i + 2,
          error: error.message,
          data: record
        });
      }
    }

    return {
      success: true,
      total: records.length,
      inserted,
      updated,
      errors
    };

  } catch (error) {
    console.error('CSV import error:', error);
    throw error;
  }
}

module.exports = {
  importUsersFromCSV
};
