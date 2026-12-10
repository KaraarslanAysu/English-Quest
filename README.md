# EnglishQuest

An interactive, game-based English practice platform for individual learners and classrooms. EnglishQuest focuses on reinforcing existing language knowledge through short, replayable activities rather than replacing a structured language course.

## Features

| Activity | Practice focus |
| --- | --- |
| Number Balloons | Number recognition and listening |
| Hangman | Vocabulary and spelling; solo and teacher modes |
| House Explorer | Household vocabulary and room-based matching |
| Sentence Scramble | Sentence structure; solo and teacher-created challenges |
| Who Is It? | Descriptive language and reading comprehension |
| Alphabet | Letter recognition, audio playback and quiz practice |

The game catalogue is driven by Supabase records and supports combined skill, topic and game-type filters. Game covers are supplied by the database, with an animated preview for Number Balloons. Unreleased activities are displayed as coming soon.

## Gameplay preview

![Who Is It character board and question controls](docs/images/who-is-it.webp)

*Development screenshot of the character board and question-selection interface.*

## Technology stack

- **Application:** Next.js App Router, React and TypeScript
- **Styling:** Tailwind CSS v4, shared CSS design tokens and scoped game styles
- **Data:** Supabase (PostgreSQL and Storage)
- **Quality checks:** ESLint, TypeScript and the Node.js test runner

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
tests/        Catalogue and shared-component regression tests
docs/         Technical documentation
```

The catalogue separates database access from client-side filtering. Shared UI components receive state and callbacks through props, while game mechanics remain within their respective modules. The design system centralises common visual values without enforcing a single game theme.

## Getting started

Requirements: Node.js 22 or later, npm and an EnglishQuest-compatible Supabase project.

```bash
npm ci
cp .env.example .env.local
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` using the project's public client credentials. Never use a service-role key or other secret in client-side configuration.

The application expects existing content tables (`games`, `words`, `game_items`, `who_is_it_characters`) and related storage assets. See [database setup](docs/game-catalog.md) for the catalogue migration and its prerequisites. A complete initial schema and content seed are not included yet; the catalogue migration alone cannot provision a fresh database.

```bash
npm run dev
```

Open http://localhost:3000.

## Quality checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Tests cover catalogue normalisation, filter combinations, category counts, and shared game setup rendering and navigation. These are focused unit/regression tests, not an end-to-end gameplay suite. Production builds and integration checks require a configured environment and platform-compatible dependencies.

## Documentation

- [Design system](docs/design-system.md)
- [Typography](docs/typography.md)
- [Shared game components](docs/shared-game-components.md)
- [Catalogue and database](docs/game-catalog.md)
- [Development guidelines](AGENTS.md)
- [Technical review and remaining work](docs/technical-review.md)

## Roadmap

- Shared audio and pronunciation utilities
- Additional games and practice content
- Broader automated gameplay and accessibility testing
- User accounts, profiles, progress tracking and leaderboards
- Administration and content management

The project is under active development. Accounts, leaderboards and an administration panel are planned, not current features.
