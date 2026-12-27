# Chaplain Games

Small, experimental games about chaplaincy, made by Dave Schwartz and Sandra Katz with Claude.

Site: https://david-i-schwartz.github.io/chaplain-games-site/

**Everything here is an experiment.** These are early, rough drafts. Most have not been reviewed by chaplains or educators or checked on every phone and browser. They are not training, clinical guidance or a substitute for supervision, and they don't speak for any chaplaincy body, school or service.

## Games

### Listening & Presence

- [`sitting-still/`](https://david-i-schwartz.github.io/chaplain-games-site/sitting-still/): STILL, Sitting Still
- [`tldr-chaplain/`](https://david-i-schwartz.github.io/chaplain-games-site/tldr-chaplain/): TLDR, TLDR Chaplain
- [`listeners-challenge/`](https://david-i-schwartz.github.io/chaplain-games-site/listeners-challenge/): LC, Listener's Challenge

### Loss & Grief

- [`sitting-still/`](https://david-i-schwartz.github.io/chaplain-games-site/sitting-still/): STILL, Sitting Still
- [`four-chaplains/`](https://david-i-schwartz.github.io/chaplain-games-site/four-chaplains/): FC, The Four Chaplains
- [`one-way/`](https://david-i-schwartz.github.io/chaplain-games-site/one-way/): ONE, One Way

### Military Chaplains

- [`robin-franklin/`](https://david-i-schwartz.github.io/chaplain-games-site/robin-franklin/): ROBIN, Robin Franklin, Action Chaplain
- [`four-chaplains/`](https://david-i-schwartz.github.io/chaplain-games-site/four-chaplains/): FC, The Four Chaplains

### Moral Weight

- [`chaplain-layer/`](https://david-i-schwartz.github.io/chaplain-games-site/chaplain-layer/): CHAP, The Chaplain Layer
- [`need-to-know/`](https://david-i-schwartz.github.io/chaplain-games-site/need-to-know/): NTK, Need to Know
- [`naming-the-weight/`](https://david-i-schwartz.github.io/chaplain-games-site/naming-the-weight/): MORAL, Naming the Weight

## Credits

- **Sitting Still:** Idea by Sandra Katz and Dave Schwartz. Built by Dave Schwartz with Claude.
- **Robin Franklin, Action Chaplain:** Idea by S. Katz, Dave Schwartz, and Robin Franklin. Built by Dave Schwartz with Claude.
- **TLDR Chaplain (The Five Minute Chaplain):** Idea by Dave Schwartz. Built by Dave Schwartz with Claude.
- **Listener's Challenge:** Idea by S. Katz. Built by Dave Schwartz with Claude.
- **The Four Chaplains:** Idea by S. Katz and Dave Schwartz. Built by Dave Schwartz with Claude.
- **The Chaplain Layer:** Idea by Dave Schwartz and S. Katz. Built by Dave Schwartz with Claude. Thanks to Ed McGrady for his advice.
- **Need to Know:** Idea by Sandra Katz and Dave Schwartz. Built by Dave Schwartz with Claude.
- **Naming the Weight:** Idea by S. Katz. Built by Dave Schwartz with Claude.
- **One Way:** Idea by Dave Schwartz and S. Katz, from their Chaplain Game Jam slides (NAJC 2025 and APC 2026). Built by Dave Schwartz with Claude.

## How it works

- `src/` holds the published copy of each game, one HTML file each. `site.json` lists them.
- `node offline/build.js` builds a folder for each game, the front page, and `sw.js`, which saves every game for offline play. To add, update or remove a game, follow `AGENTS.md`.
- Drafts are kept elsewhere, privately. A game is copied here only once it's approved to be public.

## License

The build tools in `tools/` are licensed under the GNU General Public License v3.0 (see `LICENSE`). The games themselves are by Sandra Katz and Dave Schwartz; ask before reusing one.
