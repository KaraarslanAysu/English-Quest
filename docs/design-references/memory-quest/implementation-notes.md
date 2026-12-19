# Memory Quest — asset integration

Use the supplied public paths. Cover is 1376 × 768; preserve title and chest when fitting the existing catalogue aspect ratio. Both card states are 480 × 640 with alpha; use a fixed grid cell and object-fit: contain. Both chest states use an 800 × 600 canvas and common bottom alignment; visual geometry differs slightly between the illustrations, so use a simple transition rather than assuming a rigged lid. Parchment is 1200 × 800; avoid stretching ornate edges on mobile. Use live HTML text and controls, not mockup screenshots.

Guest-accessible solo game; Welcome, Setup, Gameplay, Results. Animals, Food & Drinks, Colors, Numbers, Mixed; 6/8/12 distinct pairs. One word and one visual per pair; sample without replacement, deduplicate normalized words and visual identifiers, including Mixed. Lock third-card input during mismatch (1200ms); matched cards stay revealed. Time starts on first reveal and stops on final match. Count one move per two distinct selections. No score, lives, time limit, XP or leaderboard. Replay reshuffles and resamples.

One audio channel logically at a time: book open, then success, then pronunciation only after match. Wrong pair closes once audibly. Final match pronunciation precedes chest-open and quest-complete. Independent effects and pronunciation toggles; UK/US using existing supported pronunciation mechanism. Matched pairs may replay pronunciation. No audio clues before matching. Use completion/error/cancellation events; prevent stale effects building up, do not block gameplay on sound. Cancel pending audio and timers on restart/navigation/unmount. Do not include unapproved Azure assets or create paid API calls.

Local implementation only; no push, deploy or production database modifications.


The standalone route is `/games/memory-quest`. The development catalogue adds a preview entry on loopback and defers to the existing database entry if one is present. This preview setup requires no database writes. Word audio uses the shared pronunciation player with an installed local voice for the selected accent. A missing voice leaves the game playable.
