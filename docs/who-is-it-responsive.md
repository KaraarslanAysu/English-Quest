# Who Is It? — Character inspection and mobile layout

The character board uses separate sibling buttons for portrait actions and inspection. The eye button opens an accessible native modal containing the original portrait, regardless of marking or guessing mode. In neutral mode, clicking the portrait also opens inspection. Closing the modal does not change the secret character, selected guess, eliminated characters, question count, or question history. No character attributes are added to the preview.

The phone layout uses compact controls, six columns at widths of 380 CSS pixels and above, five columns at 350–379 pixels, and four below 350 pixels. The selected question is already highlighted, so its duplicate text panel is hidden on phones. Question history is collapsible on phones and remains expanded on wider screens. The existing session boundary is unchanged. Wider layouts retain their original arrangement, with the new inspection buttons and updated board guidance.

## Verification

Isolated Chromium checks used the actual React component and question logic with 18 fixture records and substitute portraits instead of live Supabase data. Widths 320, 375, 390, 412, 430, 768 and 1440 CSS pixels were checked for horizontal overflow and modal fit. Normal inspection, Escape, close controls, backdrop dismissal, marking and restoration, inspection during both modes, question history, incorrect and correct guesses, and restart were exercised. Strict TypeScript checking passed for the component and question logic using the fixture client. Production build and live Supabase integration were not checked.

On the deployed application, verify the original portrait detail, touch targets, narrow-phone scrolling, and the fresh-session behavior when leaving and re-entering the game. Keep the existing GameSessionBoundary route wrapper.

## Compact question and history panels

On phones (up to 760 CSS pixels), the board guidance is shortened and question-builder spacing is reduced. Switching categories resets the question list to the first option without changing the existing selection or answer logic. History keeps the original chronological order and all entries, but displays each question beside its YES/NO result in a bounded, independently scrollable list. The disclosure control remains unchanged. Wider layouts retain the original guidance, speaker labels, and stacked history. Character cards and inspection dialogs are unchanged.

Follow-up verification: isolated Chromium checks passed at 320, 375, 390 and 430 CSS pixels for category scroll reset, first-option visibility, seven retained history entries, internal history scrolling and disclosure. The desktop history and guidance were checked at 1440 pixels. The previous seven-viewport inspection and gameplay checks and isolated strict TypeScript check also passed. Live Supabase and the full Next.js build remain unverified.

## Marking, guessing and victory feedback

Mobile marking controls stay aligned, with a single instruction spanning both buttons. In mobile guess mode, the disabled marking control is hidden and Confirm Guess and Cancel Guess share one row. The selection status displays a generic player-facing label rather than a database identifier on all screen sizes. The existing highlighted portrait, confirmation guard and cancellation behavior are unchanged. The victory dialog now displays the actual mystery character's original image instead of its internal name; the incorrect-guess dialog is unchanged. The victory dialog has a viewport-based maximum height for short screens. Desktop control placement remains unchanged.

Verification: isolated strict TypeScript checking passed. Chromium fixture checks passed for the new mode controls, selection label, cancel, incorrect/correct guesses, winning image source and victory dialog fit at 320×568, 375×667, 390×844, 430×932, 844×390 and 1440×900. The prior seven-viewport inspection/gameplay checks and compact question/history checks also passed. These checks use fixture records and substitute portraits, not the live Supabase integration or a full Next.js build.
