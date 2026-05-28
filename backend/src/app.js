const express = require('express');
const cors = require('cors');
const { openDatabase } = require('./db');
const { validateCreateTask, validateUpdateStatus } = require('./validation');

function createApp(dbInstance) {
  const app = express();
  const db = dbInstance || openDatabase();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/tasks', (req, res) => {
    const errors = validateCreateTask(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const now = new Date().toISOString();
    const insert = db.prepare(`
      INSERT INTO tasks (title, description, status, dueDateTime, createdAt)
      VALUES (?, ?, ?, ?, ?)
    `);

    const result = insert.run(
      req.body.title.trim(),
      req.body.description?.trim() || null,
      req.body.status,
      req.body.dueDateTime,
      now
    );

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json(task);
  });

  app.get('/tasks', (req, res) => {
    const tasks = db.prepare('SELECT * FROM tasks ORDER BY dueDateTime ASC').all();
    res.json(tasks);
  });

  app.get('/tasks/:id', (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Task id must be a positive integer.' });
    }

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    return res.json(task);
  });

  app.patch('/tasks/:id/status', (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Task id must be a positive integer.' });
    }

    const validationErrors = validateUpdateStatus(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ errors: validationErrors });
    }

    const update = db.prepare('UPDATE tasks SET status = ? WHERE id = ?');
    const result = update.run(req.body.status, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    return res.json(task);
  });

  app.delete('/tasks/:id', (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Task id must be a positive integer.' });
    }

    const del = db.prepare('DELETE FROM tasks WHERE id = ?');
    const result = del.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    return res.status(204).send();
  });

  app.use((err, req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }

    return res.status(500).json({ error: 'Unexpected server error.' });
  });

  return app;
}

module.exports = { createApp };
