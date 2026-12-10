const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { createApp } = require('../server');

test('posts are validated, ordered, and persisted after reopening', async t => {
  const dir = mkdtempSync(path.join(tmpdir(), 'tweeter-test-'));
  const filename = path.join(dir, 'tweets.sqlite');
  let { app, store } = createApp(filename);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    store.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = text => fetch(base + '/tweets', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ author: 'Course demo', text })
  });
  assert.equal((await post('  ')).status, 422);
  assert.equal((await post('a'.repeat(141))).status, 422);
  assert.equal((await post('First post')).status, 201);
  assert.equal((await post('Second post')).status, 201);
  const response = await fetch(base + '/tweets');
  assert.deepEqual((await response.json()).map(item => item.text), ['Second post', 'First post']);
  assert.equal((await fetch(base + '/vendor/jquery.js')).status, 200);
  store.close();
  ({ store } = createApp(filename));
  assert.equal(store.latest().length, 2);
});
