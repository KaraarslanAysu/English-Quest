# EnglishQuest

**Play · Practise · Reinforce**

An interactive, game-based English practice platform for individual learners and classrooms. EnglishQuest reinforces existing language knowledge through short, replayable activities rather than replacing a structured language course.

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

The application expects existing content tables (`games`, `words`, `game_items`, `who_is_it_characters`) and related Storage assets. See [database setup](docs/game-catalog.md) for the catalogue migration and its prerequisites. A complete initial schema and content seed are not included yet; the incremental migrations alone cannot provision a fresh database.

```bash
npm run dev
```

Open <http://localhost:3000>.

## Testing & code quality

```bash
npx next typegen
npm run typecheck
npm run lint
npm test
npm run build
```

The focused regression suite covers catalogue filters, image source validation, session boundaries, session ID generation, navigation, teacher form state, furniture shuffling, answer matching and shared setup rendering. It is not a full end-to-end gameplay suite.

**Local verification — 13 December 2026** (Node.js 24.24.0, npm 11.21.3, Next.js 16.4.6):

| Check | Result |
| --- | --- |
| Next.js route type generation | Passed |
| TypeScript | No errors |
| ESLint | No errors or warnings |
| Automated tests | 45 passed, 0 failed |
| Production build | Passed (15/15 static generation steps) |
| `git diff --check` | Passed |

These local results include the mobile Hangman font, route-scoped font preloading and local-network session ID fixes. Hangman Solo gameplay was manually checked on an iPhone 17 Pro in Safari and Chrome; the local production-mode Chrome check showed the intended lettering and no visible error overlay. A subsequent local check confirmed that the brief visible font change was no longer observed after enabling preloading. See the [technical review](docs/technical-review.md) for scope and outstanding checks. CI and production deployment of the latest changes have not yet been verified.

### Continuous Integration

GitHub Actions automatically validates every push to the `main` branch through dependency installation, Next.js type generation, TypeScript checking, ESLint, automated regression tests and production builds.

The workflow uses Node.js 24 and `npm ci`. Supabase configuration is supplied through repository secrets rather than committed to source control. The 12 December 2026 production deployment of commit `ae77722` was marked Ready on Vercel, with build logs confirming Node.js 24.x. GitHub Actions CI #8 passed for the same commit. Live gameplay and runtime checks are tracked separately.

## Database & security

- Public client configuration is read from environment variables; local credentials are excluded from Git.
- RLS is enabled on the five current application tables. Public read policies expose active games, active game items, active characters and vocabulary content.
- A [security migration](supabase/migrations/20261210010000_restrict_public_game_data_access.sql) restricts the `anon` and `authenticated` roles to read-only access on the four public content tables and removes their direct privileges on `player_word_history`.
- Public Storage buckets serve intended game assets; reviewed policies do not grant anonymous uploads or deletions.
- The development-only database diagnostic route has been removed.

On 12 December 2026, database metadata and live anonymous API reads were checked: the four public content tables returned HTTP 200, while direct access to player history was denied with HTTP 401 / PostgreSQL code `42501`. No inactive content was returned. Table and column write privileges were absent for both public client roles. See the [database access review](docs/database-access-review.md) for evidence, scope and limitations. This is a configuration review, not a penetration test.

## Documentation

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

- Complete database schema and safe seed data for reproducible setup
- Broader automated gameplay, accessibility and responsive-layout testing
- Shared audio and pronunciation utilities
- Additional games and practice content
- User accounts, profiles, progress tracking and leaderboards
- Administration and content management

The project is under active development. Accounts, profiles, leaderboards and an administration panel are planned, not current features.
