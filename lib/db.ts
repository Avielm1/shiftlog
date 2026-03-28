import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'data', 'shiftlog.db');
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

declare global {
  var __db: Database.Database | undefined;
}

function initDb(): Database.Database {
  const database = new Database(DB_PATH);
  database.pragma('journal_mode = WAL');

  // Core tables
  database.exec(`
    CREATE TABLE IF NOT EXISTS businesses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      type TEXT DEFAULT 'Other'
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER,
      name TEXT NOT NULL,
      pin TEXT NOT NULL,
      role TEXT DEFAULT 'worker',
      department TEXT DEFAULT 'All'
    );

    CREATE TABLE IF NOT EXISTS shifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER,
      user_id INTEGER,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      ended_at DATETIME,
      summary TEXT,
      department TEXT DEFAULT 'All'
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shift_id INTEGER,
      content TEXT NOT NULL,
      type TEXT DEFAULT 'text',
      is_done INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      photo_data TEXT
    );

    CREATE TABLE IF NOT EXISTS checklist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER NOT NULL,
      department TEXT DEFAULT 'all',
      text TEXT NOT NULL,
      type TEXT DEFAULT 'opening',
      position INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS checklist_completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shift_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS note_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER NOT NULL,
      label TEXT NOT NULL,
      content TEXT NOT NULL,
      emoji TEXT DEFAULT '📝',
      position INTEGER DEFAULT 0
    );
  `);

  // handoff_reads table
  try {
    database.exec(`
      CREATE TABLE IF NOT EXISTS handoff_reads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        shift_id INTEGER NOT NULL,
        read_by_user_id INTEGER NOT NULL,
        read_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } catch {}

  // Migrations for existing databases (ignore errors if columns already exist)
  const migrations = [
    'ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT \'Other\'',
    'ALTER TABLE users ADD COLUMN department TEXT DEFAULT \'All\'',
    'ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT \'All\'',
    'ALTER TABLE notes ADD COLUMN photo_data TEXT',
    'ALTER TABLE shifts ADD COLUMN mood INTEGER DEFAULT NULL',
  ];
  for (const sql of migrations) {
    try { database.exec(sql); } catch {}
  }

  // Seed demo data
  const business = database.prepare('SELECT id FROM businesses WHERE code = ?').get('DEMO123') as { id: number } | undefined;
  if (!business) {
    const insertBusiness = database.prepare('INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)');
    const result = insertBusiness.run('Pizza Roma', 'DEMO123', 'Restaurant');
    const businessId = result.lastInsertRowid as number;

    const insertUser = database.prepare('INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)');
    insertUser.run(businessId, 'Giuseppe', '1234', 'manager', 'All');
    insertUser.run(businessId, 'Maria', '2222', 'worker', 'Kitchen');
    insertUser.run(businessId, 'Lucas', '3333', 'worker', 'Front');

    // Seed checklist items
    const insertChecklist = database.prepare('INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)');
    insertChecklist.run(businessId, 'all', 'Check cash register balance', 'opening', 0);
    insertChecklist.run(businessId, 'all', 'Unlock front and back doors', 'opening', 1);
    insertChecklist.run(businessId, 'Kitchen', 'Check fridge temperatures', 'opening', 2);
    insertChecklist.run(businessId, 'Kitchen', 'Verify food prep schedule', 'opening', 3);
    insertChecklist.run(businessId, 'Front', 'Set up tables and chairs', 'opening', 4);
    insertChecklist.run(businessId, 'all', 'Count and secure cash', 'closing', 0);
    insertChecklist.run(businessId, 'all', 'Lock all doors', 'closing', 1);
    insertChecklist.run(businessId, 'Kitchen', 'Clean and sanitize kitchen', 'closing', 2);
    insertChecklist.run(businessId, 'Kitchen', 'Store all food properly', 'closing', 3);
    insertChecklist.run(businessId, 'Front', 'Clear and wipe all tables', 'closing', 4);

    // Seed note templates
    const insertTemplate = database.prepare('INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)');
    insertTemplate.run(businessId, 'Equipment Issue', 'Equipment malfunction: [describe issue]', '🔧', 0);
    insertTemplate.run(businessId, 'Low Stock', 'Low stock alert: [item] is running low', '📦', 1);
    insertTemplate.run(businessId, 'Customer Complaint', 'Customer complaint: [describe issue and resolution]', '👤', 2);
    insertTemplate.run(businessId, 'Maintenance Needed', 'Maintenance required: [location/item]', '🔨', 3);
    insertTemplate.run(businessId, 'Safety Issue', 'Safety concern reported: [describe]', '⚠️', 4);
  }

  return database;
}

const db = global.__db ?? initDb();
if (process.env.NODE_ENV !== 'production') global.__db = db;

export default db;
