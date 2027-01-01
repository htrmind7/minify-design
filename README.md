# Minify design

**A minifier for design. Same functions, a fraction of the interface.**

Your agent works out what your site or app is for, lists everything it does, and rebuilds it around the one question each screen has to answer. Then it carries out every function on both versions, to prove that nothing was lost.

![Three products, before on the left and after on the right: a swimming pool website, a shop's back office and a subscription app.](assets/minify-design.gif)

## Install

```sh
npx skills add htrmind7/minify-design
```

Works with Claude Code, Codex, Cursor and the other agents that read skills. The checks need Node and [Playwright](https://playwright.dev), plus ffmpeg for the film.

## Use

```text
/minify-design this dashboard is overloaded and I don't know what to cut
```

It works on a copy or a branch, with invented data, on anything that opens in a browser.

## Before and after

| | Functions kept | Colours | Text sizes | Boxes | Words |
|---|---:|---:|---:|---:|---:|
| [A website](examples/baths) | **20 of 20** | 24 → 5 | 12 → 3 | 57 → 16 | 218 → 154 |
| [A back office](examples/orders) | **25 of 25** | 34 → 5 | 8 → 3 | 87 → 10 | 141 → 118 |
| [An app](examples/dues) | **27 of 27** | 34 → 5 | 12 → 2 | 173 → 0 | 534 → 134 |

On a computer and on a phone. The app went from six screens to one.

### A website: "are they open now?"

![Left, a hero with a slogan. Right, "Open until 21:00", the free lanes and the week at a glance.](assets/website.png)

*The slogan took the place of the answer. Seven folded days became one chart, and the crowd meter now sits on today's line.*

### A back office: "what do I ship next?"

![Left, five cards and a page of six orders, shipped ones first. Right, ten orders to ship, late ones first.](assets/back-office.png)

*View, edit and delete buttons are gone: every value is changed where it is written, and every change can be undone.*

### An app: "what do I pay, and when?"

![Left, a dashboard with cards, badges and a tip of the day. Right, one amount, a sentence, a month and the list.](assets/app.png)

*The search field also adds. The edit form reads like a sentence.*

**These are small demos, made for this page, with common flaws left in on purpose.** They show the method, they are not a benchmark. The code of both versions is in [examples](examples).

## How it works

1. **Understand.** One question per screen, a list of every function, and everything that is said twice.
2. **Redesign.** Answer first. Say it once. Put the control on the thing it changes. Space in place of boxes.
3. **Prove.** `same.mjs` replays every function on both versions and compares the results, down to what is sent to the server.
4. **Show.** `film.mjs` puts both versions side by side, `count.mjs` counts what is left to look at.

Nothing is hidden in a menu to look tidy. Contrast, keyboard focus, undo and confirmations stay. Your calculations and data are not touched.

What it cannot tell you: whether people prefer the new version. It compares results, not habits. Keep the old one within reach for a while.

The whole method is in [SKILL.md](skills/minify-design/SKILL.md).

To change one flow and keep your design, use [uncomplicate](https://github.com/htrmind7/uncomplicate).

## Run the demos

```sh
npm i playwright && npx playwright install chromium
node skills/minify-design/scripts/same.mjs examples/orders/functions.mjs
```

## Licence

MIT. The fonts in the examples keep their own [licences](examples/font-licences).
