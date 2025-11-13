/**
 * Database initialization script
 * Run: node src/db/init.js
 */

require('dotenv').config();
const path = require('path');
const { initDatabase, closeDatabase } = require('./database');
const { SCHEMA, INDEXES } = require('./schema');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../../data/chatbot-builder.db');

console.log('=== Database Initialization ===\n');
console.log(`Database path: ${dbPath}\n`);

try {
  // Initialize database
  const db = initDatabase(dbPath);

  console.log('Creating tables...');

  // Create tables
  Object.entries(SCHEMA).forEach(([name, sql]) => {
    console.log(`  - Creating table: ${name}`);
    db.exec(sql);
  });

  console.log('\nCreating indexes...');

  // Create indexes
  Object.entries(INDEXES).forEach(([name, sql]) => {
    console.log(`  - Creating index: ${name}`);
    db.exec(sql);
  });

  console.log('\n=== Database initialization completed successfully ===\n');

  // Display table info
  const tables = db.prepare(`
    SELECT name FROM sqlite_master
    WHERE type='table' AND name NOT LIKE 'sqlite_%'
    ORDER BY name
  `).all();

  console.log('Created tables:');
  tables.forEach(table => {
    const count = db.prepare(`SELECT COUNT(*) as count FROM ${table.name}`).get();
    console.log(`  - ${table.name}: ${count.count} rows`);
  });

} catch (error) {
  console.error('Database initialization failed:', error);
  process.exit(1);
} finally {
  closeDatabase();
}
