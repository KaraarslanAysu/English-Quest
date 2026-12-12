# Code quality and keyboard access

- House Explorer item controls support Enter and Space through the existing click handlers. Room controls use native buttons aligned with the SVG artwork; see [House Explorer responsive controls](house-explorer-responsive.md). Placed items are removed from the tab sequence and exposed as disabled; keyboard focus is visible without changing pointer layout. Drag-and-drop and touch interactions are unchanged.
- Teacher Mode labels are explicitly associated with their inputs in Hangman and Sentence Scramble.
- Sentence Scramble uses game-specific progress classes. Unused generic progress rules were removed from the House Explorer stylesheet; the active House Explorer progress indicator retains its styles and exposes its value to assistive technology.
- House artwork annotations use English. The SVG geometry and the string replacement anchors are preserved.
- The Who Is It? character query requests only the columns already used by its mapper. No database schema, permissions or game rules are changed.

Validation: run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` in the configured project. Manually check keyboard item selection and room activation, Teacher Mode field labels, progress indicators after navigating between games, and character loading against the configured database. These changes do not constitute a complete accessibility audit.


Subsequent local verification on 12 December 2026 passed TypeScript, ESLint, all 42 regression tests and the production build. These checks do not replace manual accessibility and assistive-technology testing.
