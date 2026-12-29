# Working on Chaplain Games

Instructions for any AI assistant (Claude, ChatGPT, Gemini, Qwen, Copilot or another) and for people. Follow them when adding, updating or removing a game.

This repository is the public site **Chaplain Games**: https://david-i-schwartz.github.io/chaplain-games-site/
It holds small, experimental games about chaplaincy made by Dave Schwartz, many with Sandra Katz, with Claude. Each game is one HTML file that runs in a phone or computer browser. GitHub Pages serves the `main` branch as it is.

It works like the Web & Mobile Apps site (https://github.com/david-i-schwartz/web-mobile-apps), with the same build tool and the same house rules. That repository's `AGENTS.md` has more detail on building and checking.

## Before a game goes here

The drafts live in a private repository, `david-i-schwartz/chaplain-games`. A game made with Sandra Katz is copied here only when **both Sandra and Dave** have said it can be public, and how they want to be credited. Any other game needs Dave's OK. Until then it stays off this repository: the repository is public, so anything committed here can be found, even if the front page doesn't link to it. Never copy drafts, notes, playtest records or private details here.

## Layout

- `src/` holds the published copy of each game: one HTML file per game.
- `site.json` lists the games: which file, which folder, and the name and colour for games that don't carry a spec.
- `tools/` is the build tool, from Manifest's kit (1.23). It needs Node 18 or later and nothing to install. Keep it in step with the copy in web-mobile-apps, except `tools/tests/house-rules.json`, which is this site's own.
- `offline/` makes the site work without a connection. `offline/build.js` runs the build in `tools/`, adds a line about offline play to the front page, and writes `sw.js`, which saves every page and game on the player's device. It is this site's own, not part of Manifest's kit. Manifest 1.23 has a version of its own (`"offline"` in `site.json`); don't turn it on while this folder is here, because both write `sw.js`.
- The game folders, the category pages (`listening-presence/`, `loss-grief/`, `military-chaplains/`, `moral-weight/`), `install/`, `index.html` (the front page), `sw.js` and `README.md` are **built**. Never edit them by hand: every build rewrites them.
- `HOUSE-RULES.md` lists the rules every game follows. It's a copy of the file in web-mobile-apps; change it there and copy it here, never only here. Read rules about "this site" and "this repository" as meaning this one.

## Add or update a game

1. Check the game against `HOUSE-RULES.md`. Open it in a browser and check the console shows no errors.
2. Save it as `src/<folder>.html` (lowercase letters, digits and hyphens).
3. Add it to `"apps"` in `site.json` with `"section": "Games"` and a `"category"`: one of the names in `"categories"` (Listening & Presence, Loss & Grief, Military Chaplains, or Moral Weight), or a list. The first name is where the game's ‹ button goes; any others also list it. A game with no category lands under More Apps. A game made with Manifest carries its own spec, so `file`, `folder`, `section` and `category` are enough.
   - The build puts one bar at the top of every page, with the way back and Share. Never put it in the game's own file. `"ribbon": false` is only for a game that fills the screen and hasn't left 53 px at the top for the bar (One Way, for now); take it out once it has.
   - A new category needs a `name`, `folder`, `accent`, and `blurb`, in A to Z order. The bead logo (CHG) and the Home Screen icon take their colours from the categories. `"parent"`'s `"logo"` is a copy of the category accents on Web & Mobile Apps, for the DIS logo in ‹: update it when that site adds or recolours a category.
4. Add its credit line to the Credits list in `site.json`'s `"readme"`.
5. Build from the top folder: `node offline/build.js`. Don't run `node tools/cli.js site site.json .` by itself: it leaves out offline play, and phones would keep the old games.
6. Check it as web-mobile-apps' `AGENTS.md` step 6 says (`python3 tools/tests/phones.py .` and `python3 tools/tests/house_rules.py . <folder>`). Then run `python3 offline/test.py`, which opens every game with the connection cut.
7. Run `git status`: only the files you meant to change should be listed. Commit and push to `main`.
8. Update the game's row in the Apps Registry, and the drafts repository's README.

## Remove a game

Delete its entry in `site.json`, its `src/` file and its built folder. Then build, check, commit and push.

## Don't

- Don't edit built files. Change `src/` or `site.json`, then build.
- Don't commit drafts, notes, plans, personal data, passwords or anything private.
- Don't add libraries, trackers, analytics or anything that loads from another site.
- Don't remove `tools/` or `LICENSE`.
