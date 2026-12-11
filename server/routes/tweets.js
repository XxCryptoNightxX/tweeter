const { Router } = require('express');

module.exports = function createTweetsRouter(store) {
  const routes = Router();
  routes.get('/', (req, res) => res.set('Cache-Control', 'no-store').json(store.latest()));
  routes.post('/', (req, res) => {
    const origin = req.get('origin');
    if (origin && origin !== req.protocol + '://' + req.get('host')) {
      return res.status(403).json({ error: 'Open Tweeter directly to post.' });
    }
    const author = typeof req.body?.author === 'string' ? req.body.author.trim() : '';
    const handle = typeof req.body?.handle === 'string' ? req.body.handle.trim().replace(/^@/, '').toLowerCase() : '';
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text || Array.from(text).length > 140) {
      return res.status(422).json({ error: 'Write 1 to 140 characters.' });
    }
    if (Array.from(author).length > 36) {
      return res.status(422).json({ error: 'Use a display name of 36 characters or fewer.' });
    }
    if (handle && !/^[a-z0-9_]{1,20}$/.test(handle)) {
      return res.status(422).json({ error: 'Use up to 20 letters, numbers, or underscores in the handle.' });
    }
    res.status(201).json(store.save(author || 'Guest', text, handle));
  });
  return routes;
};
