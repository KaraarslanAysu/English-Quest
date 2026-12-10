# Technical review

## Verified in the source snapshot

- Five playable game routes and an alphabet activity; catalogue metadata is database-driven.
- Central CSS entry point, tokens, shared component styles and two shared game setup screens.
- Local database client configuration is read from environment variables; the supplied archive contained no `.env` files.
- The catalogue migration is now included in the repository. It does not represent a full database schema.

## Subsequent local verification

- The latest reported application checks passed: TypeScript, 16 regression tests and production build. ESLint reported no errors and six warnings; the test runner also reported a module-type warning.
- Database metadata confirmed RLS on all five current public tables. The read-only privileges migration was applied and the reported grants for `anon` and `authenticated` were reduced to SELECT on the four public content tables. The reviewed Storage policies did not grant public writes. These checks are not a full security audit or API-level authorization test.
- The diagnostic route `/test-supabase` was removed and is absent from the subsequent production build route list.
- The README now uses current application screenshots supplied during development.

## Follow-up work

- Test authorization through the public API, including denial of unauthorized anonymous writes. Review public content exposure and supply a complete schema and safe seed dataset for reproducible setup.
- `components/HousePartsGame.tsx` has no discovered route import; the active route uses `games/house-parts/HousePartGame.tsx`. Review whether the legacy component can be removed before deleting it.
- Review Sentence Scramble's solo and teacher return routes: both reference `/sentence-scramble`, whereas the current route is `/games/sentence-scramble`. Validate and fix navigation separately.
- Review remaining lint warnings: native image elements and the Number Balloons interval effect's missing dependency warning. Avoid changing animation behaviour or image layout without browser regression tests.
- Add end-to-end coverage for complete gameplay, restart, teacher flows, keyboard interactions and responsive layouts.
- Update database descriptions for Hangman, Sentence Scramble and Who Is It to match their actual gameplay. These are content changes, not source-code fixes.
- Refresh README screenshots after significant visual changes.
- Verify ownership and licensing of game artwork and audio before public distribution. No license is assumed or assigned by this review.
