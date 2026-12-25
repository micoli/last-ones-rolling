# Levels are generated, then frozen, and proved by a simulated player

The game ships with 200 levels. A script generates them from a difficulty curve and writes them as data files that are committed and can be edited by hand; pivotal levels of the first hundred (tutorials, bosses) are written by hand from the start. The game itself never generates a level.

A simulated player must win every level in CI, so a change of the rules or of a number that breaks a level is caught at once. This proves that a level is possible, not that it is fun: playing by hand is still needed to judge that.

## Considered Options

- **All by hand**: best levels, but a hundred of them must be tuned again whenever the balance changes.
- **Generated when loaded**: no files to keep, but a level could neither be retouched nor stay the same after a change to the generator.

## Consequences

Running the script again must never overwrite a level that was edited by hand.
