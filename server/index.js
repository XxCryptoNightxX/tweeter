const express = require('express');
const { mkdirSync } = require('node:fs');
const path = require('node:path');
const createStore = require('./lib/data-helpers');
const createTweetsRouter = require('./routes/tweets');

function createApp(databasePath) {
  const store = createStore(databasePath);
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set('Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    res.set('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.get('/vendor/jquery.js', (req, res) => {
    res.sendFile(path.join(path.dirname(require.resolve('jquery')), 'jquery.min.js'));
  });
  app.use(express.static(path.join(__dirname, '../public')));
  app.use(express.json({ limit: '4kb' }));
  app.use(express.urlencoded({ extended: false, limit: '4kb' }));
  app.use('/tweets', createTweetsRouter(store));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.status === 400 || error.status === 413) return res.status(error.status).json({ error: 'The post could not be read.' });
    res.status(500).json({ error: 'Tweeter could not save or load posts. Please retry.' });
  });
  return { app, store };
}

if (require.main === module) {
  const directory = path.join(__dirname, '../data');
  mkdirSync(directory, { recursive: true });
  const port = Number(process.env.PORT || (process.env.npm_lifecycle_event === 'local' ? 8080 : 3004));
  createApp(path.join(directory, 'tweeter.sqlite')).app.listen(port, '127.0.0.1', () => console.log('Tweeter http://127.0.0.1:' + port));
}

module.exports = { createApp };
