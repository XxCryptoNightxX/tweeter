const { DatabaseSync } = require('node:sqlite');

module.exports = function createStore(filename) {
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA busy_timeout = 3000');
  if (filename !== ':memory:') db.exec('PRAGMA journal_mode = WAL');
  db.exec('CREATE TABLE IF NOT EXISTS tweets (id INTEGER PRIMARY KEY, author TEXT NOT NULL, text TEXT NOT NULL, created_at INTEGER NOT NULL)');
  const save = db.prepare('INSERT INTO tweets (author, text, created_at) VALUES (?, ?, ?) RETURNING *');
  const latest = db.prepare('SELECT * FROM tweets ORDER BY id DESC LIMIT 100');

  return {
    save: (author, text) => save.get(author, text, Date.now()),
    latest: () => latest.all(),
    close: () => db.close()
  };
};
