# EnglishQuest

**Play · Practise · Reinforce**

An interactive, game-based English practice platform for individual learners and classrooms. EnglishQuest reinforces existing language knowledge through short, replayable activities rather than replacing a structured language course.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-UI-149ECA?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
[![CI](https://github.com/KaraarslanAysu/English-Quest/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/KaraarslanAysu/English-Quest/actions/workflows/ci.yml)

**Deployment:** hosted on Vercel.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_EnglishQuest-8057B5?logo=vercel&logoColor=white)](https://englishquest-aysu.vercel.app/)

![EnglishQuest homepage with skill, topic and game-type filters and game cards](docs/images/homepage.webp)

*Homepage and database-driven game catalogue. All previews are screenshots of the application, not design mock-ups.*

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
      Match household objects to their rooms and practise everyday vocabulary.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/sentence-scramble.webp" alt="Sentence Scramble solo mode: a correct sentence and inline feedback beside the instruction heading" width="100%" />
      <br /><strong>Sentence Scramble</strong><br />
      Rearrange words into sentences in solo or teacher-created challenges, with inline solo feedback and retryable teacher challenges.
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <img src="docs/images/who-is-it.webp" alt="Who Is It: character board, question selection and elimination history" width="100%" />
      <br /><strong>Who Is It?</strong><br />
      Ask questions, eliminate characters and identify the mystery person while practising descriptive language and reading comprehension.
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

**Alphabet Practice** is a separate learning area for exploring letters, hearing pronunciation and reinforcing letter recognition through listening activities.

## Engineering highlights

- **Data-driven discovery:** the Supabase-backed catalogue supports combined skill, topic and game-type filters. Unreleased activities are displayed as coming soon.
- **Reusable components:** shared game setup screens receive state and callbacks through props, while game mechanics remain within their respective modules.
- **Centralised design system:** common CSS tokens, typography and controls coexist with individual game themes.
- **Database security:** Row Level Security (RLS), restricted public table privileges and version-controlled SQL migrations.
- **Route-based gameplay:** Number Balloons uses separate setup and play routes, with validated configuration and transient game sessions. Sentence Scramble preserves teacher drafts when returning within a session and resets them on a fresh launch.
- **Automated regression coverage:** catalogue normalisation, filters, shared setup rendering, navigation, answer validation and retry shuffling.
- **Continuous integration:** GitHub Actions runs quality checks and a production build on pushes to `main`. The application is hosted on Vercel.

## Technology stack

| Area | Technologies |
| --- | --- |
| Application | Next.js App Router, React, TypeScript |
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

Requirements: Node.js 22 or later, npm and an EnglishQuest-compatible Supabase project.

```bash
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

Tests cover catalogue normalisation, filter combinations, category counts, shared game setup rendering, Number Balloons route parameters, Sentence Scramble navigation, answer validation and retry shuffling. These are focused unit/regression tests, not an end-to-end gameplay suite. Production builds and integration checks require a configured environment and platform-compatible dependencies.

The local verification on 10 December 2026 passed: 26 tests, no TypeScript or ESLint errors, five ESLint warnings relating to native image elements, and a successful production build. The Node.js test runner also reported module-type warnings. These results are a dated development snapshot, not an automated CI status; the badge above reflects the CI workflow. See the [technical review](docs/technical-review.md) for remaining checks.

### Continuous Integration

GitHub Actions automatically validates every push to the `main` branch through dependency installation, Next.js type generation, TypeScript checking, ESLint, automated regression tests and production builds.

Supabase configuration is supplied through GitHub Actions repository secrets rather than committed to source control.

## Database & security

- Public client configuration is read from environment variables; local credentials are excluded from Git.
- RLS is enabled on the five current application tables. Public read policies expose active games, active game items, active characters and vocabulary content.
- A [security migration](supabase/migrations/20261210010000_restrict_public_game_data_access.sql) restricts the `anon` and `authenticated` roles to read-only access on the four public content tables and removes their direct privileges on `player_word_history`.
- Public Storage buckets serve intended game assets; reviewed policies do not grant anonymous uploads or deletions.
- The development-only database diagnostic route has been removed.

These controls were reviewed against the current development database configuration. They do not constitute a comprehensive security audit or an end-to-end authorization test.

## Documentation

- [Design system](docs/design-system.md)
- [Typography](docs/typography.md)
- [Shared game components](docs/shared-game-components.md)
- [Catalogue and database](docs/game-catalog.md)
- [Number Balloons navigation and responsive layout](docs/number-balloons-navigation.md)
- [Sentence Scramble navigation and answer feedback](docs/sentence-scramble-navigation.md)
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
