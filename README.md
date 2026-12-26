# Last Ones Rolling

*The road is long, the squad is short.*

Open-source lane shooter in the browser. Steer a squad of road workers through gates, crates and hordes of zombies, over 2,307 levels and 230 boss fights. Solo, free, no account, no advertising, and it plays offline.

**Play: https://micoli.github.io/last-ones-rolling/**

![A level on the suspension bridge](docs/screenshot.png)

The rules are in [docs/SPEC.md](docs/SPEC.md), the reasons behind some choices in [docs/adr](docs/adr) and the vocabulary in [GLOSSARY.md](GLOSSARY.md). The game speaks French and English.

## Playing

Drag anywhere, or use the arrow keys or A and D. The squad runs and fires by itself. `Escape` or `P` pauses.

It installs as an app:

- **Android**: press *Install the game* on the home page, or use *Install app* in the menu of Chrome.
- **iPhone and iPad**: open it in Safari, then Share > Add to Home Screen.
- **Desktop**: press *Install the game* on the home page, in Chrome or Edge.

## Development

Requires Node.js 24 or later.

```bash
npm ci
```

```bash
npm run dev
```

| Command | |
| --- | --- |
| `npm test` | Rules, progress, the format of every level, and a sample of them won by simulated players at each difficulty |
| `npm run prove` | Every level won by simulated players at each difficulty; `npm run prove 2/6` for the second sixth of them |
| `npm run test:e2e` | Playwright on the production build |
| `npm run levels` | Generates and balances the levels again; `npm run levels 12 201-300` for some of them |
| `npm run balance` | Length, survivors and share of wins of each level; `npm run balance 20 30` for some of them |
| `npm run difficulty` | Tries needed to win each level at each difficulty, with every upgrade; `npm run difficulty 20 30` for some of them |
| `npm run icons` | Rebuilds the icons of the app |
| `npm run lan` | Serves the game over HTTPS on the local network, for phones |

In development, `http://localhost:4191/?level=42&at=120` starts level 42 at 120 metres, and `&pilot` lets the simulated player play it.

A level edited by hand must hold `"locked": true`, or the next `npm run levels` overwrites it.

Every push to `main` is tested, then published on GitHub Pages. Errors, and the number of levels started and won, are reported to Sentry only when the repository variable `VITE_SENTRY_DSN` is set.

## Code

- `src/content`: levels, numbers of the rules, upgrades
- `src/sim`: pure and deterministic engine, 60 steps per second
- `src/bots`: simulated players, used to balance and check the levels
- `src/render`: Three.js scene; every model is built by code
- `src/play`: the loop that ties engine, scene, controls and sounds together
- `src/progress`: stars, coins, upgrades, wardrobe
- `src/leaderboard`: ranking replicated between players, without a server
- `src/ui`: React screens
- `tools/levels`: generator, themes of the cycles, hand-written levels and calibration
- `tools/packs`: groups the levels by the hundred for the browser

## Licence

[MIT](LICENSE)
