# Development status

## Phase 0 · 15 December 2026

Source inspection at `212b813` found the following guest routes. This inventory covers the checked-in implementation. Live availability also depends on deployed code, catalogue records and assets.

| Activity | Entry route | Implemented flow |
| --- | --- | --- |
| Number Balloons | `/games/number-balloons` | Setup and play |
| Hangman | `/games/hangman` | Solo and Teacher Mode |
| House Explorer | `/games/house-parts` | Match objects to rooms |
| Sentence Scramble | `/games/sentence-scramble` | Solo and Teacher Mode |
| Who Is It? | `/games/who-is-it` | Single-player character guessing |
| Alphabet Practice | `/learning/alphabet` | Separate Explore and Listen & Find activities |

Teacher Mode supports local challenges. Accounts, profiles, online multiplayer, hosted classrooms, session rankings, administration and subscriptions remain [planned](ROADMAP.md). No Phase 1 work has started in this setup.

## Verification on 15 December 2026

Local HEAD and GitHub main both resolved to `212b813574925cf692dbc3792f433a461cbcb6bd`. Pending documentation edits are local only.

| Check | Evidence |
| --- | --- |
| Local Node.js 24.24.0, npm 11.21.3 | Next.js route type generation and TypeScript passed. ESLint reported no errors or warnings. All 45 tests passed with no skips or cancellations. |
| Local production build | Failed. The first run could not fetch Charm, Geist or Geist Mono. Subsequent runs failed when Turbopack could not bind a local worker port during CSS processing. |
| GitHub Actions | [CI #11](https://github.com/KaraarslanAysu/English-Quest/actions/runs/49075773758) passed for this revision, including the production build. |
| Vercel | The GitHub commit status reported a completed deployment. GitHub returned no deployment records and the Vercel details page required login. The latest production deployment and the commit serving the public domain remain unconfirmed. |
| Public site | HTTPS GET returned 200 for the homepage, all six entry routes above and both teacher routes. In the in-app browser, the catalogue linked all five games and all six activity screens rendered. Both Teacher Mode buttons opened their forms and browser Back returned to setup. |

## Outstanding checks

Keep Phase 0 open. Repeat the local build where font downloads and local worker ports are permitted. Confirm the current production domain, revision and deployment status together in Vercel. Repeat smoke checks if the deployed revision differs.

The browser checks did not cover completed rounds, draft persistence, media playback, real devices or mobile font rendering. The live homepage title still uses earlier wording. The [brand direction](PRODUCT_VISION.md) does not authorise UI changes. See the [technical review](technical-review.md) for historical results and the [database assessment](database-access-review.md#reproducibility-assessment) for prerequisites.
