# Shared game components

## Standard for new games

- Give each game a stable, unique catalogue `slug` and link its catalogue entry to the canonical route. Keep routes thin and game code and styles scoped to the game.
- Define typed content and settings at the game boundary. Load and validate inputs before play so future collections can supply compatible content without changing the rules. Keep rules, scoring, timing, round state and results game-owned. Make scoring and answer checks easy to test.
- Reuse existing controls, design tokens and media helpers where the behaviour fits. Keep public content and guest play accessible. Use existing server-side authorization and RLS for private data. Preserve existing Teacher Mode flows.
- Reset transient state on fresh entry and clean up timers and audio on exit. Verify the catalogue link, guest play, a complete round, results, restart, Back and re-entry. Check responsive layout, keyboard access and reduced motion where applicable.

New standalone games can proceed under this standard without additional architecture preparation. Improve existing games as part of related work. Defer shared content adapters, multiplayer and persistent results until an approved feature needs them. Avoid universal engines, unused abstractions and unnecessary dependencies.

## Existing shared components

`components/game/PaperGameStart.tsx` provides the paper-themed setup screen used by Hangman and Sentence Scramble. It accepts game-specific content, difficulty state, callbacks and illustrations through props. `PaperDifficultySelector.tsx` provides the controlled Easy/Medium/Hard selector and preserves the existing accessibility and level labels.

The individual `StartPage.tsx` modules own difficulty state and navigation. The shared components do not own scoring, game rules or data fetching. Styles are provided by `styles/game-shell.css` and existing Tailwind utilities.

Reuse this setup only where the design and interaction model fit. Do not force different difficulty systems or mechanics into a shared abstraction. Extract smaller presentation components when appropriate.

Run `npm test` for static HTML regression snapshots and mocked difficulty/navigation checks. Snapshot changes after React or markup updates require intentional review. Browser interaction and complete gameplay testing remain separate checks.
