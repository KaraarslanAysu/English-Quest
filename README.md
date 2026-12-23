# EnglishQuest

**Play, Connect and Practise English.**

EnglishQuest is an English Practice Gaming Platform for individual players, friends and classrooms. Children and adults can practise through five free guest games and a separate Alphabet Practice area.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-UI-149ECA?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
[![CI](https://github.com/KaraarslanAysu/English-Quest/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/KaraarslanAysu/English-Quest/actions/workflows/ci.yml)

**Deployment:** hosted on Vercel.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_EnglishQuest-8057B5?logo=vercel&logoColor=white)](https://englishquest-aysu.vercel.app/)

![EnglishQuest homepage with skill, topic and game-type filters and game cards](docs/images/homepage.webp)

*Homepage and database-driven game catalogue. Desktop previews are application screenshots captured during development; the Sentence Scramble and Who Is It? gameplay previews and mobile gallery were refreshed on 12 December 2026. Other desktop previews are retained from earlier revisions.*

## Interactive games

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/number-balloons.webp" alt="Number Balloons: match thirteen to the numbered balloon, with score and mistake counters" width="100%" />
      <br /><strong>Number Balloons</strong><br />
      Match numbers to visual, written or audio prompts, with configurable difficulty and number range.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/hangman.webp" alt="Hangman: hidden word, hint and letter selection" width="100%" />
      <br /><strong>Hangman</strong><br />
      Reinforce vocabulary and spelling in solo or teacher mode.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/house-explorer.webp" alt="House Explorer: furniture cards and four illustrated rooms" width="100%" />
      <br /><strong>House Explorer</strong><br />
      Match household objects to illustrated rooms using drag-and-drop, touch or keyboard controls, and listen to room pronunciation.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/sentence-scramble.webp" alt="Sentence Scramble solo mode: progress counters, an empty sentence area, a shuffled word bank and answer controls" width="100%" />
      <br /><strong>Sentence Scramble</strong><br />
      Rearrange words into sentences in solo or teacher-created challenges, with inline solo feedback and retryable teacher challenges.
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <img src="docs/images/who-is-it.webp" alt="Who Is It: character board with individual portrait preview icons, elimination controls and question history" width="100%" />
      <br /><strong>Who Is It?</strong><br />
      Ask questions, inspect portraits, eliminate characters and identify the mystery person while practising descriptive language.
    </td>
  </tr>
</table>

<details>
<summary>Sentence Scramble — game setup and answer feedback</summary>

![Sentence Scramble difficulty selection and teacher mode](docs/images/sentence-scramble-setup.webp)

**Solo mode:** Correct and incorrect answers are shown beside the instruction heading on wider screens and below it on narrow screens. Players can correct an incorrect attempt without leaving the challenge. The final adventure summary remains separate.

![Sentence Scramble solo mode with red incorrect-answer feedback](docs/images/sentence-scramble-solo-incorrect.webp)

**Teacher mode:** Checking a complete answer opens a compact result dialog. Incorrect answers offer Try Again and Show Answer; the solution is hidden by default. Back returns to the teacher form, while a fresh launch from the catalogue starts a new draft.

| Incorrect answer | Correct answer |
| --- | --- |
| ![Teacher mode: incorrect answer with Try Again and Show Answer](docs/images/sentence-scramble-teacher-incorrect.webp) | ![Teacher mode: correct answer with Back and Home actions](docs/images/sentence-scramble-teacher-correct.webp) |

</details>

## Learning & practice

![Alphabet Practice with letter cards, audio controls and Listen and Find activity](docs/images/alphabet-practice.webp)

**Alphabet Practice** is a separate learning area for exploring letters, hearing pronunciation at normal or slow speed and reinforcing letter recognition through the Listen & Find activity.

## Mobile experience

The mobile layouts adapt the catalogue, game controls and learning activities to narrow screens. The following screenshots show the application in use on 12 December 2026.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Homepage</strong><br />
      <img src="docs/images/mobile/homepage.webp" alt="Mobile homepage with EnglishQuest navigation, hero illustration and learning links" width="260" />
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Game catalogue</strong><br />
      <img src="docs/images/mobile/game-catalog.webp" alt="Mobile game catalogue with skill filters, topic and game type dropdowns and game cards" width="260" />
    </td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <strong>Number Balloons</strong><br />
      <img src="docs/images/mobile/number-balloons.webp" alt="Mobile Number Balloons gameplay with the written prompt twelve and numbered balloons" width="220" />
    </td>
    <td width="33%" align="center" valign="top">
      <strong>Hangman</strong><br />
      <img src="docs/images/mobile/hangman.webp" alt="Mobile Hangman solo game with drawing, letter keyboard, mistakes and Show Hint" width="220" />
    </td>
    <td width="33%" align="center" valign="top">
      <strong>House Explorer</strong><br />
      <img src="docs/images/mobile/house-explorer.webp" alt="Mobile House Explorer with four furnished rooms, feedback, progress and remaining objects" width="220" />
    </td>
  </tr>
</table>

### Who Is It? — gameplay and character preview

Players can use the eye icon to inspect an enlarged character portrait without changing their elimination or guess selection.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Gameplay</strong><br />
      <img src="docs/images/mobile/who-is-it.webp" alt="Mobile character board with eliminated portraits, question categories and question history" width="260" />
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Character preview</strong><br />
      <img src="docs/images/mobile/who-is-it-character-preview.webp" alt="Mobile Who Is It character preview dialog with an enlarged portrait and Close button" width="260" />
    </td>
  </tr>
</table>

### Sentence Scramble — solo and teacher modes

Both modes support touch-based word selection and sentence construction. The teacher-created challenge uses a custom sentence rather than the built-in solo challenges.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Solo mode</strong><br />
      <img src="docs/images/mobile/sentence-scramble-solo.webp" alt="Mobile Sentence Scramble hard-level solo challenge with two selected words and a word bank" width="260" />
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Teacher mode</strong><br />
      <img src="docs/images/mobile/sentence-scramble-teacher.webp" alt="Mobile Sentence Scramble teacher-created challenge with fifteen scrambled words and answer controls" width="260" />
    </td>
  </tr>
</table>

### Alphabet Practice — Explore and Listen & Find

Letter pronunciation and the listening activity have separate layouts, with speed and accent controls available in both modes.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Explore</strong><br />
      <img src="docs/images/mobile/alphabet-explore.webp" alt="Mobile alphabet Explore mode with letter cards and pronunciation controls" width="260" />
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Listen &amp; Find</strong><br />
      <img src="docs/images/mobile/alphabet-listen-and-find.webp" alt="Mobile alphabet listening quiz with replay, score, mistakes and four letter choices" width="260" />
    </td>
  </tr>
</table>

## Engineering highlights

- **Data-driven discovery:** the Supabase-backed catalogue supports combined skill, topic and game-type filters. Unreleased activities are displayed as coming soon.
- **Reusable components:** shared game setup screens receive state and callbacks through props, while game mechanics remain within their respective modules.
- **Centralised design system:** common CSS tokens, typography and controls coexist with individual game themes.
- **Database security:** Row Level Security (RLS), restricted public table privileges and version-controlled SQL migrations.
- **Session lifecycle:** route-based setup and gameplay, fresh rounds on re-entry, and teacher drafts preserved when returning to edit within the same session.
- **Responsive interaction:** compact mobile game layouts, keyboard-visible House Explorer room controls and character inspection in Who Is It?.
- **Image delivery:** shared Next.js image handling for game assets, with a restricted public Storage optimization pattern and direct-loading fallback.
- **Automated regression coverage:** catalogue filtering, image source validation, game sessions, UUID generation, navigation, teacher drafts, answer validation, shuffling and shared setup rendering.
- **Continuous integration:** GitHub Actions runs quality checks and a production build on pushes to `main`. The application is hosted on Vercel.

## Technology stack

| Area | Technologies |
| --- | --- |
| Application | Next.js 16 (App Router), React 19, TypeScript |
| Runtime | Node.js 24.x, npm |
| Styling | Tailwind CSS v4, shared CSS design tokens, scoped game styles |
| Data | Supabase (PostgreSQL and Storage) |
| Quality checks | ESLint, TypeScript, Node.js test runner |
| CI and hosting | GitHub Actions, Vercel |

## Architecture

```text
app/          Routes, root layout and homepage
components/   Shared UI, catalogue and reusable game setup components
games/        Game-specific components, state and styles
learning/     Alphabet practice and quiz components
lib/          Supabase client, catalogue filtering and game data
styles/       Shared tokens, typography, controls and layout
public/       Static images and audio
supabase/     Versioned database changes
tests/        Catalogue, shared UI, navigation and gameplay regression tests
docs/         Technical documentation and screenshots
```

The catalogue separates database access from client-side filtering. Game covers are supplied by the database, with an animated preview for Number Balloons. The design system centralises common visual values without enforcing a single game theme.

## Getting started

Requirements: Node.js 24.x, npm and an EnglishQuest-compatible Supabase project. The Node major version is pinned in `.nvmrc` and `package.json` and used by GitHub Actions.

```bash
# With nvm installed
nvm install
nvm use
npm ci
cp .env.example .env.local
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` using your project's public client credentials. Never use a service-role key or other secret in client-side configuration.

The application needs existing content tables and Storage assets. For normal development use a dedicated non-production project and run `npm run dev`. Never point local tests at production.

## Local database checks

Use Node.js 24, npm, Supabase CLI 3.6.0 and Docker Desktop with the local desktop-linux context on macOS. The isolated CI job uses a hosted Linux runner. The first run downloads images. Keep the ports free.

**Network prerequisite.** Use a Docker installation configured to publish to localhost by default. Fresh starts require a dedicated bridge with a loopback default. Before SQL or API access, Docker and OS listeners must agree on each published port. Only `127.0.0.1` alone or together with `::1` is accepted. Ensure `lsof` is available on macOS and `ss` on Linux CI. Docker Desktop can still publish wildcard ports briefly during startup. The runner stops the project on a mismatch. Do not retry on an untrusted network. See [Docker Desktop networking](https://docs.docker.com/desktop/features/networking/) and obtain approval before changing host settings or replacing containers.

On macOS, use `resume` for existing dev and test containers on their own CLI-created bridges. They inherit the Docker Desktop localhost default. Keep this setting enabled. Run `node --test supabase/local/isolation.test.mjs` to check the validation rules without starting Docker services. The separate review project (56520–56522) tested network enforcement only and has no application baseline. Do not run bootstrap against an existing application database.

From the repository root, for a **fresh** development target only:

```bash
node supabase/local/run.mjs dev start
node supabase/local/run.mjs dev bootstrap
```

For a prepared target on the approved bridge, resume only if stopped. Wait for services to become healthy before verification. Stop after use to close published ports without removing containers or data.

```bash
node supabase/local/run.mjs dev resume
node supabase/local/run.mjs dev verify
node supabase/local/run.mjs dev app
node supabase/local/run.mjs dev stop
```

Replace dev with test for the independent disposable project. Development uses ports 56320–56322, testing 56420–56422. The app smoke server uses 56331 or 56431. The app command runs type generation, typecheck, lint, tests and a production build with local public settings supplied to child processes, then checks nine HTTP routes. It leaves local build output in .next. Do not publish that output.

The runner uses an ignored workdir, rejects inherited connection overrides and checks the Docker socket, project, volume, network, ports and PostgreSQL socket. Automatic migration and seed replay are disabled. Do not run these SQL files directly, link the project or use a remote database. The local baseline precedes the two unchanged increments and [local hardening](docs/database-access-review.md#production-defaults-and-local-hardening). Fixtures include synthetic images only. No reset is part of this procedure. Stop on existing resources or partial setup. Obtain separate approval before destructive recovery.

## Development preview with public game content

The `preview` target has separate containers, database, Storage volumes and Auth from `dev`, `test` and `mail`. The app uses localhost port 56731 and Mailpit uses localhost port 56724. The test stacks retain synthetic data. The preview starts with a small local Hangman dictionary, then imports the public catalogue, House Explorer objects and Who Is It? character art.

Stage the content snapshot once using the existing HTTPS public project endpoint and anonymous key. This step makes read-only requests to three public content tables and their public image objects. It keeps the manifest and assets under the ignored `.eq-local/preview-content/` directory. No Auth or user data is exported.

```bash
node --env-file=.env.local supabase/local/content/export.mjs
node supabase/local/run.mjs preview start
node supabase/local/run.mjs preview bootstrap
node supabase/local/run.mjs preview stop
node supabase/local/run.mjs preview resume
node supabase/local/run.mjs preview preview-content
node supabase/local/run.mjs preview preview-app
```

On later runs, resume the existing preview project and run `preview-app`. Repeat `preview-content` to apply an approved replacement manifest. For a local editorial correction, add an optional `descriptions.json` beside the manifest containing a JSON object keyed by existing game slug. This data file overrides only descriptions in the local preview database and leaves the public snapshot and game images intact. The importer accepts only the dedicated local preview target, publishes hash-checked assets in its own Storage and rewrites image URLs to loopback. Keep the snapshot out of Git. Register fresh local accounts through preview Mailpit if needed.

## Local Auth mail checks

The optional `mail` target creates a separate macOS Docker project and uses the CLI's Mailpit capture service. Docker and OS checks require loopback bindings for Supabase API 56621, PostgreSQL 56622 and Mailpit HTTP 56624. SMTP stays inside the project bridge. The test application binds to 127.0.0.1:56631. Use synthetic addresses only. The test stops and resumes Mailpit to verify failed sends and retries.

On the first run, start and bootstrap the new project, then stop it. Run the last three commands on subsequent runs. Resume starts Kong and Mailpit before Auth so the custom templates are available when Auth loads them.

```bash
node supabase/local/run.mjs mail start
node supabase/local/run.mjs mail bootstrap
node supabase/local/run.mjs mail stop
node supabase/local/run.mjs mail resume
node supabase/local/run.mjs mail mail-test
node supabase/local/run.mjs mail stop
```

The runner stops the project on failed verification. Synthetic identities can remain in the isolated database. Existing development and testing stacks use their original configuration. Production registration and email infrastructure require separate approval.

## Testing & code quality

```bash
npx next typegen
npm run typecheck
npm run lint
npm test
npm run build
```

The focused regression suite covers catalogue filters, image source validation, session boundaries, session ID generation, navigation, teacher form state, furniture shuffling, answer matching and shared setup rendering. It is not a full end-to-end gameplay suite.

See [development status](docs/DEVELOPMENT_STATUS.md) for current local, CI and deployment results and the [technical review](docs/technical-review.md) for historical device and build checks.

### Continuous Integration

GitHub Actions automatically validates every push to the `main` branch through dependency installation, Next.js type generation, TypeScript checking, ESLint, automated regression tests and production builds.

The application job uses Node.js 24 and `npm ci`. Its build receives public Supabase configuration through repository secrets. The independent database job uses a fresh test stack with no production credentials. It runs isolation tests, verifies the live loopback mappings and attempts scoped shutdown even on failure. Hosted execution remains unverified.

## Database & security

- Public client configuration is read from environment variables; local credentials are excluded from Git.
- The 12 December 2026 review found RLS enabled on five application tables. Public read policies expose active games, active game items, active characters and vocabulary content.
- A [security migration](supabase/migrations/20261210010000_restrict_public_game_data_access.sql) restricts the `anon` and `authenticated` roles to read-only access on the four public content tables and removes their direct privileges on `player_word_history`.
- Public Storage buckets serve intended game assets; reviewed policies do not grant anonymous uploads or deletions.
- The development-only database diagnostic route has been removed.

On 12 December 2026, database metadata and live anonymous API reads were checked: the four public content tables returned HTTP 200, while direct access to player history was denied with HTTP 401 / PostgreSQL code `42501`. No inactive content was returned. Table and column write privileges were absent for both public client roles. See the [database access review](docs/database-access-review.md) for evidence, scope and limitations. This is a configuration review, not a penetration test.

## Documentation

- [Product vision](docs/PRODUCT_VISION.md)
- [Architecture and data boundaries](docs/ARCHITECTURE.md)
- [Development status and verification gaps](docs/DEVELOPMENT_STATUS.md)
- [Design system](docs/design-system.md)
- [Typography](docs/typography.md)
- [Shared game components](docs/shared-game-components.md)
- [Catalogue and database](docs/game-catalog.md)
- [Number Balloons navigation and responsive layout](docs/number-balloons-navigation.md)
- [Sentence Scramble navigation and answer feedback](docs/sentence-scramble-navigation.md)
- [Game session lifecycle](docs/game-session-lifecycle.md)
- [Game image loading](docs/game-image-optimization.md)
- [House Explorer responsive controls](docs/house-explorer-responsive.md)
- [Who Is It? responsive controls](docs/who-is-it-responsive.md)
- [Alphabet responsive layout and audio](docs/alphabet-responsive-audio.md)
- [Database access review](docs/database-access-review.md)
- [Development guidelines](AGENTS.md)
- [Technical review and remaining work](docs/technical-review.md)

## Roadmap

The [phased roadmap](docs/ROADMAP.md) covers verification, accounts, multiplayer, classrooms, administration, subscriptions and future games. Planned competitive rankings are limited to individual sessions. Existing guest access and Teacher Mode remain free.

## Licensing

The repository currently has no project-wide software license. Third-party audio and other assets are governed by their own terms. Any future license for EnglishQuest source code must expressly exclude third-party assets. The legacy Alphabet recordings and Azure Speech outputs are pending redistribution clearance. See [pronunciation audio provenance and release requirements](docs/pronunciation-audio.md#legacy-alphabet-git-history).
