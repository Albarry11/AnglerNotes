import {eq} from 'drizzle-orm';
import {open} from '@op-engineering/op-sqlite';
import {drizzle} from 'drizzle-orm/op-sqlite';

// Open database with op-sqlite
const sqlite = open({name: 'db.db'});

// Monkey-patch for drizzle-orm compatibility with op-sqlite v8
if (!(sqlite as any).executeRawAsync) {
  (sqlite as any).executeRawAsync = sqlite.executeRaw;
}
if (!(sqlite as any).executeAsync) {
  (sqlite as any).executeAsync = sqlite.execute;
}

// Initialize tables if they don't exist
sqlite.execute(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at TEXT NOT NULL,
    profile_image TEXT NOT NULL DEFAULT 'https://static.vecteezy.com/system/resources/previews/026/434/409/non_2x/default-avatar-profile-icon-social-media-user-photo-vector.jpg',
    timezone TEXT NOT NULL DEFAULT 'Asia/Jakarta'
  );
`);
sqlite.execute(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    image_path TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    latitude REAL,
    longitude REAL,
    address TEXT,
    created_at TEXT NOT NULL,
    reminder_at TEXT,
    is_reminder_set INTEGER DEFAULT 0,
    step_count INTEGER DEFAULT 0,
    created_timezone TEXT NOT NULL DEFAULT 'UTC'
  );
`);
sqlite.execute(`
  CREATE TABLE IF NOT EXISTS reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    note_id INTEGER NOT NULL REFERENCES notes(id),
    reminder_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    notification_id TEXT
  );
`);

const db = drizzle(sqlite);

export {eq};
export default db;
