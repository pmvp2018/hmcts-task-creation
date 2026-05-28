const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const Database = require('better-sqlite3');
const { createApp } = require('../src/app');

function createTestApp() {
  const db = new Database(':memory:');
  db.exec(`
    CREATE TABLE tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL,
      dueDateTime TEXT NOT NULL,
      createdAt TEXT NOT NULL
    )
  `);

  return {
    app: createApp(db),
    db,
  };
}

test('creates and returns a task', async () => {
  const { app, db } = createTestApp();

  try {
    const payload = {
      title: 'Prepare hearing bundle',
      description: 'Collect evidence documents',
      status: 'TODO',
      dueDateTime: '2026-06-01T09:30:00.000Z',
    };

    const response = await request(app).post('/tasks').send(payload);

    assert.equal(response.status, 201);
    assert.ok(response.body.id);
    assert.equal(response.body.title, payload.title);
    assert.equal(response.body.status, 'TODO');
  } finally {
    db.close();
  }
});

test('returns all tasks', async () => {
  const { app, db } = createTestApp();

  try {
    await request(app).post('/tasks').send({
      title: 'Task A',
      status: 'TODO',
      dueDateTime: '2026-06-01T10:00:00.000Z',
    });

    const response = await request(app).get('/tasks');

    assert.equal(response.status, 200);
    assert.equal(response.body.length, 1);
    assert.equal(response.body[0].title, 'Task A');
  } finally {
    db.close();
  }
});

test('updates task status', async () => {
  const { app, db } = createTestApp();

  try {
    const created = await request(app).post('/tasks').send({
      title: 'Task B',
      status: 'TODO',
      dueDateTime: '2026-06-03T10:00:00.000Z',
    });

    const response = await request(app)
      .patch(`/tasks/${created.body.id}/status`)
      .send({ status: 'DONE' });

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'DONE');
  } finally {
    db.close();
  }
});

test('deletes a task', async () => {
  const { app, db } = createTestApp();

  try {
    const created = await request(app).post('/tasks').send({
      title: 'Task C',
      status: 'TODO',
      dueDateTime: '2026-06-03T10:00:00.000Z',
    });

    const deleteResponse = await request(app).delete(`/tasks/${created.body.id}`);
    const getResponse = await request(app).get(`/tasks/${created.body.id}`);

    assert.equal(deleteResponse.status, 204);
    assert.equal(getResponse.status, 404);
  } finally {
    db.close();
  }
});

test('validates required fields', async () => {
  const { app, db } = createTestApp();

  try {
    const response = await request(app).post('/tasks').send({
      status: 'TODO',
      dueDateTime: '2026-06-01T10:00:00.000Z',
    });

    assert.equal(response.status, 400);
    assert.ok(response.body.errors.length > 0);
  } finally {
    db.close();
  }
});
