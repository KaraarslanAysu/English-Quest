# House Explorer responsive layout

The existing SVG artwork, item data, speech calls, room-matching rules and desktop drag-and-drop interaction remain in place. The game route uses `games/house-parts/HousePartGame.tsx`; the similarly named component under `components/` is not part of this layout change.

## Layout

- Above 960 CSS pixels, the original two-column layout and visual styling are retained. The previous inline grid declaration is now scoped to the game in its stylesheet.
- At widths of 960 CSS pixels or less, the house, interaction feedback and four-column item palette are stacked. The header and three statistics use compact spacing; the progress counter and track remain visible.
- The house uses a responsive coordinate space of 1260 × 820 derived from the existing 1408 × 792 SVG. The mobile artwork and drop zones share that coordinate space, including the SVG's existing inner translation and scale. The surrounding paper is cropped horizontally; the house illustration itself is unchanged.
- Room matching continues to use the existing item selection followed by room selection. Feedback is available immediately beneath the house on narrow screens, using text as well as colour. Short screens may scroll vertically rather than shrinking touch targets excessively.

## Verification

An isolated Chromium harness rendered the actual React game and SVG with local fixture data (12 items) and mocked Supabase and speech synthesis. The checks covered horizontal overflow, room-zone alignment, compact statistics, touch selection, incorrect and correct placement, completion and restart. At 390 × 844 and 430 × 932 the initial game fitted in the viewport. The desktop screenshots at 1280 × 800 and 1440 × 900 matched the original implementation pixel for pixel in the harness, and desktop drag-and-drop passed. Nine viewport sizes were checked in total.

TypeScript and the 33 existing regression tests passed in the reconstructed source workspace. Targeted ESLint reported no errors and the existing image optimisation warning. These checks do not replace testing the actual Supabase assets, speech playback, physical mobile devices or a full Next.js production build.

## Mobile furniture placement and compact status controls

- The original desktop furniture positions remain the default. Scoped CSS custom properties override nine item positions or dimensions at widths of 960 CSS pixels or less. Desk lamp, wardrobe, shower, mirror and plant are adjusted to fit their rooms; bed, sofa, television and fridge are refined to leave clearance for adjacent furniture and room edges. Toilet, sink and oven retain their original positions.
- The three statistic cards use compact 11px text and reduced padding. The item count shares a row with the progress track, reducing the vertical footprint without changing the displayed values.
- The mobile feedback region reserves two lines and allows internal scrolling if a longer message requires it. Changing feedback does not move the item palette. Item cards and their illustrations are approximately 10% smaller while retaining the four-column layout and existing interactions.
- The SVG artwork, room drop-zone coordinates, scoring, item data and completion dialog are unchanged.

### Follow-up verification

A separate isolated Chromium comparison used the previous mobile release as the baseline. At 320 × 568, 390 × 844, 430 × 932 and 768 × 1024, all twelve fixture items could be placed by touch, their element bounds remained inside their corresponding rooms, the room hit zones aligned with the artwork, and feedback did not shift the palette. The completion and restart flows passed. The initial layout fitted the viewport at 390 × 844, 430 × 932 and 768 × 1024; the shortest phone viewport required vertical scrolling. At 1280 × 800 and 1440 × 900 the desktop screenshots matched before and after the change, both initially and after a desktop drag-and-drop placement.

TypeScript and all 33 existing regression tests passed in the reconstructed source workspace. Targeted ESLint completed with no errors and the existing image optimisation warning. The browser checks used fixture illustrations rather than live Supabase assets, so the exact visual composition of the production furniture still needs a local review. A full Next.js production build and live deployment check have not been performed for this follow-up.

## Final mobile furniture alignment

A review with the actual game artwork showed that the desk lamp, bed and toilet needed additional clearance above the room dividers. Within the existing mobile breakpoint (960 CSS pixels and below), their vertical offsets are now 46%, 42% and 37% of the respective room height. Item dimensions and all other coordinates are unchanged. The percentage-based layout continues to scale with the SVG and its room hit zones; desktop defaults remain unchanged.

The isolated Chromium harness checked 320 × 568, 375 × 667, 390 × 844, 412 × 915, 430 × 932, 844 × 390, 768 × 1024, 1024 × 768, 1440 × 900 and 1920 × 1080. All seven narrow-screen runs exercised all twelve fixture placements, room alignment, horizontal overflow, stable feedback, completion and restart. The three wider layouts were compared with the previous version before and after a desktop drag-and-drop placement. Short and landscape viewports may require vertical scrolling. All 33 existing regression tests passed in the reconstructed source workspace. These checks use fixture images and do not establish compatibility with every physical device or the exact final appearance of live Supabase assets. A production build is still to be verified locally.

## Balanced mobile furniture composition

