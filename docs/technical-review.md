# Technical review

## Current implementation

- Five playable games and a separate Alphabet Practice area; catalogue facets are driven by database metadata.
- Shared CSS tokens, typography, UI controls and reusable paper-themed setup components preserve individual game themes.
- Route-scoped transient game sessions reset on fresh entry; returning to edit a teacher challenge preserves the draft within its session.
- House Explorer includes shuffled item order, responsive furniture placement, keyboard-visible SVG-aligned room controls and independent room pronunciation. Who Is It? includes character inspection and compact mobile controls. Alphabet Practice supports pronunciation speed and playback controls.
- House Explorer and Who Is It? use shared image handling with a restricted public Storage optimizer pattern and fallback. No measured performance improvement is claimed.
- The obsolete `components/HousePartsGame.tsx` and eight unused empty modules were removed in the local cleanup. The development diagnostic route `/test-supabase` is absent from the production build route list.

## Phase 0 closure — 15 December 2026

The owner verified the standard production build in macOS Terminal and confirmed the production domain and source revision in Vercel. See [development status](DEVELOPMENT_STATUS.md) for timings, commit evidence and the earlier Codex failures. The deployment succeeded. The warnings for the subsequent Phase 0.5 deployment are recorded under [follow-up work](#follow-up-work).

## Local verification — 13 December 2026

The developer reran the following checks after the mobile Hangman font, local-network session ID and font preloading fixes, using Node.js 24.24.0 (npm 11.21.3, Next.js 16.4.6):

| Check | Result |
| --- | --- |
| `npx next typegen` | Passed |
| `npm run typecheck` | Passed |
| `npm run lint` | No errors or warnings |
| `npm test` | 45 passed; 0 failed, skipped or cancelled |
| `npm run build` | Passed; 15/15 static generation steps |
| `git diff --check` | No output |

The module-type warnings seen in earlier runs are no longer present following the ESM configuration change. `.nvmrc` specifies 24 and `package.json` specifies `engines.node` as `24.x`. GitHub Actions already uses Node.js 24. The Vercel production deployment of commit `ae77722` was marked Ready on 12 December 2026, and the build log confirmed the switch from Node.js 26.x to 24.x. GitHub Actions CI #8 passed for the same commit. These observations confirm the deployment and CI status, not every live runtime interaction.

The developer approved the responsive game designs and final House Explorer keyboard focus appearance. Individual feature notes document earlier isolated browser checks; those fixture-based checks are not equivalent to a full live browser suite. The latest local build supersedes older build-pending notes for the assembled source, but does not establish full browser compatibility, image delivery performance or accessibility conformance.

## Mobile Hangman and local-network compatibility — 12–13 December 2026

- Hangman mobile keyboard and revealed word letters prefer Apple Chancery, with a bundled Charm Bold web font as a fallback and a final serif fallback. `next/font/google` provides the web font. The CSS applies below 768 CSS pixels and preserves the notebook theme and existing desktop styling. The font faces are similar, not guaranteed to be visually identical across devices.
- `app/games/hangman/layout.tsx` now defines the Charm Bold fallback with `next/font/google`, `preload: true` and `display: "block"`. The shared Hangman route layout makes the font available from the setup page rather than first requesting it during gameplay. Its `contents` wrapper passes the CSS font variable to descendants without adding a visual layout box. The existing font stack and game design are retained. The change is intended to reduce visible fallback-font swapping; very slow or failed font loads can still result in fallback rendering.
- Hangman, Sentence Scramble and Number Balloons use `lib/game-session-id.ts` for transient launch identifiers. It prefers `crypto.randomUUID()` when available and uses cryptographically random bytes from `crypto.getRandomValues()` to construct a UUID v4 when the native method is unavailable (for example, on a local HTTP connection). These identifiers are not authentication tokens. Three new regression tests cover native UUID generation, fallback version/variant bits and valid distinct fallback IDs.
- Manual checks on an iPhone 17 Pro showed the intended keyboard appearance and working Hangman Solo controls in Safari and Chrome. A subsequent local production-mode Chrome check showed the desired design without a visible error overlay. After the preloading change, the developer reported that the brief visible font change no longer occurred in the local test. No controlled slow-network or cold-cache comparison was recorded. These checks do not establish full Teacher Mode coverage, all game flows, or behaviour on other devices.
- During local development, Chrome on iOS displayed a React hydration attribute mismatch on the root HTML element involving `__gcrremoteframetoken`. The observed attribute is consistent with browser-injected metadata. No corresponding visible error was reported in the Safari check. No hydration warning suppression was added; the absence of a development overlay in production does not prove that the underlying mismatch is gone.
- A temporary local development origin allowance was removed before committing. Local HTTP support is for development and testing; production should continue to use HTTPS.

The local verification table above reflects the assembled changes (45 tests). The source fixes are recorded in commits `9d3ceab`, `733db4d` and `d749806`. See [development status](DEVELOPMENT_STATUS.md) for subsequent verification of the branch, CI and deployment.

## Database access review

Database metadata and live anonymous read results were reviewed on 12 December 2026. Public content is readable and direct player history access is denied. Both client roles lack table/column write privileges. Storage and event-trigger configuration were reviewed. See [database access review](database-access-review.md) for the full scope and limitations.

## Follow-up work

- The Sentence Scramble and Who Is It? desktop gameplay previews and eleven mobile screenshots were refreshed from application captures on 12 December 2026, including the Who Is It? character preview dialog. Other desktop previews were retained; update those if later changes make them misleading.
- Extend the published site checks to session cleanup, audio, image delivery and complete gameplay.
- Repeat Hangman Solo and Teacher flows on physical iOS devices over HTTPS; check remaining game flows and investigate any reproducible hydration mismatch without globally suppressing warnings.
- Revisit ESLint 10 when the import, React and JSX accessibility plugins declare compatible peer dependencies. A strict dry-run installation was blocked; ESLint 9.39.5 is retained temporarily.
- **Low priority — npm compatibility.** The owner confirmed two identical warnings on Vercel at `b730172`, once during dependency installation and once during `npm run build`. Both steps passed without observed regression. This did not block Phase 0.5 closure. Trace the configuration source before the next major npm upgrade. Its origin remains unconfirmed. Avoid changing npm, dependencies or Vercel settings solely to silence the warning.

  > npm warn Unknown env config "cache-dir". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

- Extend automated coverage for complete gameplay, restart, teacher flows, keyboard interactions and responsive layouts. Verify physical devices and Safari, and review accessibility beyond the current focused improvements.
- Review asset ownership and licensing before public distribution. No license is assumed or assigned here.
- Review catalogue descriptions and public content fields before expanding the application.
- Before enabling accounts or profiles, implement and test per-user authorization. Live write denial, authenticated API sessions and a comprehensive security audit remain outside the completed review.
