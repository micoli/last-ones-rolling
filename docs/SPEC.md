# Specification

The vocabulary is in [GLOSSARY.md](../GLOSSARY.md). The numbers live in `src/content/rules.ts`; this document gives the rules, not every value.

## Scope

A solo lane shooter in the browser, inspired by the "gates and crates" genre. No server of our own, account, purchase, advertising, audience measurement or waiting time. Nothing is taken from another game but the mechanics: names, texts, characters and visuals are our own.

## Playing a level

- The squad runs forward by itself along a finite route. The player only steers sideways: drag anywhere, or use the arrow keys. It fires straight ahead by itself.
- The number of survivors is the only health. At zero the level is lost, as it is against a roadblock; it is won when the squad crosses the finish line, or when the boss falls. The survivors left then turn round and jump for joy before the result shows.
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

### Vehicles

- From level 101 on, some crates hold a truck. The squad climbs in and goes on firing its weapon.
- The truck shows its hit points. Zombies, shots, traps and crates wear it down instead of killing survivors, and it crushes what it hits. Gates still apply to the survivors.
- At zero it breaks, and the squad goes on by foot without a loss. It stays behind when a boss waits.

### Traps

From level 81 on. They lie on the road, always in sight, cannot be destroyed, and always leave a third of the road free.

- **Spikes** kill every survivor who steps on them.
- A **mine** goes off once, and hurts zombies as well.

### Roadblocks

From level 101 on. A roadblock spans the whole route and shows its hit points: the squad destroys it before reaching it, or the level is lost, truck or not. Nothing hides it, zombies wait behind it, and a careful squad has 40% of firepower to spare.

### Zombies

| Zombie | First level | Character |
| --- | --- | --- |
| Walker | 1 | Slow; dies killing one survivor |
| Runner | 11 | Fast and fragile |
| Brute | 21 | Many hit points; dies killing five survivors |
| Bloater | 31 | Explodes when it dies, among zombies or survivors |
| Spitter | 41 | Keeps its distance and spits |
| Gunner | 81 | Stops, shows its line of fire for a second, then fires a burst along it |

### Bosses

One closes every tenth level. The squad stops in front of it. Its attacks are drawn on the ground before they land, and are dodged sideways. In each hundred levels, five bosses close the first five tens, and return stronger in the last five.

| Boss | Levels | Attacks |
| --- | --- | --- |
| The Tow Man | 10, 60 | Drops its hook along a strip |
| The Boilerman | 20, 70 | Throws three pools of slag |
| The Anchor | 30, 80 | Sweeps the road, save for one gap |
| The Mole | 40, 90 | Charges through a strip, and calls walkers |
| The Snowplough | 50, 100 | Clears half of the road, then the other |
| The Driller | 110, 160 | Bores where the squad stands, then where it flees |
| The Crane Operator | 120, 170 | Drops containers on all but one side, then on that side |
| The Logger | 130, 180 | Rolls three logs, one third of the road after the other |
| The Sergeant | 140, 190 | Fires at the squad, and calls gunners |
| The Wrecker | 150, 200 | Swings a ball at the middle, then along a side |

Past level 200, the ten bosses take turns, in an order that shifts at each cycle. They are stronger in the second half of a cycle.

## Campaign

- 2,307 levels, unlocked in order, in ten settings of twenty that come back every two hundred levels: suburban motorway, industrial zone, suspension bridge, tunnel, snowbound city, desert, harbour, jungle, military base, ruined city. A setting never changes the rules.
- Past level 200, each hundred is a cycle: it starts with shorter, easier levels, and ends as hard as level 200. Each ten of a cycle has a theme, which favours some zombies, weapons and obstacles. The last cycle runs from 2201 to 2307.
- The browser loads the levels by the hundred, and keeps them all for playing offline.
- One to three stars, according to the survivors brought home compared with the simulated player. They unlock nothing, and their thresholds do not follow the upgrades.
- A win pays more at each level up to the two hundredth, and the same from then on.
- A first win pays in full, a win again a quarter, and a loss in proportion to the distance covered.
- Four upgrades of ten steps each: starting survivors, damage, rate of fire, coins. Buying everything costs about what the first hundred levels pay. No level requires any at the easiest difficulty.

