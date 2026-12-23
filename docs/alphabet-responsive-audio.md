# Alphabet Practice: responsive layout and audio playback

## Audio provenance and release rights

The owner recovered the original Google Colab vocabulary generation script. It used Python `edge_tts` with Microsoft Neural voices. The script confirms the source for the vocabulary recordings under `uk/words/` and `us/words/`. The provider and voices used for the separate A–Z letter-name recordings remain unverified.

| Accent | Preferred pronunciation voice |
| --- | --- |
| British English (`en-GB`) | `en-GB-SoniaNeural` |
| American English (`en-US`) | `en-US-GuyNeural` |

Kokoro samples were evaluated and were not approved. The preferred Microsoft voice IDs record a listening preference. Public redistribution and commercial usage rights for the existing Edge-generated files remain unresolved. Retain the assets for local use and do not generate or publish distribution assets through `edge_tts` until the applicable rights are confirmed. Keep future Practice playback keyed by accent and content, with provider-specific generation outside the application.

## Playback behavior

- Play A–Z starts the alphabet from A. Pause A–Z cancels the current track and the remaining sequence. Replay A–Z starts a new sequence from A. The replay action is also available after Z finishes.
- Normal uses 1.0x playback rate; Slow uses 0.7x with pitch preservation requested from the browser. Changing speed applies to the current track and all subsequent tracks without restarting the sequence.
- A single letter or example word interrupts alphabet playback. Changing accent, switching mode, leaving the page or unmounting cancels outstanding audio. The quiz history navigation remains in place.
- Word audio paths replace spaces with underscores to match the supplied `I_Ice_Cream.mp3` asset.
- A playback generation counter and explicit track settlement prevent canceled sequences from resuming or replacing the current button state.

## Responsive layout

Below 640 CSS pixels, the header is compact and non-sticky, Explore shows the existing alphabet directly, and the quiz uses a compact heading, combined score/mistakes card, audio replay controls and a 2-by-2 choice grid. The Explore banner is still available on desktop. Explore uses three columns from 350 to 639 pixels and two below 350 pixels. To keep word names readable and speaker targets at least 44 pixels, the word and speaker stack on narrower three-column cards. Existing desktop layout and audio assets are retained.

## Quiz counters

- Score counts correct answers; Mistakes counts incorrect answers. Each answered question updates only one counter. Both counters persist across Next Question and reset when a fresh quiz starts (including Restart). The counters use the same logic on mobile and desktop.

## Verification (previous audio and layout update)

- Isolated strict TypeScript check of the updated component passed.
- Chromium with simulated audio verified speed changes to current and subsequent tracks, cancellation, replay from A, all 26 tracks, the example word path, quiz replay, next question, restart and unmount cleanup.
- Isolated Chromium layout checks at 320x568, 375x667, 390x844, 412x915, 430x932, 768x1024 and 1440x900 passed: expected grid columns, all 26 cards, no horizontal overflow, and four initial quiz choices visible at the tested mobile sizes.
- A real supplied US A.mp3 was decoded and played in muted headless Chromium: about 2.02 seconds at 1.0x and 2.68 seconds at 0.7x (one measurement, including browser startup overhead).
- Full Next.js production build, real-device Safari/iOS autoplay, audible pronunciation quality and full project regression suite still require validation.

## Verification (counter update)

- Strict TypeScript check of the updated component passed.
- Isolated Chromium tests at 390x844 and 1440x900 verified correct and incorrect answers, multiple mistakes, counter persistence across questions, disabled answer choices after submission, reset on a new quiz and re-entry from Explore. No horizontal overflow was observed. Audio was simulated. Full Next.js navigation and production build were not tested in this update.

## Manual acceptance checklist

1. Start A–Z, switch to Slow during a letter, then switch to Normal during a subsequent letter.
2. Pause during playback and ensure no later letter plays. Replay starts from A.
3. Play the entire alphabet, verify Replay appears after Z, and switch between US and UK.
4. Tap a letter or word during the sequence and confirm there is no overlapping audio.
5. Enter Listen & Find, replay the current letter at each speed, answer, and advance to the next question.
6. Leave the activity while audio is playing and return without refreshing. Verify silence and a fresh session.
7. Check that correct answers increment only Score, wrong answers increment only Mistakes, and restarting resets both.
8. Check desktop layout and real mobile audio behavior, especially Safari on iOS.

## Desktop quiz controls and compact banner

- Explore retains its separate Play/Pause/Replay A–Z toolbar control. Listen & Find uses only the existing in-game replay button; there is no duplicate toolbar Play Sound action. Normal/Slow and US/UK remain available in both modes.
- At 640 pixels and above, the quiz introduction retains its blue background, music icon, title and prompt in a compact horizontal layout. The Explore feature banner and existing mobile layout are unchanged.
- Previous isolated Chromium verification (before removal of the duplicate toolbar action) at 640, 768, 1024, 1440 and 1920 pixels confirmed pixel-identical Explore feature banners and a quiz banner reduction from 222 to 106 CSS pixels in the test harness. At those widths and 390 pixels, replay used the current letter, Normal/Slow rates were respected, counters remained unchanged and no horizontal overflow occurred. Previous audio, layout and counter checks also passed; strict TypeScript reported no errors. Audio was simulated for this update; full Next.js build and real-device testing remain outstanding.

## Final quiz navigation and restart controls

- Desktop Restart appears in the compact quiz banner; mobile Restart remains in the quiz heading. Both invoke the same reset action, cancel the previous audio, clear score, mistakes and feedback, generate a fresh question and play its letter. The accent and playback speed remain unchanged.
- Selecting the already active mode does not interrupt playback or reset a quiz. Leaving Listen & Find stops audio; entering again starts a fresh game. The Explore A–Z control returns to its initial state after switching modes.
- Restart does not create an extra browser history entry. Browser Back returns to Explore; Forward re-enters a fresh quiz without unsolicited audio, which can be played with the existing in-game replay control.
- Strict TypeScript checking passed for the updated component. Isolated Chromium checks with simulated audio passed at 320x568, 390x844, 640x800, 768x1024, 1440x900 and 1920x1080: mode-specific toolbar visibility, one visible Restart control, both counters, feedback reset, active-tab behavior, browser Back/Forward, playback cancellation, speed, overflow and unmount cleanup. Full Next.js navigation integration, production build and physical device testing are still outstanding.
