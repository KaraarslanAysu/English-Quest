<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:englishquest-design-system -->
## EnglishQuest design system

- Review `docs/design-system.md`, `styles/tokens.css` and relevant shared styles before writing new UI.
- Reuse design tokens and `eq-*` classes for common typography, colours, controls, cards, forms and layout. Load shared CSS through `app/globals.css`.
- Scope game-specific styles to the relevant game; preserve existing visuals, special fonts, animations and mechanics unless changes are requested.
- Verify responsive layout, keyboard focus and reduced-motion behaviour when changing UI. Report any checks that could not be run.
<!-- END:englishquest-design-system -->

<!-- BEGIN:englishquest-shared-components -->
## Shared React components

- Review `docs/shared-game-components.md` and `components/game/` before introducing a new abstraction.
- Pass state and callbacks through props. Keep game-specific rules, scoring, timing, navigation and visual identity in their respective modules.
- Reuse components only where behaviour genuinely matches. Test existing and updated behaviour before replacing implementations.
<!-- END:englishquest-shared-components -->

## Engineering and repository standards

- Write concise, professional English source comments and technical documentation. Explain non-obvious intent and constraints rather than restating the code.
- Use meaningful identifiers, type-safe interfaces and small, focused modules. Avoid unnecessary duplication and speculative abstractions.
- Preserve working functionality and approved visual designs. Review dependencies before changing code or database schemas.
- Keep secrets out of source control. Use `.env.example` for public configuration placeholders, and record database changes as migrations.
- Prefer focused Conventional Commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) describing actual changes. Do not manufacture history or claim unverified results.
- Run relevant type, lint and regression checks. State limitations and distinguish planned features from implemented ones.

## Documentation Maintenance

- Keep the README accurate and consistent with the current implementation.
- Update the README when significant features, architecture, dependencies, installation steps, or security requirements change.
- Update relevant technical documentation whenever documented implementation details change.
- Update screenshots when major visual changes are introduced.
- Keep planned features clearly separated from implemented features.
- Never claim unimplemented functionality or unverified test results.
- Minor bug fixes, internal refactoring, and small styling changes do not require README updates unless they affect documented behaviour.
- Use professional English throughout all documentation.
- Review documentation accuracy before completing a development task.
- Include relevant documentation updates in the same commit as the associated feature whenever practical.
- Never include credentials, private keys, or sensitive configuration values in documentation.
