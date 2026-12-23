# Memory Quest — asset integration

Use the supplied public paths. Cover is 1376 × 768; preserve title and chest when fitting the existing catalogue aspect ratio. Both card states are 480 × 640 with alpha; use a fixed grid cell and object-fit: contain. Both chest states use an 800 × 600 canvas and common bottom alignment; visual geometry differs slightly between the illustrations, so use a simple transition rather than assuming a rigged lid. Parchment is 1200 × 800; avoid stretching ornate edges on mobile. Use live HTML text and controls, not mockup screenshots.

Guest-accessible solo game with Welcome, Setup, Gameplay and Results. Animals, Food & Drinks, Colors, Numbers and Mixed each support Easy (6 pairs, 4 columns × 3 rows on desktop), Medium (9 pairs, 6×3) and Hard (12 pairs, 8×3). The game keeps settings in session state. Round creation upgrades a legacy 8-pair Medium input to 9 pairs when rebuilding the deck. One word and one visual per pair; sample without replacement, deduplicate normalized words and visual identifiers, including Mixed. Lock third-card input during mismatch (1200ms); matched cards stay revealed. Time starts on first reveal and stops on final match. Count one move per two distinct selections. No score, lives, time limit, XP or leaderboard. Replay reshuffles and resamples.

One audio channel logically at a time: book open, then success, then pronunciation only after match. Wrong pair closes once audibly. Final match pronunciation precedes chest-open and quest-complete. Independent effects and pronunciation toggles; UK/US using existing supported pronunciation mechanism. Matched pairs may replay pronunciation. No audio clues before matching. Use completion/error/cancellation events; prevent stale effects building up, do not block gameplay on sound. Cancel pending audio and timers on restart/navigation/unmount. Do not include unapproved Azure assets or create paid API calls.

Local implementation only; no push, deploy or production database modifications.


The standalone route is `/games/memory-quest`. The development catalogue adds a preview entry on loopback and defers to the existing database entry if one is present. This preview setup requires no database writes. Word audio uses the shared MP3 pronunciation player for the selected accent. A missing recording leaves the game playable.

Matched words play in match order. The results screen waits for the current round's pronunciation queue to settle before the treasure animation and effects. Restarting, leaving, muting pronunciation or changing accent cancels the previous pronunciation requests.

For board layout regressions, start each difficulty at 1280×720, 1366×768, 1440×900 and 1920×1080. Check that the header, statistics, settings, audio controls, board and chest are within the viewport, with no page overflow and cards at a 3:4 aspect ratio. At narrower widths, keep natural vertical scrolling and check that all controls and cards fit horizontally.

On phones in portrait, use 3×4 for Easy, four columns with two centred cards on the fifth row for Medium, and 4×6 for Hard. Short landscape viewports use wider grids. The board fits the available width and height while allowing vertical scroll when the minimum readable card size requires it. On these layouts, use Settings for sound effects, pronunciation and accent.
