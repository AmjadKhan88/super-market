import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { env } from '../config/env.js';
import { SCHEMA } from './schema.js';

fs.mkdirSync(path.dirname(env.sqlitePath), { recursive: true });

export const db = new Database(env.sqlitePath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

export function initDatabase() {
  db.exec(SCHEMA);
  return db;
}

export function closeDatabase() {
  try {
    db.close();
  } catch {
    // already closed
  }
}
