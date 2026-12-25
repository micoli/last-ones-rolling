# Only the easiest difficulty is won without upgrades

Every level has a single file, and the three harder difficulties are computed from it: more zombies, with more hit points, that kill more. Easy is the game as it was calibrated, and keeps its promise that no level requires an upgrade. The others only promise that a player who owns every upgrade, and tries other gates after a defeat, ends up winning. CI proves both.

The hardest multiplier is 1.5 because, at 1.6, some of the levels that existed before difficulties did could no longer be won, and we did not want to generate them again. The two others (1.15 and 1.3) are spread below it.

## Considered Options

- **A file for each difficulty**: finer balance, but four times as many levels to generate, check and download.
- **No upgrade needed at any difficulty**: the multipliers would have been too small to be felt.

## Consequences

A change to the multipliers or to the upgrades can make an old level impossible at the hardest difficulty. `npm run difficulty` shows how many tries each level takes.
