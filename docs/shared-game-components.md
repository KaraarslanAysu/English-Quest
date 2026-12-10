# Shared game components

`components/game/PaperGameStart.tsx` provides the paper-themed setup screen used by Hangman and Sentence Scramble. It accepts game-specific content, difficulty state, callbacks and illustrations through props. `PaperDifficultySelector.tsx` provides the controlled Easy/Medium/Hard selector and preserves the existing accessibility and level labels.

The individual `StartPage.tsx` modules own difficulty state and navigation. The shared components do not own scoring, game rules or data fetching. Styles are provided by `styles/game-shell.css` and existing Tailwind utilities.

Reuse this setup only where the design and interaction model fit. Do not force different difficulty systems or mechanics into a shared abstraction. Extract smaller presentation components when appropriate.

Run `npm test` for static HTML regression snapshots and mocked difficulty/navigation checks. Snapshot changes after React or markup updates require intentional review. Browser interaction and complete gameplay testing remain separate checks.
