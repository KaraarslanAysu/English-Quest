# Sentence Scramble: responsive gameplay

The existing Solo and Teacher gameplay component shares a compact mobile layout. Desktop layout, scoring, answer matching, navigation, and the teacher result dialog are preserved.

## Mobile layout

- Back and Restart share a row above the title. Score and Mistakes share a summary with the completion progress; the redundant question counter is hidden.
- Inline feedback replaces the short instruction and appears immediately above the answer area. Existing desktop translation content is hidden on mobile; no new translation is introduced.
- Answer words wrap and scroll vertically within a maximum 148px word area. Adding a word scrolls that area to the latest word; clearing the answer resets its scroll position. Word controls retain a 44px minimum height.
- Solo success temporarily hides the word bank, hint control and hint message. Next Challenge or Finish Adventure takes the full action row. The next question restores the normal controls and clears feedback.
- Teacher Mode retains its existing result dialog, retry and answer reveal behaviour.
- Layout applies at widths up to 680px, and short landscape touch viewports up to 960px. Longer word banks and short screens may still require page scrolling.

## Verification

The updated component and its dependencies passed a scoped TypeScript check and the four existing gameplay unit tests. An isolated Chromium harness rendered the actual React component using the project typography tokens and a minimal global stylesheet (not the full Next.js application). Initial short-question layouts were checked at 320×568, 375×667, 390×844, 412×915, 430×932 and 680×900. The complete three-question Solo flow, incomplete/incorrect/correct feedback, restoration of controls, long-answer scrolling with a synthetic 24-word question, restart, and Teacher Mode retry/reveal/correct dialog were exercised. Initial desktop screenshots before and after the patch were pixel-identical in this harness at 1024×768, 1440×900 and 1920×1080.

Run the full project typecheck, lint, test suite and build locally before committing. Also verify the actual Next.js navigation and touch scrolling on a physical phone.
