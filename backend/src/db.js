const Database = require('better-sqlite3');

function openDatabase(dbPath = process.env.DB_PATH || './tasks.db') {
  const db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL,
      dueDateTime TEXT NOT NULL,
      createdAt TEXT NOT NULL
    )
  `);

  return db;
}

module.exports = { openDatabase };
