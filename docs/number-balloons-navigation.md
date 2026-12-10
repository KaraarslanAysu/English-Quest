# Number Balloons Navigation

The game uses two Next.js App Router pages. `/games/number-balloons` is the setup page; `/games/number-balloons/play` is the gameplay page. The shared route layout preserves the existing background and game styles.

## Navigation contract

- Opening Number Balloons from the catalogue shows setup, not an earlier round.
- Start Game creates a new play history entry. Difficulty and number range are validated and transferred as URL parameters. The setup history entry records the selected settings.
- Back to Setup returns to that setup entry for a launch made in the current client session. A direct gameplay link or reloaded gameplay page uses an explicit setup route with the selected settings instead.
- Browser Back from a game launched through setup returns to setup. Back to Home on setup leads to the catalogue homepage.
- Gameplay state is transient. Leaving the play route cancels pending pop timers, and React Activity cleanup invalidates the round so returning to a cached play page starts a fresh game. The existing balloon and speech effects also clean up on departure.
- Direct route parameters with invalid ranges fall back to the default range; invalid difficulty values fall back to Easy. Range inputs must use safe integers with `0 <= min < max`.

## Verification

The navigation helper regression tests run with `npm test`. The route components should also be checked in a running Next.js production build: choose each difficulty, use custom ranges, navigate back using both the in-game button and browser controls, re-enter from the catalogue, and verify that score and mistakes start at zero. Verify Hard mode audio and mobile layout separately. No changes to the scoring, balloon generation intervals, animation speeds, or database configuration are required.
