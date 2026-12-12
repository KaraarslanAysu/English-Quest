# Game session lifecycle

Next.js Cache Components preserve inactive routes using React Activity. A preserved gameplay route must not expose the previous round when the learner returns. `GameSessionBoundary` uses a keyed fragment and layout-effect cleanup to discard transient child state on route exit. It introduces no DOM element, changes no URL and leaves the application cache configuration enabled.

## Policy

- Fresh catalogue entries start a new round or a default setup screen. Partial progress, scores, guesses, temporary messages and result dialogs are not saved across visits.
- House Explorer, Who Is It?, Alphabet Practice, Hangman Solo and Sentence Scramble Solo use the shared round boundary. Number Balloons already clears its round and timers on route exit and starts each launch with a new identifier.
- The three difficulty/setup pages preserve their settings on browser Back from gameplay. Fresh push/replace navigation receives a new route identity (`useRouter().bfcacheId`), rather than reusing the previous setup state. Number Balloons retains its existing URL-based range and difficulty handling.
- Hangman Teacher Mode already resets its draft when the route is hidden. Sentence Scramble Teacher Mode uses the shared round boundary while retaining the existing session and play identifiers for in-route navigation. Returning from a teacher challenge to edit the same draft is not a new game entry.
- Alphabet's internal Explore / Listen & Find navigation remains independent of route exit. Its existing audio cleanup cancels active playback on exit. House Explorer cancels active speech synthesis when leaving its page.
- Resizing, rotating, opening a hint or checking an answer does not start a new session. Restart and Play Again retain their existing game-specific rules.

This policy deliberately resets transient game state, not the catalogue, database, account information or user data. No CSS, scoring rules, artwork or database configuration is changed.

## Verification

`npm test` includes boundary lifecycle regression checks alongside the existing navigation and gameplay unit tests. Verify on a running application: start each game, make progress, navigate back to the catalogue, enter again without reloading, and confirm a fresh game. Repeat after a result dialog, after an incorrect answer, and on browser Back/Forward. Verify teacher draft preservation during in-game Back, fresh drafts after leaving teacher mode, setup selections on Back, and active progress after changing viewport dimensions. The isolated lifecycle tests do not replace real Next.js browser integration checks.
