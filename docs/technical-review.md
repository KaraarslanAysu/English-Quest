# Technical review

## Current implementation

- Five playable games and a separate Alphabet Practice area; catalogue facets are driven by database metadata.
- Shared CSS tokens, typography, UI controls and reusable paper-themed setup components preserve individual game themes.
- Route-scoped transient game sessions reset on fresh entry; returning to edit a teacher challenge preserves the draft within its session.
- House Explorer includes shuffled item order, responsive furniture placement, keyboard-visible SVG-aligned room controls and independent room pronunciation. Who Is It? includes character inspection and compact mobile controls. Alphabet Practice supports pronunciation speed and playback controls.
- House Explorer and Who Is It? use shared image handling with a restricted public Storage optimizer pattern and fallback. No measured performance improvement is claimed.
- The obsolete `components/HousePartsGame.tsx` and eight unused empty modules were removed in the local cleanup. The development diagnostic route `/test-supabase` is absent from the production build route list.

## Local verification — 12 December 2026

The developer ran the following checks after the responsive and accessibility refinements and the switch to Node.js 24.24.0 (npm 11.21.3, Next.js 16.4.6):

| Check | Result |
| --- | --- |
| `npx next typegen` | Passed |
| `npm run typecheck` | Passed |
| `npm run lint` | No errors or warnings |
| `npm test` | 42 passed; 0 failed, skipped or cancelled |
| `npm run build` | Passed; 15/15 static generation steps |
| `git diff --check` | No output |

The module-type warnings seen in earlier runs are no longer present following the ESM configuration change. `.nvmrc` specifies 24 and `package.json` specifies `engines.node` as `24.x`. GitHub Actions already uses Node.js 24. The Vercel production deployment of commit `ae77722` was marked Ready on 12 December 2026, and the build log confirmed the switch from Node.js 26.x to 24.x. GitHub Actions CI #8 passed for the same commit. These observations confirm the deployment and CI status, not every live runtime interaction.

The developer approved the responsive game designs and final House Explorer keyboard focus appearance. Individual feature notes document earlier isolated browser checks; those fixture-based checks are not equivalent to a full live browser suite. The latest local build supersedes older build-pending notes for the assembled source, but does not establish full browser compatibility, image delivery performance or accessibility conformance.

## Database access review

Database metadata and live anonymous read results were reviewed on 12 December 2026. Public content is readable and direct player history access is denied. Both client roles lack table/column write privileges. Storage and event-trigger configuration were reviewed. See [database access review](database-access-review.md) for the full scope and limitations.

## Follow-up work

- The Sentence Scramble and Who Is It? desktop gameplay previews and eleven mobile screenshots were refreshed from application captures on 12 December 2026, including the Who Is It? character preview dialog. Other desktop previews were retained; update those if later changes make them misleading.
- Smoke-test direct route entry, browser Back, session cleanup, audio, image delivery and gameplay on the published version.
- Extend automated coverage for complete gameplay, restart, teacher flows, keyboard interactions and responsive layouts. Verify physical devices and Safari, and review accessibility beyond the current focused improvements.
- Review asset ownership and licensing before public distribution. No license is assumed or assigned here.
- Supply a complete initial schema and safe seed dataset for reproducible setup; the current migrations are incremental. Review catalogue descriptions and public content fields before expanding the application.
- Before enabling accounts or personal progress, implement and test per-user authorization. Live write denial, authenticated API sessions and a comprehensive security audit remain outside the completed review.
