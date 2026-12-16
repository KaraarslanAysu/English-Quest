# EnglishQuest architecture

## Current application

Use the [repository map](../README.md#architecture) for directory responsibilities. The application uses Next.js 16 App Router, React 19 and TypeScript with Node.js 24 and npm. Keep the existing lockfile and naming conventions.

- **Catalogue.** On request, `app/page.tsx` uses `connection()` inside a Suspense boundary and reads active games through the Supabase client. `components/GameCatalog.tsx` handles interaction and `lib/game-categories.ts` combines filters. See [catalogue data requirements](game-catalog.md).
- **Game state.** Route pages compose modules from `games/` and `learning/`. Keep navigation, rules, timing and scoring local. [Shared setup controls](shared-game-components.md) receive state and callbacks through props.
- **Navigation.** Cache Components and partial prefetching are enabled in `next.config.ts`. Cached routes can retain state. Preserve [session cleanup and draft behaviour](game-session-lifecycle.md) when changing navigation. Launch IDs from `lib/game-session-id.ts` identify transient rounds and confer no authority.
- **Presentation.** The root layout loads [shared styles](design-system.md) through `app/globals.css`. Turbopack processes Tailwind v4. The Next.js image allowlist uses `lib/game-image-sources.ts` for [public Storage images](game-image-optimization.md).
- **Data.** Public content depends on existing Supabase tables and Storage assets. The [local bootstrap](database-access-review.md#local-order-and-future-production-adoption) supplies prerequisites for the two incremental migrations. The local runner uses a separate configuration directory for each Docker project and executes SQL over the verified container socket. Preserve the [reviewed grants and RLS boundaries](database-access-review.md). Client filtering cannot enforce access control.

## Constraints for future phases

Enforce identity, ownership, roles and entitlements on the server. Test permitted and denied operations with actual sessions before enabling accounts. Keep private data outside public content tables and buckets.

For shared rooms, validate actions and derive state, scores and timing on the server. Send each participant only the state they may see. Never send a hidden character to the opponent's client. Verify subscriptions server-side and keep payment secrets there. The [roadmap](ROADMAP.md) leaves provider selection open.

## Planned identity and authorization

Use one Supabase Auth identity for both Player Space and Teacher Space. Guest describes an unauthenticated access state. Model player capabilities, teacher capabilities, administrator permissions and premium entitlements independently. A Player can activate Teacher capabilities through an authorized server-side operation. Workspace selection has no effect on authorization. Validate ownership and capabilities on the server and through least-privilege database policies. Prevent self-granted administrator or premium access. Preserve guest games and the existing Teacher Mode flows. Plan session handling and profile privacy around the [product vision](PRODUCT_VISION.md).

## Phase 1.5 · Game content foundation

Plan owned word and sentence collections with shared compatibility rules and extensions for game-specific metadata. Use the same content model for manual entry and topic-based AI generation. Support content difficulty, word and sentence length preferences, grammar focus, and hints or definitions where useful. CEFR labels describe requested content difficulty only.

Keep provider calls and credentials server-side behind a provider-independent interface. Validate structured output, detect duplicates, apply age-appropriate safeguards and let teachers review and edit drafts. Require explicit approval before saving generated content. Plan usage quotas, cost controls and authorization around private collections. Provider, model, pricing, quota thresholds and production configuration remain undecided.

## Phase 1.6 · Proposed audio architecture

Preserve Alphabet Practice assets, suitable static game audio and sound effects. Evaluate a shared TTS abstraction with Azure AI Speech as the initial candidate, OpenAI TTS as another candidate and browser speech synthesis as an appropriate fallback. Evaluate British and American English, pronunciation quality, latency, browser support, licensing, retention rights, privacy and cost before selecting a provider.

Evaluate Supabase Storage for a secure generated-audio cache and keep dynamic collections out of Git. Include text, language, accent, voice, provider, model and synthesis settings in cache identity. Coalesce concurrent requests for the same asset. Enforce server-side validation, authorization, rate limits, storage policies, cost controls and usage monitoring. Protect private teacher content and prevent audio requests, URLs or early playback from revealing hidden answers.

Plan shared components and hooks for playback speed, automatic pronunciation preferences, separate pronunciation and sound-effect controls, overlap prevention and cancellation. Consider pre-generation for sessions that need reliable timing. The phase and provider choice await approval.

### Approved Phase 1A–1D scope

Use `@supabase/ssr` with request-scoped server clients and a Next.js Proxy for refresh. Protect the proof-of-concept routes with a development-only loopback gate and use a fixed local callback origin. Keep the existing public catalogue client separate. Auth metadata holds untrusted onboarding preferences. Profile ownership is keyed by the Auth UUID and enforced by RLS. Profile and Teacher provisioning remain server-controlled. The initial migration enables self-read and denies client writes. The default avatar is the only supported value until avatar selection is implemented.

Phase 1E–1H are approved for isolated local implementation. Keep public signup disabled until eligibility is enforceable at the Auth provider boundary as well as in the application. Review production Auth settings and provider setup separately before any rollout.

### Local account experiences through Phase 1H

The same verified Auth identity owns Player and optional Teacher rows. Profile inserts and allowed field edits require authenticated grants and owner RLS. Creating a Teacher row for that identity enables Teacher Space. Workspace links confer no permissions. The shared catalogue query and renderer serve the homepage and signed-in Game Hub. Avatars use four predefined glyphs and an allowlisted database identifier.

Sensitive local actions for password accounts verify the current password against the same Auth UUID. Local test deletion is available only when the isolated runner supplies a server-only admin credential. The action targets the current UUID and profile records cascade. Google-only sensitive changes and deletion require provider-specific recent reauthentication before release.

Account sessions are server-managed. The app and its refresh proxy use HttpOnly, SameSite=Lax session cookies with a name specific to each approved loopback app port. Recovery and verification cookies also have per-app names. This separates cookie selection across projects. Browsers still send host-scoped cookies across ports, so use trusted loopback services. Sessions created before the name change require sign-in again. Sign-out revokes refresh sessions. Previously issued access JWTs can remain valid until expiry under [Supabase session semantics](https://supabase.com/docs/guides/auth/signout).

Secure email changes require both mailbox confirmations. The first confirmation leaves the address unchanged and shows pending feedback. Complete the final PKCE callback in the browser that initiated the change to consume the verifier and refresh its session. Recovery uses a short-lived HttpOnly marker bound to the verified recovery session.

Google uses Supabase PKCE and a fixed loopback application callback at `/auth/google`. The app shows the Google control only when the local provider is enabled. Provider verification requires an approved Google OAuth **Web application** in testing mode, a consent screen and named test users. For the isolated mail-stack ports, register `http://127.0.0.1:56631` as the application origin and `http://127.0.0.1:56621/auth/v1/callback` as the Google redirect URI. In a separate approved local Supabase config enable `[auth.external.google]`, set the Web client ID, load its secret from a private environment variable, keep nonce checking enabled and allowlist exactly `http://127.0.0.1:56631/auth/google`. The pinned standard runner does not accept a provider override. Use a separate reviewed local configuration and retain the current stacks unchanged. Verify consent, callback, cancellation and same-email identity linking with test users before approval for broader rollout. See [Supabase Google setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).

### Workspace preference and ownership

Player Space and Teacher Space share one stable Supabase Auth user ID. Switching spaces updates only the presentation preference in Auth user metadata. Treat that metadata as untrusted for authorization. The server checks the Teacher Profile row before switching to Teacher Space, and Teacher routes independently enforce that capability. An absent or invalid preference resolves to Player Space.

Teacher activation is a separate, explicitly confirmed operation for existing Players. It creates an owned Teacher Profile without changing active workspace or overwriting an existing organisation. The account menu and both profiles share a confirmation dialog that submits the workspace change only after confirmation and preserves the existing success toast. Switching back to Player Space preserves Teacher capability, both profile records and their data.

Future word and sentence collections, saved games, classroom history and AI quotas must associate ownership or usage with the stable user ID. Workspace switching must never transfer or delete those records, change authorization or grant, revoke or alter premium entitlements. Model future entitlements separately from workspace preference and Teacher capability.
