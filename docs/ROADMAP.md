# EnglishQuest development roadmap · V3.0

Planning approval and implementation authorization are separate. See the [product vision](PRODUCT_VISION.md) and [development status](DEVELOPMENT_STATUS.md).

| Phase | Name | Status | Deliverables and dependencies |
| --- | --- | --- | --- |
| 0 | Project Baseline | Complete | Build, CI, deployment and guest smoke checks. |
| 0.5 | Database Foundation | Complete | Isolated setup, migrations, permissions, RLS and Storage verified locally and in CI. Production adoption remains separate. |
| 1 | Authentication & Profiles | Phase 1I local checks complete | Shared authentication, secure sessions, profiles, account settings and deletion. Preserve guest play and Teacher Mode. Final visual approval, Google OAuth and Google-only account operations, later stages and public registration remain open. |
| 1.5 | Game Content Foundation & AI Creator | Approved planning decision | Shared owned collections and reviewed manual and AI authoring. Establish before Teacher Workspace and Classroom. |
| 1.6 | Audio & Pronunciation Infrastructure | Proposed, pending final approval | Evaluate shared TTS, caching, fallback and game-session readiness. Provider selection remains open. |
| 2 | Multiplayer Infrastructure | Planned | Private rooms, invitations, join codes, lobbies, readiness, real-time communication, reconnects and server-authoritative game state. |
| 3 | Who Is It? Multiplayer | Planned | Build on Phase 2 for private characters, turn-taking, deduction, rematches and disconnect handling. |
| 4 | Teacher Workspace & Classroom Infrastructure | Planned | Build on account capabilities, Phase 1.5 collections and Phase 2 rooms. Support teacher hosting, guest entry and participant management. |
| 5 | Sentence Scramble Classroom | Planned | Build on Phase 4 for synchronised rounds, server-validated answers and timing, correctness and speed scoring, and session results. |
| 6 | Administration & Moderation | Planned | Least-privilege management of games, content, accounts, roles and teacher access. Provide moderation appropriate to released features. |
| 7 | Advanced Game Studio & Teacher Tools | Planned | Extend Phase 1.5 collections and Phase 4 workspace with advanced authoring, imports, controls and multi-game sessions. |
| 8 | New Games & Multiplayer Modes | Planned | Add selected concepts after evaluating their mechanics and fit with shared infrastructure. Avatar Studio is a future candidate for layered customisation. |
| 9 | Premium Teacher & Billing | Planned | Validate demand and operating costs. Plan server-verified entitlements, subscription management and cancellation. Stripe remains a candidate. |
| 10 | Public Launch & Optimisation | Planned | Final launch checks and performance improvements. |

Address security, production database readiness, accessibility, privacy, child safeguarding and moderation before the relevant feature becomes publicly accessible. Production migration adoption and production permission hardening require separate review and approval. See the [database review](database-access-review.md#foundation-plan) and [technical follow-up](technical-review.md#follow-up-work).

## Candidate games

Hangman Team Battle, Sentence Scramble Team Builder, Who Is It? Live Mystery, House Explorer Find & Describe, Number Balloons Speed Battle, Taboo, Describe & Draw, Word Detective, English Escape Room, Word Chain and Picture Detective are candidates for evaluation. Prioritise distinctive mechanics, English communication, listening, deduction and collaboration.