Following a review of the actual furniture artwork, mobile placement boxes have been refined together by room. The desk lamp and bed are slightly larger; the bed shifts left and the wardrobe moves slightly upward. The bathroom mirror moves down, the shower grows and moves upward, and the toilet is unchanged. The kitchen sink and oven have smaller placement boxes with a shared bottom coordinate of 90% of the room height; the refrigerator is slightly enlarged and lowered. The sofa moves forward (downward in the illustration), the television shifts left, and the plant is slightly enlarged and lowered. All coordinates remain proportional to their respective room. The actual visible dimensions and baseline depend on the transparent padding and aspect ratio of each source image.

Only mobile furniture CSS and this documentation change. The existing 960px breakpoint, desktop defaults, room interaction zones, SVG, palette, feedback and gameplay remain unchanged. The isolated Chromium harness passed the seven narrow viewport placement, boundary, feedback, completion and restart checks and the three wider viewport screenshot comparisons (before and after one placement). No horizontal overflow was detected at the ten tested viewport sizes. Fixture images were used, so the exact optical balance of the real Supabase illustrations still requires visual confirmation. The existing 33 regression tests passed in the reconstructed source workspace. No full Next.js production build was performed for this change.

## Randomised furniture palette

Each new House Explorer round shuffles a copy of the active item list using Fisher–Yates. The initial fetch and the shared Restart / Play Again handler establish the palette order. Correct or incorrect placements, ordinary rerenders, and viewport changes do not reshuffle it. Re-entering the game uses the existing session boundary and loads a fresh order. Mobile and desktop share the same palette state; there is no viewport-specific shuffle. The original ordered items still feed the house scene and room validation, preserving furniture coordinates and rendering order. Database records, CSS, scoring and speech behaviour are unchanged. The existing card colour pattern follows palette positions.

Three focused unit tests verify preservation of item identity and room assignments, non-mutation, the Fisher–Yates index range, and small-list behaviour. An isolated Chromium harness with fixture data verified initial shuffling, stable order after both correct and incorrect answers and viewport changes, all twelve placements, Restart, Play Again and route re-entry. TypeScript and all 39 regression tests passed in the reconstructed source workspace. Targeted ESLint found no errors and the pre-existing image optimisation warning. Live Supabase and a full Next.js production build were not verified for this update.


## SVG-aligned room controls and pronunciation

Room interaction and furniture positioning use separate layers. The original furniture boxes and responsive offsets remain unchanged; native room buttons are rendered in a transparent SVG overlay with the same viewBox, inner transform and responsive artwork sizing. Keyboard focus and drag feedback stay within the visible room interiors, below the labels and above the floors. The labels themselves are independent buttons that pronounce the room name using the existing speech handler. Activating a label does not place an item, alter selection or change the score. Native buttons provide Tab / Shift+Tab navigation and Enter / Space activation.

An isolated Chromium harness rendered the actual HouseScene component with fixture furniture and compared its unfocused artwork and furniture positions against the prior version at seven viewport sizes from 320 to 1920 CSS pixels. The comparisons and room/label alignment, pointer, keyboard and drag-event checks passed. The HousePartGame integration was also exercised at 390 × 844 and 1440 × 900 with fixture data and mocked speech synthesis, including label activation with an item selected, correct/incorrect placement, touch, desktop drag-and-drop, completion and restart. All 31 independently runnable regression tests passed. These checks do not verify audible pronunciation, Safari or the full Next.js application. Run the complete local project checks and manually verify room pronunciation and keyboard focus before release.

## Room keyboard focus refinement

The existing dark green keyboard outline is paired with a warm gold inner halo and a low-opacity warm fill. The halo stays inside the SVG-aligned hit target to avoid crossing room dividers. The matching yellow pronunciation label gains a subtle highlight while its room has keyboard focus. Only the focused room's label is highlighted; moving focus removes the previous highlight. The label also retains its own visible keyboard focus. Mobile stroke weights are adjusted for the scaled SVG. Forced-colour mode retains a system highlight outline.

Room and label geometry, tab order, native button handlers, furniture placement, scoring, drag feedback and pronunciation are unchanged. An isolated Chromium harness rendered HouseScene with fixture images at seven viewport sizes (320–1920 CSS pixels). Unfocused screenshots and furniture/control bounds matched the previous release; all four room/label pairs, reverse tab order, Enter/Space activation and pronunciation callbacks passed. HousePartGame fixture integration also passed at 390 × 844 and 1440 × 900, including selection preservation during pronunciation, touch/drag, wrong answers, completion and restart. Full Next.js build, ESLint, audible speech and Safari were not tested in this environment.


## Subsequent local verification

The developer approved the final room focus appearance and ran the full project checks on 12 December 2026 after the Node.js 24 standardisation. TypeScript, ESLint, all 42 regression tests and the production build passed. The earlier isolated harness limitations remain: audible speech and Safari were not independently verified by the harness. See [technical review](technical-review.md).
