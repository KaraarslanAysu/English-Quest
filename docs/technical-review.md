# Technical review

## Verified in the source snapshot

- Five playable game routes and an alphabet activity; catalogue metadata is database-driven.
- Central CSS entry point, tokens, shared component styles and two shared game setup screens.
- Local database client configuration is read from environment variables; the supplied archive contained no `.env` files.
- The catalogue migration is now included in the repository. It does not represent a full database schema.

## Subsequent local verification

- Local verification on 10 December 2026 passed Next.js route type generation, TypeScript, all 26 regression tests and a production build (15/15 static generation steps). ESLint reported zero errors and five native-image warnings; the test runner also reported module-type warnings. The previous Number Balloons missing-dependency warning is no longer present.
- Database metadata confirmed RLS on all five current public tables. The read-only privileges migration was applied and the reported grants for `anon` and `authenticated` were reduced to SELECT on the four public content tables. The reviewed Storage policies did not grant public writes. These checks are not a full security audit or API-level authorization test.
- The diagnostic route `/test-supabase` was removed and is absent from the subsequent production build route list.
- GitHub Actions was configured and its first successful run was observed. Vercel reported a successful initial production deployment. CI and deployment results for subsequent commits should be checked independently.
- Number Balloons now has distinct setup and play routes. Sentence Scramble uses canonical return paths, session-scoped teacher drafts, inline solo feedback and a retryable teacher result dialog. The developer reported successful local manual checks of these changes. See the [Number Balloons](number-balloons-navigation.md) and [Sentence Scramble](sentence-scramble-navigation.md) notes for regression checks.
- The README uses application screenshots supplied during development; the updated Number Balloons gameplay and Sentence Scramble feedback screenshots reflect the recent changes.

## Follow-up work

- Test authorization through the public API, including denial of unauthorized anonymous writes. Review public content exposure and supply a complete schema and safe seed dataset for reproducible setup.
- `components/HousePartsGame.tsx` has no discovered route import; the active route uses `games/house-parts/HousePartGame.tsx`. Review whether the legacy component can be removed before deleting it.
- Recheck route navigation, session cleanup, answer feedback and retry behaviour on the latest production deployment, including direct route entry and browser Back.
- Review remaining lint warnings: five native image usages. Review the Node.js test runner module-type warnings separately; avoid a package-wide module configuration change without compatibility checks. Avoid changing animation behaviour or image layout without browser regression tests.
- Add end-to-end coverage for complete gameplay, restart, teacher flows, keyboard interactions and responsive layouts.
- Update database descriptions for Hangman, Sentence Scramble and Who Is It to match their actual gameplay. These are content changes, not source-code fixes.
- Refresh README screenshots after significant visual changes.
- Verify ownership and licensing of game artwork and audio before public distribution. No license is assumed or assigned by this review.
