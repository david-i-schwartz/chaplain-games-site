# Chaplain Games

Small, experimental games about chaplaincy, made by Dave Schwartz and Sandra Katz with Claude.

Site: https://david-i-schwartz.github.io/chaplain-games-site/

**Everything here is an experiment.** These are early, rough drafts. Most have not been reviewed by chaplains or educators or checked on every phone and browser. They are not training, clinical guidance or a substitute for supervision, and they don't speak for any chaplaincy body, school or service.

## Games

### Games

- [`sitting-still/`](https://david-i-schwartz.github.io/chaplain-games-site/sitting-still/): STILL, Sitting Still
- [`robin-franklin/`](https://david-i-schwartz.github.io/chaplain-games-site/robin-franklin/): ROBIN, Robin Franklin, Action Chaplain
- [`tldr-chaplain/`](https://david-i-schwartz.github.io/chaplain-games-site/tldr-chaplain/): TLDR, TLDR Chaplain
- [`listeners-challenge/`](https://david-i-schwartz.github.io/chaplain-games-site/listeners-challenge/): LC, Listener's Challenge
- [`one-way/`](https://david-i-schwartz.github.io/chaplain-games-site/one-way/): ONE, One Way

## Credits

- **Sitting Still:** Idea by Sandra Katz and Dave Schwartz. Built by Dave Schwartz with Claude.
- **Robin Franklin, Action Chaplain:** Idea by S. Katz, Dave Schwartz and Robin Franklin. Built by Dave Schwartz with Claude.
- **TLDR Chaplain (The Five Minute Chaplain):** Idea by Dave Schwartz. Built by Dave Schwartz with Claude.
- **Listener's Challenge:** Idea by S. Katz. Built by Dave Schwartz with Claude.
- **One Way:** rebuilt by Dave Schwartz with Claude from a game made at the APC 2026 Chaplain Game Jam; the game's own Credits say more.

## How it works

- `src/` holds the published copy of each game, one HTML file each. `site.json` lists them.
- `node tools/cli.js site site.json .` builds a folder for each game and the front page. To add, update or remove a game, follow `AGENTS.md`.
- Drafts are kept elsewhere, privately. A game is copied here only once it's approved to be public.

## License

The build tools in `tools/` are licensed under the GNU General Public License v3.0 (see `LICENSE`). The games themselves are by Sandra Katz and Dave Schwartz; ask before reusing one.
