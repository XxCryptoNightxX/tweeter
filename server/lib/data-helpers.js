const { DatabaseSync } = require('node:sqlite');

module.exports = function createStore(filename) {
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA busy_timeout = 3000');
  if (filename !== ':memory:') db.exec('PRAGMA journal_mode = WAL');
  db.exec('CREATE TABLE IF NOT EXISTS tweets (id INTEGER PRIMARY KEY, author TEXT NOT NULL, text TEXT NOT NULL, created_at INTEGER NOT NULL)');
  db.exec('BEGIN IMMEDIATE');
  try {
    if (!db.prepare('PRAGMA table_info(tweets)').all().some(column => column.name === 'handle')) {
      db.exec("ALTER TABLE tweets ADD COLUMN handle TEXT NOT NULL DEFAULT ''");
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    db.close();
    throw error;
  }
  const save = db.prepare('INSERT INTO tweets (author, text, created_at, handle) VALUES (?, ?, ?, ?) RETURNING *');
  const latest = db.prepare('SELECT * FROM tweets ORDER BY id DESC LIMIT 100');

  return {
    save: (author, text, handle = '') => save.get(author, text, Date.now(), handle),
    latest: () => latest.all(),
    close: () => db.close()
  };
};
