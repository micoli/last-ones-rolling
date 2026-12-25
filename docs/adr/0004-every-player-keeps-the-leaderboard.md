# Every player keeps the leaderboard

The game has no server, and we want a leaderboard that survives when nobody is connected. So each device stores its own copy of the best players, and two players who meet over WebRTC (Trystero) send each other all they hold. The newest entry of a player wins, whatever the order of arrival.

Since entries travel through other players, each one is signed with a key created on the device of its player: nobody can alter the entry of someone else. We did not use a host, as in `p2p-game`, because no player has a reason to be in charge, nor the user state of Trystero, which disappears with its player.

## Consequences

- Copies differ until players meet; an entry held only by absent players is not seen.
- Nothing stops a player from lying about their own stars, or from creating many players to fill the ranking. Only impossible totals are refused.
- An entry cannot be withdrawn from the devices of others. The settings say so before the player joins.
- Clearing the data of the site loses the key: the player comes back as someone else, next to their old entry.
