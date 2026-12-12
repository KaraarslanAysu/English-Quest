# Hangman mobile layout and teacher sessions

## Responsive gameplay

The shared `HangmanGame` component renders Solo and Teacher Mode. Its scoped `hangman-mobile.css` stylesheet applies compact layout rules below 768 CSS pixels without changing desktop utility classes or the game rules. The notebook theme, artwork, letter colours and feedback remain intact.

On phones, the Back control and mode label occupy the same header row. The heading is approximately 10–11% smaller than the preceding mobile layout, and the introductory word prompt is visually hidden while retaining its accessible text. The drawing frame is 14.5rem, or 12.5rem on viewports at most 720px tall. The original drawing and keyboard remain unchanged. The decorative stamp is hidden and the keyboard remains a seven-column grid. Short viewports omit the decorative footer and reduce surrounding padding.

The teacher hint field accepts at most 150 characters, including pasted input, and shows a live character count. Mobile gameplay hides the inline hint card and shows a compact Show Hint button next to the mistake counter only when a non-blank hint exists. The native dialog displays the complete hint and wraps unbroken text. Continue Playing or Escape closes it without changing the guessed letters or the gameplay layout. The dialog closes when the route is hidden or the viewport switches to desktop. Desktop gameplay keeps its existing inline hint and stamp layout; the mobile button is hidden at widths of 768px and above. Long words and exceptionally short or landscape viewports may still require vertical scrolling; playable content must never be clipped. The result panel can scroll internally on short screens.

## Teacher session lifecycle

The teacher page retains the word and hint when returning from gameplay to edit the same draft. Leaving Teacher Mode through its Back control clears the word, hint, validation error and game-started flag before navigation. A layout-effect cleanup also resets this transient state when React Activity hides the route under Next.js Cache Components, including browser-driven navigation. The launch session is an opaque URL identifier; the teacher word and hint remain in component state, never in the URL or persistent storage.

## Back navigation

Both mode launches use `navigation.ts` to record an opaque in-tab session ID and push a single canonical game URL. Solo gameplay and Teacher Mode form exit call `returnToSetup`: a matching launch uses `router.back()` to reuse the existing setup history entry. Direct links, reloads without a known launch, or stale sessions use `router.replace()` with the canonical setup route instead. This avoids pushing a duplicate setup entry that would send browser Back into gameplay again. The SoloGame subtree is keyed by its launch ID to start fresh on a new launch. The teacher gameplay Back action still returns to the form without discarding its current draft; gameplay and the teacher form share a route.

## Validation

`tests/hangman-teacher-session.test.mjs` exercises the page's actual state handlers in a mocked hook environment: form exit, hidden-route cleanup and gameplay Back. The browser lifecycle and layout were also checked in an isolated Chromium harness using the React Activity component and generated Tailwind styles. This is not a full Next.js or production integration test.

The navigation helper has three additional history-model regression tests in `tests/hangman-navigation.test.mjs`; the shared setup tests also verify Hangman session parameters. The updated project snapshot passed all 32 tests, TypeScript and ESLint on the changed TypeScript sources. Isolated Chromium layout comparisons confirmed no horizontal overflow across eight viewports, keyboard visibility for the sample six-letter word and short hint at 390 × 674 and 390 × 844, and unchanged layout images at the three tested widths of 768px and above. Browser URL navigation was blocked in the test environment, so actual Next.js navigation and the production build remain to be verified locally.

Re-run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build` in the application environment. Confirm both game modes on real phones, especially long words, long hints, result dialogs and navigation out of Teacher Mode. Keep the existing desktop layout unchanged.


### Compact hint update

The updated project snapshot passed 33 regression tests, TypeScript checking and ESLint on both changed React files. A new regression test exercises the teacher hint limit and draft retention. Isolated Chromium checks with a 150-character unbroken hint confirmed that the keyboard fits at 390 × 674, 390 × 844 and 430 × 932. Show more and Show less preserve the keyboard position and display the complete hint. At 320 × 568 and 667 × 375, vertical scrolling remains available. No horizontal page overflow was observed at the seven checked sizes. Full Next.js production build and live-device checks remain outstanding.

### Mobile Show Hint update

The inline hint card is now hidden on phones. The larger drawing and compact Show Hint control use the existing scoped mobile breakpoint. The existing 33 regression tests, TypeScript checking and ESLint on the changed game component passed in the reconstructed project snapshot. Isolated Chromium comparisons confirmed identical desktop/tablet screenshots for both modes at 768 × 1024, 1280 × 800 and 1440 × 900. With a six-letter word and 150-character hint, the keyboard remained visible at 390 × 674, 390 × 844 and 430 × 932. Opening and closing the hint preserved letter selections and keyboard position in the document. Escape restored button focus; blank hints produced no button; resizing to desktop closed the dialog. Eight viewports had no horizontal overflow; small or landscape phones may still require vertical scrolling. Full Next.js build and real-device validation are outstanding.
