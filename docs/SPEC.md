# Specification

The vocabulary is in [GLOSSARY.md](../GLOSSARY.md). The numbers live in `src/content/rules.ts`; this document gives the rules, not every value.

## Scope

A solo lane shooter in the browser, inspired by the "gates and crates" genre. No server, account, purchase, advertising, audience measurement or waiting time. Nothing is taken from another game but the mechanics: names, texts, characters and visuals are our own.

## Playing a level

- The squad runs forward by itself along a finite route. The player only steers sideways: drag anywhere, or use the arrow keys. It fires straight ahead by itself.
- The number of survivors is the only health. At zero the level is lost; it is won when the squad crosses the finish line, or when the boss falls.
- The squad holds at most 200 survivors, and every one of them is drawn. Survivors gained beyond that become coins.
- The route has two lanes, three in some later levels. A divider commits the squad to its lane; a large squad stretches to fit between two dividers.
- A level lasts from 30 seconds to 90 seconds, boss included. Trying again is immediate and unlimited.

### Gates

- `+N`, `−N`, `×N`, `÷N`. The centre of the squad decides which gate applies, to the whole squad.
- Every shot into a `+N` or a `−N` charges it: the value rises, up to a limit, and `−5` can become `+3`. These gates stop bullets, so charging one means not shooting what stands behind. `×N` and `÷N` never change and let bullets through.
- `−N` can kill the whole squad. `÷N` rounds up, and never does.

### Crates and weapons

- A crate shows its hit points. Destroyed, it leaves its weapon on the ground; touched intact, it kills the survivors who hit it and the weapon is lost.
- One weapon for the whole squad, kept until the next one or the end of the level.

| Weapon | Character |
| --- | --- |
| Pistol | The start of every level |
| Submachine gun | Fast |
| Shotgun | Wide and short |
| Minigun | The best against a single target |
| Flamethrower | Pierces, short |
| Rocket launcher | Hits an area, slow |

### Zombies

| Zombie | First level | Character |
| --- | --- | --- |
| Walker | 1 | Slow; dies killing one survivor |
| Runner | 11 | Fast and fragile |
| Brute | 21 | Many hit points; dies killing five survivors |
| Bloater | 31 | Explodes when it dies, among zombies or survivors |
| Spitter | 41 | Keeps its distance and spits |

### Bosses

One closes every tenth level. The squad stops in front of it. Its attacks are drawn on the ground before they land, and are dodged sideways. Five bosses close the first five tens, and return stronger in the last five.

| Boss | Levels | Attacks |
| --- | --- | --- |
| The Tow Man | 10, 60 | Drops its hook along a strip |
| The Boilerman | 20, 70 | Throws three pools of slag |
| The Anchor | 30, 80 | Sweeps the road, save for one gap |
| The Mole | 40, 90 | Charges through a strip, and calls walkers |
| The Snowplough | 50, 100 | Clears half of the road, then the other |

## Campaign

- One hundred levels, unlocked in order, in five settings of twenty: suburban motorway, industrial zone, suspension bridge, tunnel, snowbound city. A setting never changes the rules.
- One to three stars, according to the survivors brought home compared with the simulated player. They unlock nothing, and their thresholds do not follow the upgrades.
- A first win pays in full, a win again a quarter, and a loss in proportion to the distance covered.
- Four upgrades of ten steps each: starting survivors, damage, rate of fire, coins. Buying everything costs about what the whole campaign pays. No level requires any.

## Levels

- JSON files in `src/content/levels`, checked by a `zod` schema. `npm run levels` writes them, and leaves alone the ones that hold `"locked": true`. See [ADR 0001](adr/0001-levels-are-generated-then-frozen.md).
- Two simulated players, both without upgrades. The **steady** one reacts in 200 ms and must win every level: the tests check it. The **clumsy** one reacts in 400 ms, steers imprecisely and often picks the wrong gate: its share of wins measures the difficulty, from about 100% at the start to about 20% at the end, with a peak at each boss. From level 25 on, a squad without upgrades that never leaves its lane loses.
- In development, `?level=42&at=120` starts a level at a distance, and `&pilot` lets the steady player play it.

## Technique

- `src/sim` is pure, deterministic, 60 steps per second, and knows nothing about Three.js. The game and the simulated players run the same code.
- Portrait first: the reference screen is the iPhone SE (375 × 667). Perspective camera behind the squad.
- 60 images per second on a 2020 iPhone with 200 survivors and 300 zombies. Characters are instanced and animated on the GPU. A struggling device loses shadows and resolution, never characters.
- First load under 3 MB. Installs as an app and plays offline. French and English.
- Models are built by code, about 300 triangles each, in a bright toy style. Zombies burst into green chunks: no blood.
- Sound effects are synthesized. No music in the first version. Vibrations where the device has them.
- The game pauses when it leaves the foreground and resumes after a countdown of three seconds. Progress stays on the device; a level left midway starts over.
- Sentry runs only when `VITE_SENTRY_DSN` is set.
