# EnglishQuest roadmap

The phases describe approved direction. Each implementation task requires separate owner approval. Follow the [product boundaries](PRODUCT_VISION.md) throughout. See [development status](DEVELOPMENT_STATUS.md) for what exists today.

| Phase | Scope | Deliverables |
| --- | --- | --- |
| 0 | Complete · 15 December 2026 | Local build, CI, deployment and guest smoke checks recorded in [development status](DEVELOPMENT_STATUS.md). |
| 0.5 | Database Foundation · local implementation and verification | Reconcile the schema and migration history, prove clean setup and upgrades in isolation, verify grants, RLS and Storage, and document release safeguards. See the [foundation plan](database-access-review.md#foundation-plan). |
| 1 | Authentication and profiles | Registration, login, email verification, password recovery, secure sessions, username and avatar, profile editing, account deletion and responsive account navigation. Preserve guest play. Google sign-in is a planned option. |
| 2 | Shared multiplayer infrastructure | Private rooms, invitations and join codes, waiting lobbies, readiness, real-time communication, connection and reconnection handling, room lifecycle and server-authoritative game state. |
| 3 | Who Is It? Multiplayer | Two players privately choose characters, take turns asking questions, eliminate candidates and guess the opponent's character. Protect hidden state and handle rematches and disconnects. |
| 4 | Classroom infrastructure | Teacher accounts, teacher-hosted rooms, student entry by code including guests, teacher controls and participant management. |
| 5 | Sentence Scramble Classroom | Synchronised questions, server-side answer validation and timing, scoring by correctness and speed, live rankings confined to the session and final session results. |
| 6 | Administration | Manage games, content, accounts, roles and teacher entitlements with least-privilege administrative access and server-side authorization. |
| 7 | Premium Teacher | Plan for free player accounts and paid classroom hosting, secure subscription verification, management and cancellation. |
| 8 | Expansion | Add approved games and additional game modes. |

## Proposals and open decisions

Stripe is a candidate payment provider. Subscription rules, prices, capacity limits and scoring formulas remain undecided.

Game ideas for review include Listen & Choose, Memory Match, Fill the Gap, Word Detective, Dialogue Builder, English Escape Room, Shopping Adventure and Spelling Bee.

## Engineering follow-up

Retain the [technical review backlog](technical-review.md#follow-up-work), including broader gameplay, accessibility and responsive testing. Consider shared audio and pronunciation utilities where behaviour matches across activities.
