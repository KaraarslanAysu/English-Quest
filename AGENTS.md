<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## EnglishQuest working agreement

Use these authoritative references before planning changes. Follow the approved vision and roadmap over conflicting historical notes.

- [Product vision](docs/PRODUCT_VISION.md) and [roadmap](docs/ROADMAP.md) define scope. Preserve free guest play and existing Teacher Mode. Obtain approval before starting any future phase or unrelated feature.
- [Architecture](docs/ARCHITECTURE.md), [design system](docs/design-system.md) and [development status](docs/DEVELOPMENT_STATUS.md) define implementation boundaries, visual standards and verification gaps.

Use project documentation as the source of truth. Avoid repeating established decisions or completed verification. Inspect Git status and relevant files, preserve user edits, and make routine technical decisions independently within approved scope. Implement, test, fix and document approved work without approval for each routine step. Create focused local Conventional Commits for approved implementation work.

Discuss work and report results in Turkish. Keep routine reports under 200 words and include material risks, failures and unresolved decisions. Do not run independent agents concurrently on the same files.

Pause for material architecture changes, unresolved security concerns, external provider configuration, destructive operations or production changes. Obtain explicit owner approval before changing approved UI, adding or upgrading dependencies, changing schemas or security policies, switching branches, pushing or deploying. Justify dependency upgrades.

## Development priorities

- Build a professional portfolio project with enjoyable, polished English games and a small genuine user base. Near-term work prioritises playable improvements, visual quality, security and maintainability. Monetisation remains a long-term option. Obtain explicit owner approval before introducing paid services or recurring costs.
- Keep the approved roadmap and implement it incrementally as features deliver practical value. New standalone games can ship throughout the roadmap, alongside improvements to existing games. Keep unimplemented features disabled or clearly marked Coming soon.
- Build extensible foundations around concrete needs. Avoid premature infrastructure, speculative abstractions, unnecessary dependencies and repetitive planning or documentation. Make routine decisions autonomously within approved scope. Preserve security, data integrity, accessibility, approved game designs and original assets. Keep reports concise and rerun checks relevant to the change.

<!-- BEGIN:englishquest-design-system -->
## EnglishQuest design system

- Review `docs/design-system.md`, `styles/tokens.css` and relevant shared styles before writing new UI.
- Alphabet Practice page is the canonical visual and structural reference for future Practice pages. All new Practice pages must reuse shared Practice layout and shared card styles. Load the shared Practice stylesheet, presentation and card components for every new topic. Compose topic visuals inside the shared Explore and quiz cards. Match Alphabet’s computed typography, controls, banners, surfaces and responsive structure. Use the shared Alphabet lavender tokens for Practice brand elements and topic tokens for learning surfaces. Check text contrast and verify both modes at identical viewport dimensions and zoom. Preserve Alphabet and existing topic content.
- Reuse design tokens and `eq-*` classes for common typography, colours, controls, cards, forms and layout. Load shared CSS through `app/globals.css`.
- Scope game-specific styles to the relevant game; preserve existing visuals, special fonts, animations and mechanics unless changes are requested.
- Verify responsive layout, keyboard focus and reduced-motion behaviour when changing UI. Report any checks that could not be run.
<!-- END:englishquest-design-system -->

<!-- BEGIN:englishquest-shared-components -->
## Shared React components

- Follow the [standard for new games](docs/shared-game-components.md#standard-for-new-games). Refine existing games as part of related feature work.
- Review `docs/shared-game-components.md` and `components/game/` before introducing a new abstraction.
- Pass state and callbacks through props. Keep game-specific rules, scoring, timing, navigation and visual identity in their respective modules.
- Reuse components only where behaviour genuinely matches. Test existing and updated behaviour before replacing implementations.
<!-- END:englishquest-shared-components -->

## Security

- Preserve Supabase RLS and least privilege. Never disable policies to fix access errors. Enforce authorization server-side, distrust client roles and scores, and keep opponents’ private state inaccessible.
- Keep secrets out of client code, logs and public files. Keep payment secrets server-side. Never print environment values or credentials. Follow the child privacy restrictions in the product vision.

## Database migrations

- Follow [database ownership and permissions](docs/database-access-review.md#production-defaults-and-local-hardening). Confirm the application owner exists on the approved target before using `SET LOCAL ROLE eq_app_owner` in a transaction. Never silently fall back to postgres.
- Enable RLS explicitly on new application tables. Specify policies and least-privilege grants for tables, sequences and functions, including PUBLIC EXECUTE revocation. Test allowed and denied access. Keep platform objects and production history out of local setup.

## Engineering and repository standards

- Use Next.js App Router, React, TypeScript, Node.js 24 and npm. Follow local conventions, reuse utilities and avoid unnecessary dependencies, abstractions, `any` or unsafe casts to silence type errors.
- Write concise, professional English source comments and technical documentation. Explain non-obvious intent and constraints rather than restating the code.
- Use meaningful identifiers, type-safe interfaces and small, focused modules. Avoid unnecessary duplication and speculative abstractions.
- Preserve working functionality and approved visual designs. Review dependencies before changing code or database schemas.
- Keep secrets out of source control. Use `.env.example` for public configuration placeholders, and record database changes as migrations.
- Use focused English Conventional Commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) describing actual changes. Do not manufacture history or claim unverified results.
- Run relevant type, lint and regression checks. State limitations and distinguish planned features from implemented ones.

## Validation

Run focused tests during implementation. Before completing a feature, run the full sequence below. If nvm is unavailable, locate installed Node.js 24 without changing global shell configuration. For documentation alone, check accuracy, links, whitespace and Git status. Distinguish historical evidence from checks run now, including browser, device, security, database and deployment checks.

```sh
nvm use
npx next typegen
npm run typecheck
npm run lint
npm run test
npm run build
git diff --check
git status --short
```

## Documentation maintenance

- Review accuracy before finishing. Update technical notes when documented behaviour changes and screenshots after major visual changes. Separate plans from implemented features.
- Keep the README current for significant feature, architecture, dependency, installation or security changes. Minor fixes, refactoring and styling only need README edits if documented behaviour changes.
- Include documentation with the associated feature in the same approved commit where practical. Exclude credentials, private keys, personal information and confidential configuration.
