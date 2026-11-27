import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/*
 * The site's own database: one SQLite file on the server (data/drd.sqlite, kept out of git),
 * holding the members who register, their login sessions and the messages they send the team.
 * Uses Node's built-in SQLite, so there is nothing to install; it needs hosting with a
 * permanent disk (a VPS or similar), since serverless hosts wipe files between requests.
 */

const FILE = path.join(process.cwd(), "data", "drd.sqlite");

const SCHEMA = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    phone TEXT,
    craft TEXT,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    craft TEXT,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS messages_by_user ON messages(user_id, id);
`;

// One connection per server process (kept on globalThis so the dev server's reloads reuse it)
const g = globalThis as unknown as { __drdDb?: DatabaseSync };

export function db() {
  if (!g.__drdDb) {
    mkdirSync(path.dirname(FILE), { recursive: true });
    const d = new DatabaseSync(FILE);
    d.exec(SCHEMA);
    g.__drdDb = d;
  }
  return g.__drdDb;
}

export type UserRow = { id: number; name: string; email: string; phone: string | null; craft: string | null; password_hash: string; created_at: string };
export type MessageRow = { id: number; craft: string | null; message: string; created_at: string };
