---
name: minify-design
description: Rebuilds the design of an existing website, app, dashboard or back office as a truly minimal version that does exactly the same things. Works out what the tool is for, lists every function, redesigns each screen around its one question, then carries out every function on both versions to prove nothing was lost. Use when the user finds an app overloaded, cluttered or dated, or asks for a minimal, clean, stripped-down redesign. Not for a new design from nothing, and not for fixing one flow.
---

# Minify design

A minifier returns a smaller file that runs the same. Do that to a design: fewer things to look at, same things to do. Deleting is the easy half. The work is understanding the tool well enough to need less.

Two rules hold everything else:
- **Nothing the person could do or know is lost.** Merged, moved and renamed are fine. Gone is not, unless the owner agreed.
- **Nothing is hidden to look tidy.** A menu that swallows ten buttons is not minimal, it is a drawer. Fold only what is rare, and say in the label what is inside.

## 1. Understand it

Run it on a copy with invented data: a full year, a long list, an empty case, an error. Never on real data. Any stack will do, as long as it opens in a browser; for a site whose code you do not have, save the page and work on the copy. Open every screen, every tab, every fold, and look at screenshots before reading code. Read the project's notes too: a past decision of the owner (menu order, a label, a figure that must stay visible) is a constraint.

Then write three things down:
1. **The question.** One per screen, as the person would say it: "how much can I still spend?", not "dashboard overview". For a website it is what most visitors came to find out ("are they open now?"), which is rarely what the top of the page says.
2. **The functions.** Every action, and every piece of information someone may come for. `scripts/count.mjs <url> [more urls] --list` prints the controls. This list is the contract.
3. **The repeats.** The same figure in a card, a bar and a table. The same place reached by a name and by an "Open" button. The same state as a colour, an icon and a word. Most of the weight is here, and it costs nothing to remove.

Tell the user the question of each screen if you had to guess it. Everything follows from it.

## 2. Redesign

Work in this order. Earlier moves make later ones unnecessary.

1. **Answer first.** The answer to the question is the largest thing on the screen, with one plain sentence that explains it. The sentence often replaces three cards.
2. **Say it once.** Keep the form that answers best and remove the others. Two charts about the same rows become marks inside the table: bars standing on its columns, a share drawn on the row's line.
3. **Put the control on the thing.** Click the value to change it, in place of a button that opens a form about the value. Search while typing, in place of a search button.
4. **One list for what waits.** Alerts, tasks and reminders spread over tabs and banners become one list, each line with its action.
5. **Silence is a state.** No "none", no zero rows, no empty boxes. Only what needs attention gets colour.
6. **Space in place of boxes.** Remove cards, borders, shadows, fills and corners. Group with distance, align on one grid, keep hairlines for rows of a list.
7. **One small vocabulary.** One ground, one ink, one grey, one line, one accent, one alert. One typeface, about four sizes. Write them as variables and delete every value outside them, charts included.
8. **Words in place of signs.** An icon next to its own word goes. An icon alone stays only if everyone knows it.

Keep what makes it theirs: the name, the accent or the ground colour, the tone, a typeface worth keeping, and photographs that show the thing itself. White is not required. Minimal is not anonymous. The care left over goes into what remains: exact alignment, figures that line up, a good sentence.

**Do not cross these lines:** text contrast of 4.5:1 and controls of 3:1, a visible focus, real labels for what is no longer written (screen readers still need the heading you removed), undo, back and cancel, confirmation of what cannot be undone, legal and safety text, links and shortcuts people already use. Dark theme and phone if they existed.

Change the interface only. Calculations, data and routes stay as they are. If a function looks useless, ask; do not decide.

## 3. Prove it

Write each line of the contract as a function in `functions.mjs`, carried out through the interface on both versions, returning what the person ends up with.

```js
export const before = 'http://localhost:4001', after = 'http://localhost:4002', calls = /^\/api\//;
export default [
  { name: 'Change a price',
    before: async p => { await p.click('text=Edit'); await p.fill('[name=price]', '50'); await p.click('text=Save'); return p.innerText('#total'); },
    after: async p => { await p.click('#price'); await p.keyboard.type('50\n'); return p.innerText('#total'); } },
];
```

```sh
node <skill>/scripts/same.mjs functions.mjs            # and --phone
```

It compares the two results. With `calls`, it also compares every write sent to the server, so a field dropped from a form is caught. Give each version its own fresh copy of the data.

- A function that returns nothing proves nothing: the script counts it as a failure.
- When both sides fail, the test is wrong. When one side fails, believe it until you have looked.
- Finish with the project's own tests, an accessibility check in each theme, and your eyes on every screen at real size. A passing list does not see a label lying across a curve.

The scripts need Node and Playwright. Ask before adding it to the project. If the scripts are missing, write the same three checks: replay and compare, count, side by side.

## 4. Look again

Count both versions, then go through the screens once more and ask of each remaining element: what would someone miss if it were gone? Remove, rerun, repeat until every answer is a real one. Then stop: if the next removal makes someone stop and think, put it back.

```sh
node <skill>/scripts/count.mjs <url> [more urls] --json before.json
node <skill>/scripts/count.mjs --compare before.json after.json
node <skill>/scripts/film.mjs functions.mjs out/       # both versions side by side, needs `screens`
```

The counts describe; they are not the goal. A large table is still a large table.

## 5. Report

Show the film or the images first. Then, short:
- functions that give the same result, out of how many, and any not tested;
- the count, before and after;
- **everything removed, by name, and where its information now lives.** Put first what the owner once asked for;
- what you were unsure of.

Leave the old version one step away (a branch, a copy) until the user has lived with the new one. You compared results, not comfort: habits are theirs to judge.
