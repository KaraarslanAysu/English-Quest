# Development status

## Latest verified revision · `3cec690`

The Phase 0.5 closure documentation was pushed to `main` in commit `3cec690783cd44ebaef97a1fbbe6245884764ab3` (`docs: record Phase 0.5 database foundation closure and CI validation`). Local and remote branch synchronization was verified after the push.

Owner-provided screenshots confirmed [GitHub Actions CI #13](https://github.com/KaraarslanAysu/English-Quest/actions/runs/49476249203) succeeded in 52 seconds. Code Quality and Build took 44 seconds and Isolated PostgreSQL 17 and Storage took 45 seconds. The owner confirmed [Vercel](https://vercel.com/aysu10/english-quest/3H2sQ6B7Dd9i87YfBAitTaF2m1y7) was Ready, Latest and Production Current for `main` at `3cec690` on `englishquest-aysu.vercel.app`, with a deployment duration of 14 seconds.

Dependency installation and production build succeeded. The owner confirmed the same npm `cache-dir` warning once in each step, with no new warning type. The existing [technical follow-up](technical-review.md#follow-up-work) covers both occurrences. The configuration source remains unverified.

Phase 0 and Phase 0.5 are complete. Production migration adoption and production permission hardening remain outstanding. The owner approved isolated implementation through Phase 1H. Public registration remains closed pending eligibility and privacy decisions. See the [V3.0 roadmap](ROADMAP.md).

## Phase 0 complete · 15 December 2026

Source inspection at `212b813` found the following guest routes. This inventory covers the checked-in implementation. Live availability also depends on deployed code, catalogue records and assets.

| Activity | Entry route | Implemented flow |
| --- | --- | --- |
| Number Balloons | `/games/number-balloons` | Setup and play |
| Hangman | `/games/hangman` | Solo and Teacher Mode |
| House Explorer | `/games/house-parts` | Match objects to rooms |
| Sentence Scramble | `/games/sentence-scramble` | Solo and Teacher Mode |
| Who Is It? | `/games/who-is-it` | Single-player character guessing |
| Alphabet Practice | `/learning/alphabet` | Separate Explore and Listen & Find activities |

Teacher Mode supports local challenges. Accounts, profiles, online multiplayer, hosted classrooms, session rankings, administration and subscriptions remain [planned](ROADMAP.md). This Phase 0 inventory predates the local Phase 1 work.

## Verification on 15 December 2026

Before the documentation commit, local HEAD and GitHub main both resolved to `212b813574925cf692dbc3792f433a461cbcb6bd`. Local documentation commit `dc0cca1` leaves application code unchanged. The CI and deployment evidence below applies to `212b813`.

| Check | Evidence |
| --- | --- |
| Local Node.js 24.24.0, npm 11.21.3 | Next.js route type generation and TypeScript passed. ESLint reported no errors or warnings. All 45 tests passed with no skips or cancellations. |
| Local production build | The owner ran `npm run build` in macOS Terminal and verified the output. Node.js 24.24.0, Next.js 16.4.6 and Turbopack compiled successfully in 1609 ms. TypeScript passed in 2.6 seconds, static generation completed 15/15 and page optimisation succeeded with no build errors. The worker port error did not recur. |
| GitHub Actions | [CI #11](https://github.com/KaraarslanAysu/English-Quest/actions/runs/49075773758) passed for this revision, including the production build. |
| Vercel | The owner confirmed in the Vercel Dashboard that `englishquest-aysu.vercel.app` served `main` at `212b813`. Status was Ready — Latest, environment Production — Current and deployment duration 18 seconds. |
| Public site | HTTPS GET returned 200 for the homepage, all six entry routes above and both teacher routes. In the in-app browser, the catalogue linked all five games and all six activity screens rendered. Both Teacher Mode buttons opened their forms and browser Back returned to setup. |

Phase 0 closed on the two owner-verified results above. The two warnings on that deployment were unreviewed at Phase 0 closure.

## Earlier verification limits

Closure recheck on 15 December found GitHub main still at `212b813` with a successful Vercel status. The public homepage returned HTTP 200 without a matching revision identifier. GitHub returned no deployment records and the dashboard required login during the initial check.

The first Codex build could not fetch Charm, Geist or Geist Mono. Both subsequent Node.js 24 closure retries stopped at the Turbopack worker port bind with an OS permission error. Independent requests for the three Google Fonts stylesheets returned HTTP 200 and a separate Node loopback bind succeeded. These probes do not establish that the build worker can open its port or retrieve every font file.

The browser checks did not cover completed rounds, draft persistence, media playback, real devices or mobile font rendering. The live homepage title still uses earlier wording. The [brand direction](PRODUCT_VISION.md) does not authorise UI changes. See the [technical review](technical-review.md) for historical results and the [database assessment](database-access-review.md#reproducibility-assessment) for prerequisites.

## Phase 0.5 · Database Foundation · Complete · 15 December 2026

The owner approved technical closure. After the push, local `main` and `origin/main` matched at `b730172` with a clean working tree. [GitHub Actions](https://github.com/KaraarslanAysu/English-Quest/actions/runs/49463376422) passed both jobs and all 52 tests (45 application and 7 isolation). Route type generation, TypeScript, ESLint and the production build passed with 15/15 pages generated.

On Linux, Docker and `ss` agreed on IPv4 loopback only for ports 56421 and 56422. The fresh test stack passed baseline setup, both existing migrations, synthetic seeding, schema checks, RLS, grants, sequence restrictions, default privileges, Storage and anonymous REST checks. The cleanup step stopped the project services.

The owner manually confirmed the [Vercel deployment](https://vercel.com/aysu10/english-quest/GFHQcBM4MNhRm4tJv2Rbtfh7zWiP) as Ready, Latest and Production Current for `main` at `b730172` on [englishquest-aysu.vercel.app](https://englishquest-aysu.vercel.app). Deployment took 15 seconds. Dependency installation and the Next.js 16.4.6 production build succeeded with two [non-blocking npm warnings](technical-review.md#follow-up-work). All nine public HTTP smoke checks returned 200.

Security hardening applies only to isolated development and test databases, including CI. Production permissions, RLS policies and migration history remain unchanged. Production migration adoption requires separate approval. At this closure checkpoint, Phase 1 had not yet been authorized.

The [owner-verified inventory](database-access-review.md#owner-verified-production-inventory) includes PostgreSQL 17.12, all five application tables, the previously masked definitions and security settings. Follow-up metadata confirmed the absence of production migration and seed history. The [migration evidence](database-access-review.md#migration-evidence) supports structural agreement only. Applied versions remain unknown.

### Local implementation

The independent dev and test projects started on Docker Engine 29.10.1 (ARM64) with Supabase CLI 3.6.0 and PostgreSQL 17.12. Each passed an empty SQL rehearsal followed by a committed local bootstrap, without a destructive reset. Both passed schema counts, constraints, cascade, identity configuration, role filtering, denied writes and history reads, sequence restrictions and new-object privilege probes. Anonymous REST checks confirmed content counts and denied history reads in both environments. Storage checks covered three buckets, 19 synthetic PNGs per project, public downloads, listing and policy inventory.

The local application run passed route generation, typecheck, ESLint, all 45 regression tests and the production build (15/15). Nine HTTP routes returned 200, including both teacher pages. The rendered catalogue included synthetic content and omitted the inactive game. HTTP checks do not establish interactive gameplay, device behaviour or authenticated API session behaviour.

### Final security review

The original development and test Docker bindings were unrestricted. A separate review stack used a bridge configured with host_binding_ipv4 set to IPv4 loopback. Docker Desktop still published both ports on IPv4 and IPv6 wildcard addresses. The start and resume checks rejected this configuration and stopped the review stack. No application schema was loaded there. The earlier runner blocked the original networks. Host settings and existing volumes were preserved.

A bounded verification of the existing local test project passed column types, nullability, defaults, check expressions, policy predicates, role and sequence restrictions, Storage and anonymous REST. This run temporarily used the original published ports and stopped the services on exit. It was separate from the rejected loopback startup. Standalone route generation, typecheck, lint, 45 tests and a 15/15 build passed using synthetic local configuration. Interactive gameplay was not repeated.

### Standard runner verification — 15 December 2026

After the owner enabled localhost publication by default in Docker Desktop, both existing projects passed `resume`, `verify`, `app` and `stop`. Docker and macOS `lsof` agreed on exactly `127.0.0.1` and `::1` for dev API/database ports 56321/56322 and test ports 56421/56422. Project, network membership, volumes and PostgreSQL 17.12 socket checks passed. Both runs repeated the SQL, Storage and anonymous REST checks above, route generation, typecheck, lint, 45/45 tests, 15/15 build and nine HTTP checks. All 15 project containers were stopped afterwards with no remaining listeners on the checked API, database or smoke server ports.

Seven isolation tests passed, including simulated Linux listener output and IPv4-only mappings. Fresh startup and bootstrap were not repeated against existing resources. See the [runbook](../README.md#local-database-checks).

### Owner-verified local environment

The owner verified these results in macOS Terminal after resolving the Docker compatibility issue on macOS 13.4.1. Docker Engine was running and `docker info` returned the Server section.

| Component | Owner-reported result |
| --- | --- |
| Host | macOS 27.3, ARM64 |
| Docker Desktop | 4.102.0 |
| Docker CLI and Engine | 29.10.1 each |
| Docker context | `desktop-linux` |
| Docker resources | 8 CPUs, 3.825 GiB available memory |
| Supabase CLI | 3.6.0 |
| Node.js and npm | v24.24.0 and 11.21.3 |
| Homebrew | 7.0.21 |

The runner uses psql inside the database container. A host installation is optional. Before Phase 1, review recovery procedures and obtain separate owner approval.

## Phase 1A–1D · Local implementation checkpoint

The local SSR routes use a fixed loopback origin and return 404 outside the gated development runtime. The first profile migration creates owner-readable Player and Teacher rows with client writes denied. Profile onboarding and Teacher activation belong to a later stage. Public signup remains closed pending privacy and eligibility decisions and verification of the provider-side signup controls.

Use the existing isolated runner to exercise the Auth checkpoint:

```sh
node supabase/local/run.mjs test resume
node supabase/local/run.mjs test auth-test
node supabase/local/run.mjs test stop
```

The test task applies the profile migration only to the verified test database and generates synthetic Auth identities and verification links. It tests real JWT ownership, client write denial, email confirmation, recovery token replay, password reset and SSR callback cookies. Synthetic identities remain in the isolated test database. For development, run `dev resume` then `dev auth-dev` and open the loopback sign-in route on port 56331. Stop with `dev stop` after closing the application.

### Phase 1D · Local SMTP verification complete

A separate `englishquest-mail` project captures Supabase Auth mail in Mailpit. The verification and recovery templates target the local SSR confirmation route. Local integration checks passed for registration, confirmation delivery and resend, recovery delivery and password reset through application forms. The checks confirmed resend throttling, one-time links, old-password rejection and successful retries after a simulated SMTP outage. The existing development and test projects retain their original network, volumes and configuration.

Public registration remains closed pending privacy, eligibility and provider-side controls. Production email configuration and Phase 1E remain outside this checkpoint. See the [local mail runbook](../README.md#local-auth-mail-checks).

## Phase 1E–1H · Local account checkpoint

Local builds include Google PKCE initiation and callback, Player and Teacher onboarding, predefined avatars, workspace navigation, account settings and Game Hub. Google stays hidden on the standard local stacks. No Google account or OAuth credential has been configured, and the external flow remains unverified. See the [provider configuration and remaining checks](ARCHITECTURE.md#local-account-experiences-through-phase-1h).

Isolated checks passed for JWT profile ownership, Teacher activation, onboarding, profile edits, Game Hub, and synthetic account deletion with fresh password verification. The local production build returned HTTP 404 for the protected Auth and account routes and HTTP 200 on all nine existing public smoke routes.

Public Auth routes remain disabled in production builds. Google-only recent reauthentication and deletion, external provider verification, production registration eligibility and an end-to-end secure email-change confirmation remain open. No production Auth or database setting changed.

### Local Auth rendering and UI refinement

The Google provider check runs at request time beneath a Suspense boundary. Auth and account layouts also provide a fallback for request-specific content. Cache Components remain enabled, and user session data stays request-scoped.

Registration uses a light, centred card with keyboard-operable Player and Teacher choices. The organisation field appears for Teacher only. Password fields include accessible visibility controls. The desktop sign-in dialog moves focus to email and returns it to the navigation control on close. At mobile width, sign-in opens a dedicated page. These interactions were verified at desktop and 390 px widths in the isolated local preview.

### Auth route and catalogue review

Phase 1 pages that read URL parameters or account state now put those reads beneath page-level Suspense boundaries. The sign-in and registration surfaces use the shared EnglishQuest wordmark, a local-test indicator and distinct Player and Teacher icon cards.

The public catalogue snapshot contained mismatched descriptions for Hangman, Sentence Scramble and Who Is It?. The isolated preview applies a local data-only editorial overlay using the gameplay descriptions in the README. The source snapshot, original image assets and production database retain their original contents.

### Consolidated Phase 1 account refinement

The shared SSR Auth helper waits for an incoming request before creating the Supabase client. This keeps SDK clock reads and session work out of prerendering while retaining Cache Components and the existing RLS checks. The verification form remembers the pending address in a short-lived HttpOnly cookie and reports invalid links, resend throttling and delivery failures. The cookie has no authorization purpose.

Account and Game Hub use shared branded navigation. Onboarding preserves account type and only submits organisation details for Teachers. Avatars use four original vector illustrations with the existing stored identifiers. Account settings separate profile, security and Teacher Space, and the deletion dialog retains password reauthentication.

An isolated synthetic browser flow covered registration, Mailpit confirmation, onboarding, workspace switching, Game Hub, settings, sign-out and sign-in. Login, registration, verification, recovery, reset, onboarding, both profiles, settings and Game Hub were checked at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 pixels. The sampled layouts had no horizontal overflow or black backgrounds. Keyboard checks covered sign-in focus, avatar selection, settings disclosures and cancellation of deletion. Public signup and external provider configuration remain outside this checkpoint.

### Final local Phase 1 visual pass

The home, Game Hub and account screens share one header. Signed-in users see their display name and avatar with account links. Guest navigation keeps access to public games and practice. The local avatar catalogue has twelve original character illustrations. A forward-only constraint migration preserves all four existing identifiers and restricts writes to the approved set. Settings links expose the active section and registration shows the existing twelve-character password requirement.

Synthetic browser checks covered guest and signed-in navigation, keyboard menu dismissal and focus return, active settings links, and saving a new avatar. Home, Game Hub, both profiles, onboarding, settings, sign-in, registration, verification, recovery and reset were checked at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 pixels. No horizontal overflow was measured. At 320 pixels the account menu controls measured 44 px high and sign-in used the full-page route.

### Approved Phase 1 visual references

The approved screenshots are tracked separately from application artwork. The shared avatar dialog offers twelve original illustrated people, twelve original illustrated animals and four icons. It keeps existing identifiers and only commits a selection when the user confirms the dialog and saves the form. See the [design references](design-system.md#approved-phase-1-screen-references).

### Approved Phase 1 screen implementation

The seven approved screen references are archived in the design system. Browser captures for all seven views were compared with the supplied references. The implementation uses original portrait and animal sheets and original decorative illustrations. The account screens use actual local account information and Game Hub retains the live local catalogue and original covers. Sample-only controls in the references were omitted.

Browser checks covered all seven views at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 pixels. The avatar dialog stayed within the viewport and no horizontal page overflow was observed. The isolated browser verified category switching, keyboard cancellation, persistence of a new animal avatar, desktop login focus and mobile full-page sign-in.

The account menu stores the active workspace as a presentation preference in Supabase Auth user metadata. The server verifies Teacher capability through the existing profile row before accepting a Teacher switch or resolving the preference. The shared sign-in identity, settings and sign-out apply to both spaces.

### Phase 1I local testing and security

The isolated Auth runner exercised real JWTs for both profile tables. It verified owner access, cross-account read and write restrictions, denied deletes, non-authoritative user metadata, session refresh and refresh-token revocation. Four workspace preference changes preserved the Auth identity, avatar and both profile rows. The database runner passed schema and grants, Storage and anonymous REST assertions. Both runners verified Docker and OS loopback listeners.

Mailpit exercised signup verification, SMTP failures and retry, recovery and replay denial, password updates, secure email change with both addresses, Teacher activation and reauthenticated deletion of a synthetic account. The application rejects onboarding for an existing profile, keeping Teacher activation separate from workspace switching. Secure email change now reports pending feedback after the first confirmation and success after the final PKCE callback. See the [session and email architecture](ARCHITECTURE.md#local-account-experiences-through-phase-1h).

An isolated browser confirmed that all 28 avatar options appeared across the three categories, tested Escape cancellation and verified persistence of a saved avatar. It also checked activation without a workspace change, both switch notifications, notification dismissal, sign-out, the signed-out Teacher Profile guard and guest Hangman Teacher Mode access. Route type generation, TypeScript, ESLint, all 48 application tests, all 7 isolation tests, the production build and nine public HTTP smoke checks passed. The build kept local Auth routes disabled.

Final visual approval remains pending. Google OAuth, Google-only reauthentication and sensitive account operations remain unverified. Session refresh and revocation were exercised. Wall-clock access-token expiry, external delivery and production permissions were outside these checks. Public registration remains disabled pending eligibility and safeguarding approval. Phase 1J has not started.

### Isolated Google OAuth setup

Use the Google Web OAuth client in testing mode with named test users. Register application origin `http://127.0.0.1:56631` and redirect URI `http://127.0.0.1:56621/auth/v1/callback`. The app callback is `http://127.0.0.1:56631/auth/google`. The reviewed Supabase configuration keeps nonce verification enabled and disables email and SMS signup and anonymous sign-in. Google test users can create local accounts via OAuth.

Enter `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET` in the Git-ignored `.eq-local/oauth/.env`. Keep that file private. The runner uses a dedicated Docker project and synthetic database. The mail stack shares the OAuth port range and must be stopped before OAuth starts. Stop any running Next.js development process in this checkout using its terminal before launching the OAuth app so the app can acquire the dev lock.

First start from the repository root:

```sh
node supabase/local/run.mjs oauth oauth-check
node supabase/local/run.mjs oauth start
node supabase/local/run.mjs oauth bootstrap
node supabase/local/run.mjs oauth oauth-app
```

Open [local sign-in](http://127.0.0.1:56631/sign-in). To stop, exit the app with Ctrl+C and run `node supabase/local/run.mjs oauth stop`. To restart with the same configuration, run `node supabase/local/run.mjs oauth resume` followed by `node supabase/local/run.mjs oauth oauth-app`. Bootstrap runs only for a newly created empty project. Stop preserves its volumes. Credential changes require recreating the OAuth Auth service under separate review because resuming existing containers preserves their configuration.

Keep each credential assignment on a single physical line. A wrapped value can cause the CLI to reject the environment file before any services start. The runner reports a fixed diagnostic without printing CLI output and can reuse the verified empty OAuth bridge left by an interrupted first start. Existing containers or volumes still block a fresh start.

The corrected OAuth setup passed CLI startup, service health, Docker and OS loopback checks, synthetic bootstrap and local sign-in rendering with the Google control. The provider consent and callback flow remain open for interactive testing.

#### Local Google tester enforcement

Manual consent succeeded for both a listed and an unlisted Google account. The local Supabase config now declares a Before User Created hook for signup and a Custom Access Token hook for new and refreshed sessions, including accounts already in the database. The token hook reads trusted Auth identity data and requires a confirmed Google email. The hooks use a private, default-deny tester table. They preserve Google's email verification and use the existing OAuth scopes.

Maintain one approved email per line in the Git-ignored `.eq-local/oauth/testers.txt`. Run `node supabase/local/run.mjs oauth oauth-policy` on a verified running OAuth stack to apply the list and run the transactional hook checks. An empty list denies access. The runner checks both hook settings on the Auth container before starting the app or resuming services. In-flight access JWTs retain their normal expiry semantics.

Only the isolated OAuth Auth container was replaced with the reviewed hook settings. The existing database and Storage volumes were retained. Docker health and loopback checks passed. With the private tester list loaded, a live Supabase token-issuance probe denied an existing unlisted Google identity and issued two sessions for the original approved identity. Those sessions could not read the other profile. The probe used local Auth verification links. Interactive Google consent, signup and callback still require browser testing with both accounts. Save the private tester list with mode 600 and reload it with `oauth oauth-policy` before testing. An empty list denies all Google accounts.

Use `node supabase/local/run.mjs oauth oauth-content` to import the existing approved local catalogue archive and artwork. The import verified 34 stored images by content hash. It leaves Auth and profile records outside its scope.

All four covers present in the approved archive returned image responses from OAuth-local Storage. Three catalogue entries retain their existing icon fallback. Open [local sign-in](http://127.0.0.1:56631/sign-in) in a fresh browser session for each Google test.

Google OAuth initiation now resolves the Supabase authorize redirect server-side without forwarding browser cookies or headers to Kong. The app preserves the SDK's HttpOnly PKCE verifier and checks the Google destination, Auth state and exact local Supabase callback before redirecting. Auth and Kong logs showed the reported browser 400 at the gateway without a matching Auth authorize entry. Clean requests to the same PKCE endpoint succeeded. The specific rejected browser header or gateway condition was not verified. An integration probe through the real sign-in form returned 303 to Google with a synthetic large browser cookie, and an error callback rendered the EnglishQuest sign-in message. The tester hooks passed their local policy checks. Google consent and exchange still require manual browser verification.

The browser callback regression was isolated to Kong's request-header limit at `/auth/v1/callback`. The logged 400 had no corresponding Auth callback. A synthetic Cookie header above the original 8 KiB buffer reproduced the same 29-byte JSON response. The OAuth runner applies a bounded `4 32k` header buffer only to its own Kong container and checks the setting after service startup. The callback and session hooks are unchanged. Local site-URL fallback errors now redirect to the EnglishQuest sign-in message without retaining callback parameters.

Run `node supabase/local/oauth-callback-test.mjs` while the OAuth app and services are running. It exercises real PKCE initiation, provider-denial and invalid-state callbacks through Kong, the friendly error screen and rejection above the new bound. The probe does not contact Google. A successful provider code exchange still requires the approved tester's manual browser check.

#### Owner-verified Google browser retest

After `1f39321`, the owner confirmed that the approved Google account signed in and reached Game Hub with its existing profile. The unapproved account returned to EnglishQuest sign-in with “Google sign-in could not be completed.” All five playable game covers loaded and neither flow displayed raw JSON. Sanitised Kong and Supabase Auth logs confirmed the approved exchange returned HTTP 200. The unapproved callbacks reached Auth, but each PKCE exchange returned HTTP 403 with the tester-policy rejection. No successful exchange or access token was issued for those requests, and an aggregate check found no retained Auth session for an unapproved Google identity in the rejection window. EnglishQuest only writes the application session after a successful exchange.

#### Phase 1I targeted authentication follow-up

A local GoTrue instance issued a genuine eight-second access JWT for the existing approved Google identity. PostgREST rejected it after expiry. Next.js refreshed that session on a protected route, rotated its refresh token and retained the same account UUID. The temporary issuer had a loopback-only binding and was removed after testing. No existing Auth configuration changed. With a real approved Google session, the other Google account's Player and Teacher rows were inaccessible for both reads and updates.

Google-only sessions now fail the password reauthentication gate at the server action. Direct calls to change email, change password and delete the account redirected to reauthentication, and those controls remained absent in the Google-only settings. Positive Google-only sensitive operations remain open pending an approved way to verify fresh Google authentication for the same identity. Account selection and consent alone are insufficient evidence of recency. See [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect).

At this checkpoint first-time Google onboarding still required a second tester. See the [subsequent verification](#google-onboarding-and-player-navigation).

#### First-time tester and provider reauthentication decision

The isolated allowlist hooks and callback regression passed. The private tester file contained one entry during this preparation check. For first-time onboarding, add a second account with no local Auth identity to the Google test audience and to `testers.txt`, then reload the list with `node supabase/local/run.mjs oauth oauth-policy`. Open [local sign-in](http://127.0.0.1:56631/sign-in) in a fresh browser session. Verify that Google confirmation leads directly to profile setup, save the profile, then sign out and sign in again. The same profile should open without repeating onboarding.

Google account selection and consent can reuse an existing Google session. Google documents an optional signed `auth_time` claim, but the current Supabase PKCE exchange has no verified Google `auth_time` contract for the application. A new Supabase session therefore supplies no evidence that the Google account was recently reauthenticated. A provider-based step-up would need trusted recency and the same Google subject bound to the existing Supabase user. See [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) and [Supabase Google sign-in](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).

Supabase's `reauthenticate()` sends an email or phone OTP. Its documented nonce flow applies to password changes. MFA can supply authenticator assurance but would add factor enrolment and action-specific challenge checks. Neither mechanism is configured as a verified step-up for these Google-only operations. The existing server restrictions on email change, password change and deletion remain in force. Secure, identity-bound authorisation for Google-only sensitive operations is a public launch blocker. See [Supabase password security](https://supabase.com/docs/guides/auth/password-security) and [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa).


#### Google onboarding and Player navigation

The owner verified first-time Google sign-in, avatar selection, profile creation, the post-onboarding destination, sign-out, subsequent sign-in and profile persistence without repeated onboarding. A subsequent server check found two distinct allowlisted users with confirmed email, Google identities and owned profiles. The existing-profile onboarding guard also passed.

Google sign-in requests `prompt=select_account`. A live initiation probe verified that Google received the prompt, and a separate local sign-out probe confirmed session-cookie clearing, rejection of the revoked refresh token and protection of the signed-out profile route. Account selection does not prove recent Google authentication.

Player sign-in, completed onboarding and selection of Player Space land on the homepage. Teacher Space retains its destination and links to the homepage catalogue. Legacy `/hub` requests redirect to the homepage. The existing catalogue and covers remain on the same entry point for guests and signed-in users.

Public launch still requires final visual approval, a verified Google-only sensitive-operation step-up and resolution of public account eligibility and child-safeguarding requirements. Production database migration adoption and permission hardening remain separate. Phase 1J has not started.

### Colors Practice

Colors is available at `/learning/colors` from Learning / Practice. Explore and Listen & Find share 16 color definitions. The listening quiz accepts an answer after pronunciation completes. Accent and speed persist when switching views.

The local preview uses 64 prerecorded MP3s generated through Azure Speech Standard (S0) with trial credits, using en-GB-SoniaNeural for UK and en-US-GuyNeural for US. Each accent has 16 color names and 16 example phrases. The source manifest matches the typed dataset, including Grey/Gray. All 64 files passed MP3 format and frame checks and were served byte-for-byte over loopback HTTP. Explore uses both clip types, while Play Colors and Listen & Find reuse the name clips. The shared player tries the MP3 first at the selected speed.

The development-only audio route serves approved filenames from the Git-ignored `.eq-local/azure-speech/generated/colors/` directory on the loopback preview. Recordings, generation tools and credentials stay outside `public/` and Git. The production build excludes the recordings and the route returns 404 outside development.

[Microsoft Azure Product Terms](https://www.microsoft.com/licensing/terms/product/MicrosoftAzure/all) grant paid-tier TTS customers use of prebuilt neural output, including commercial use. [Azure free account guidance](https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account) describes applying trial credits to otherwise paid usage. These sources do not expressly confirm public redistribution for this S0 trial-credit batch under the applicable subscription agreement. Confirm that right before tracking or deploying the recordings.

Local browser checks covered 320–1920 px, category filters, UK/US spelling, audio cancellation on settings changes, correct and incorrect answers with US speech, round progression and reset, and Explore after reloading the quiz. The browser exposed no on-device UK voice, so the unavailable-audio state and disabled score inputs were verified for UK. The isolated production build and all 52 automated tests passed.

In manual browser testing, the owner confirmed that the utterance reported Samantha (en-US) for US and Daniel (en-GB) for UK at playback time. Both still sounded like the same female voice to the listener. The temporary diagnostics were removed. Browser TTS remains a temporary exact-locale fallback when a static clip is missing or fails. If playback is unavailable, Colors shows a message and leaves the listening question unscored.

### Numbers Practice

The Learning & Practice catalogue links to `/learning/numbers`. Explore includes 29 entries from the local Numbers generation manifest, with filters for 0–10, 11–20 and tens from 30–100. Listen & Find offers four distinct answers and enables scoring after completed audio playback. The filtered Play Numbers sequence reads the number names in order.

The 116 static MP3s come from the supplied Azure Speech Standard (S0) batch: 29 number names and 29 phrases per accent, with en-GB-SoniaNeural for UK and en-US-GuyNeural for US. The development route serves these clips from the Git-ignored `.eq-local/azure-speech/generated/numbers/` directory on the loopback preview. The shared player prioritizes them and keeps exact-locale browser TTS as a fallback. All 116 clips matched the source manifest and passed MPEG frame and byte-for-byte loopback HTTP checks. The recordings remain outside Git and production builds pending the same redistribution-rights confirmation as Colors Practice.

Browser checks covered Explore and quiz layout from 320 to 1920 px, keyboard filtering and answering, UK/Slow quiz playback, score reset, and starting and stopping the playback sequence.

### Food & Drinks Practice

Learning & Practice links to `/learning/food-and-drinks`. The topic uses the shared Practice shell, cards and vocabulary interaction flow. Its typed content mirrors the 36-entry Azure generation manifest. Explore supports six categories, separate word and phrase playback, and Play All for the displayed filter. Listen & Find offers four distinct answers, reuses the word clips and enables scoring after completed audio playback.

The supplied Azure Speech Standard (S0) batch contains 36 word clips and 36 phrase clips per accent. UK uses en-GB-SoniaNeural and US uses en-US-GuyNeural. All 144 recordings matched the manifest and passed MPEG frame and byte-for-byte loopback HTTP checks. The local development route serves recordings from the Git-ignored `.eq-local/azure-speech/generated/food-and-drinks/` directory, with exact-locale browser TTS as fallback. The same redistribution-rights requirement as Colors and Numbers applies. Keep these MP3s outside Git and production builds until the applicable rights are confirmed.

### Animals, Days and Months Practice

Learning & Practice links to `/learning/animals`, `/learning/days` and `/learning/months`. The shared guest-accessible Practice flow serves 24 animals, seven ordered days and twelve ordered months. Calendar panels show the supplied abbreviations and month numbers. The quiz samples four answers from the full topic, including when Explore filters show fewer than four entries.

The supplied Azure Speech Standard (S0) batches contain 96 Animals, 28 Days and 48 Months clips. UK uses en-GB-SoniaNeural and US uses en-US-GuyNeural. The loopback development audio route serves the Git-ignored recordings with exact-locale browser TTS as fallback. Redistribution remains subject to the same unresolved requirement as Colors, Numbers and Food & Drinks. Keep the recordings outside Git and production builds until the applicable rights are confirmed.
