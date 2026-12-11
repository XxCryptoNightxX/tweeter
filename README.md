# Tweeter

This [Lighthouse Labs project](https://github.com/lighthouse-labs/tweeter#readme) uses HTML, CSS, JavaScript, jQuery and AJAX with an Express backend. Open the composer, enter an optional name and handle, and publish up to 140 characters without reloading the page. Posts are displayed newest first and persist in SQLite.

Requires Node 22.16 or newer.

```sh
npm install
npm run local
```

Open [the course preview](http://localhost:8080/), as in the original instructions. `npm start` uses port 3004 for the NUC Storybook link. The server binds to loopback and stores the SQLite database in the ignored `data/` directory. Run `npm test` to check validation, ordering, persistence, and migration from the previous SQLite schema.

The posting profile previews your display name and handle, and the browser remembers them after you publish. **Show sample posts** opens a separate example feed. Sample posts are generated in the browser and leave the real timeline and database intact.
