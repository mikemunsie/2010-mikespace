import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import { formatSql } from "./format";
import { seedIfEmpty } from "./seed";

const globalForDb = globalThis as unknown as { mikespaceDb?: DatabaseSync };

function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS zipcodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      state_id TEXT,
      zip INTEGER,
      state TEXT,
      city TEXT,
      longitude REAL,
      latitude REAL,
      density REAL
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstname TEXT,
      lastname TEXT,
      username TEXT UNIQUE,
      password TEXT,
      verifystring TEXT,
      verified INTEGER,
      membersince TEXT,
      avatar_url TEXT,
      zip INTEGER,
      longitude REAL,
      latitude REAL,
      last_action TEXT,
      headline TEXT,
      aboutme TEXT,
      general TEXT,
      gender TEXT,
      dateofbirth TEXT,
      city TEXT,
      state TEXT,
      email TEXT,
      search_gender TEXT,
      search_maxmiles TEXT,
      search_agemin TEXT,
      search_agemax TEXT,
      search_sortby TEXT,
      search_results TEXT,
      lastpost TEXT
    );
    CREATE TABLE IF NOT EXISTS mail (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_user TEXT,
      to_user TEXT,
      subject TEXT,
      body TEXT,
      from_status INTEGER,
      to_status INTEGER,
      datet TEXT
    );
    CREATE TABLE IF NOT EXISTS chat (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_username TEXT,
      to_username TEXT,
      text TEXT,
      time TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_zipcodes_zip ON zipcodes(zip);
    CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_mail_to ON mail(to_user, to_status);
    CREATE INDEX IF NOT EXISTS idx_mail_from ON mail(from_user, from_status);
  `);
  seedIfEmpty(db);
}

let lastDemoTouch = 0;

function keepDemoUsersOnline(db: DatabaseSync) {
  const now = Date.now();
  if (now - lastDemoTouch < 30_000) return;
  lastDemoTouch = now;
  db.prepare("UPDATE users SET last_action = ? WHERE general = 'demo-online'").run(formatSql());
}

export function getDb() {
  if (!globalForDb.mikespaceDb) {
    const dir = path.join(process.cwd(), "data");
    fs.mkdirSync(dir, { recursive: true });
    const db = new DatabaseSync(path.join(dir, "mikespace.sqlite"));
    db.exec("PRAGMA journal_mode = WAL");
    db.exec("PRAGMA synchronous = NORMAL");
    migrate(db);
    globalForDb.mikespaceDb = db;
  }
  keepDemoUsersOnline(globalForDb.mikespaceDb);
  return globalForDb.mikespaceDb;
}
