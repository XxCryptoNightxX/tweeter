const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { createApp } = require('../server');

test('posts are validated, ordered, and persisted after reopening', async t => {
  const dir = mkdtempSync(path.join(tmpdir(), 'tweeter-test-'));
  const filename = path.join(dir, 'tweets.sqlite');
  const legacy = new DatabaseSync(filename);
  legacy.exec("CREATE TABLE tweets (id INTEGER PRIMARY KEY, author TEXT NOT NULL, text TEXT NOT NULL, created_at INTEGER NOT NULL); INSERT INTO tweets VALUES (1, 'Legacy', 'Existing post', 100);");
  legacy.close();
  let { app, store } = createApp(filename);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    store.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = (text, handle) => fetch(base + '/tweets', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ author: 'Course demo', text, handle })
  });
  assert.equal((await post('  ')).status, 422);
  assert.equal((await post('a'.repeat(141))).status, 422);
  assert.equal((await post('With invalid handle', '@no spaces')).status, 422);
  assert.equal((await post('First post', '@Course_Demo')).status, 201);
  assert.equal((await post('Second post')).status, 201);
  const response = await fetch(base + '/tweets');
  const posts = await response.json();
  assert.deepEqual(posts.map(item => item.text), ['Second post', 'First post', 'Existing post']);
  assert.equal(posts[1].handle, 'course_demo');
  assert.equal(posts[2].handle, '');
  assert.equal((await fetch(base + '/vendor/jquery.js')).status, 200);
  store.close();
  ({ store } = createApp(filename));
  assert.equal(store.latest().length, 3);
});