### Difficulties

| Difficulty | Hit points, numbers and kills of zombies | Coins of a win |
| --- | --- | --- |
| Easy | × 1 | × 1 |
| Medium | × 1.15 | × 1.5 |
| Hard | × 1.3 | × 2 |
| Inferno | × 1.5 | × 3 |

- Chosen on the home page or above the list of levels, and remembered. Gates, crates, traps and roadblocks stay the same.
- Each difficulty has its own progress: levels unlocked and stars. Coins, upgrades and outfits are shared, and a level pays in full only once, whatever the difficulty.
- Each difficulty has its own atmosphere, in every setting: the harder, the redder the sky and the darker the zombies, which stay greenish. The view reaches as far. Its name shows during the level, and the level behind the home page is played at the chosen difficulty.
- Beyond 300 zombies in sight, the additional ones become hit points of the others.
- See [ADR 0003](adr/0003-only-the-easiest-difficulty-is-won-without-upgrades.md).

### Outfits

- thyfha4Joan, an adventurer in a white tank top and black shorts, with long brown hair (50,000 coins), sold as she is: no choice of gender or colours.
- Three models of soldiers, sold in the workshop: infantry (10,000 coins), paratrooper (15,000), special forces (20,000). Each is customised by gender and by the colours of the skin, the jacket, the trousers and the helmet.
- Trying on is free. Each outfit bought costs the full price of its model, cannot be altered or sold afterwards, and joins the wardrobe, where changing is free. The same outfit is never sold twice.
- The whole squad wears the same one. Outfits never change the rules, and no colour comes close to the green of the zombies.

### Leaderboard

- Off until the player turns it on in the settings and chooses a nickname of at most 16 characters. Until then nothing is sent, and the network code is not run.
- One ranking for each difficulty: total of stars, then levels won. A player without a star is not ranked.
- Once the player has joined, the home page shows the three best players of the chosen difficulty, plus the player themselves when ranked further down. On a screen too short for them, only the link to the leaderboard remains.
- No server holds it. Each device keeps the 100 best players of each difficulty, plus its own player, and exchanges them with every player it meets. See [ADR 0004](adr/0004-every-player-keeps-the-leaderboard.md).
- Leaving stops the exchanges; the copies held by other players stay. It can still be read offline.

## Levels

- JSON files in `src/content/levels`, checked by a `zod` schema. `npm run levels` writes them, and leaves alone the ones that hold `"locked": true`. See [ADR 0001](adr/0001-levels-are-generated-then-frozen.md).
- Two simulated players, both without upgrades. The **steady** one reacts in 200 ms and must win every level: the tests check it. The **clumsy** one reacts in 400 ms, steers imprecisely and often picks the wrong gate: its share of wins measures the difficulty, from about 100% at the start to about 20% at the end, with a peak at each boss. It starts again from about 60% at level 101, down to about 15% at level 200. From level 25 on, a squad without upgrades that never leaves its lane loses.
- A third simulated player, the **explorer**, owns every upgrade and tries other gates now and then: it must win every level at each of the harder difficulties.
- In development, `?level=42&at=120` starts a level at a distance, and `&pilot` lets the steady player play it.

## Technique

- `src/sim` is pure, deterministic, 60 steps per second, and knows nothing about Three.js. The game and the simulated players run the same code.
- Portrait first: the reference screen is the iPhone SE (375 × 667). Perspective camera behind the squad.
- 60 images per second on a 2020 iPhone with 200 survivors and 300 zombies. Characters are instanced and animated on the GPU. A struggling device loses shadows and resolution, never characters.
- First load under 3 MB. Installs as an app and plays offline. French and English.
- Models are built by code, about 300 triangles each, in a bright toy style. Zombies burst into green chunks: no blood.
- Sound effects are synthesized. No music in the first version. Vibrations where the device has them.
- The game pauses when it leaves the foreground and resumes after a countdown of three seconds. Progress stays on the device; a level left midway starts over.
- Sentry runs only when `VITE_SENTRY_DSN` is set. Besides errors, it counts the levels started (`level.started`) and won (`level.won`), each with its `level` and `difficulty`. Starting over counts as a new start; the simulated player of the home page does not count.
