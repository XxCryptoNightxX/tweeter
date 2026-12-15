# Tweeter

<!-- modernized-demo:start -->
## Try the modernized live demo

[**Open Tweeter →**](https://xxcryptonightxx.github.io/XxCryptoNightxX/tweeter/) · [All eight demos](https://xxcryptonightxx.github.io/XxCryptoNightxX/) · [Demo source branch](https://github.com/XxCryptoNightxX/tweeter/tree/master)

A refreshed microblog with a clearer composer, an indigo timeline, and search across rendered posts.

- Write posts of up to 140 characters with immediate timeline updates.
- Set a local posting name and handle, and explore a separate fictional sample feed.
- Search the timeline and return to posts saved on this device.

**Try it:** Publish a short demo post, search for a word in it, and reload to check persistence.

Posts and your posting profile are saved in this browser. Nothing is published to a social network.

The live edition includes the portfolio’s responsive styling and project switcher, plus collection search. These additions are applied by the [portfolio build](https://github.com/XxCryptoNightxX/XxCryptoNightxX/tree/main/demos); a source-only local checkout may look different. The existing setup guide below covers the source application.
<!-- modernized-screenshots:start -->
### Modernized demo screenshots

Captured from the live portfolio demo in December 2026 using sample/demo data. Click an image to open the app.

<a href="https://xxcryptonightxx.github.io/XxCryptoNightxX/tweeter/"><img src="docs/modernized-demo-desktop.jpg" width="960" alt="Tweeter desktop composer and local posting profile"></a>

<details>
<summary>See the mobile layout</summary>

<a href="https://xxcryptonightxx.github.io/XxCryptoNightxX/tweeter/"><img src="docs/modernized-demo-mobile.jpg" width="320" alt="Tweeter mobile timeline with fictional sample posts"></a>

</details>
<!-- modernized-screenshots:end -->

<!-- modernized-demo:end -->

![JavaScript](https://img.shields.io/badge/JavaScript-725900?style=flat-square&logo=javascript&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-316A32?style=flat-square&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-414141?style=flat-square&logo=express&logoColor=white) ![jQuery](https://img.shields.io/badge/jQuery-0769AD?style=flat-square&logo=jquery&logoColor=white) ![HTML](https://img.shields.io/badge/HTML-B63F24?style=flat-square&logo=html5&logoColor=white) ![CSS](https://img.shields.io/badge/CSS-2653A2?style=flat-square&logo=css&logoColor=white) ![SQLite](https://img.shields.io/badge/SQLite-165A77?style=flat-square&logo=sqlite&logoColor=white)

Publish posts of up to 140 characters and see them appear immediately. Your timeline and posting profile are there when you return.

![Tweeter showing the post composer, posting profile, and sample timeline](docs/project-preview.jpg)

## Case study

[![Open the live Tweeter demo. Write a short post and see it persist in the timeline after a reload.](docs/tweeter-walkthrough.gif)](https://xxcryptonightxx.github.io/XxCryptoNightxX/tweeter/)

I built a composer that validates the 140-character limit and updates the timeline with AJAX. The Express app stores posts in SQLite. The browser demo stores visitor posts locally and keeps them separate from the fictional sample feed.

## Run locally

Use Node.js 22.16 or newer.

```sh
npm ci
npm test
npm run local
```

Open [the course preview on port 8080](http://127.0.0.1:8080/). Use `npm start` to run on port 3004 for the NUC Storybook. The server binds to loopback and stores its SQLite file under the ignored `data/` directory.

## Build it step by step

1. **Lay out the screen.** Put a composer, publishing feedback, and timeline in [the HTML](public/index.html). Check that the composer and cards fit a phone-width viewport.
2. **Add the composer.** In [the jQuery client](public/scripts/client.js), count characters on input and keep the post button disabled for blank or over-limit text. Try 140 characters, then add one more.
3. **Create the API.** Wire `GET /tweets` and `POST /tweets` in [the router](server/routes/tweets.js). Validate the submitted text and profile on the server as well. A valid post returns 201.
4. **Store and order posts.** Save them in [the SQLite store](server/lib/data-helpers.js). Return the newest posts first. Restart the server to check that a test post still appears.
5. **Connect the timeline.** Submit via AJAX, render response text as text, and refresh the feed after the write succeeds. Add loading, empty, and retry feedback so the page still makes sense when the server is slow or unavailable.
6. **Add the profile and examples.** Open **Edit posting profile** to set a display name and handle. Publish a post, then reload to check that the profile is prefilled. Use **Show sample posts** to view examples without writing to the timeline.

> [!TIP]
> Try a post containing an emoji and compare the count with the server’s 140-character limit. Reload immediately after a successful post to check persistence.

## Verify your work

Run [the timeline tests](test/timeline.test.js) to verify validation, order, persistence after reopening, and migration from the older SQLite schema.

## Course sources

- [Lighthouse Labs Tweeter starter](https://github.com/lighthouse-labs/tweeter)
- [Natalia Yuzhakova’s Tweeter](https://github.com/yuzhakova/tweeter#final-product) and [Ian Dodds’s Tweeter](https://github.com/imdodds/tweeter#final-product) for examples of the composer and timeline layout
