# Sentence Scramble navigation

- The setup route is `/games/sentence-scramble`. Solo and teacher modes use the existing `/solo` and `/teacher` child routes.
- Launches carry a per-tab session identifier. The in-game Back control returns through the existing history entry for a recognised launch, or replaces the route with the canonical setup path for a direct entry.
- Teacher gameplay creates a same-route history entry with a `play` identifier. Browser Back and the in-game Back control return to the teacher form. Teacher-authored text remains in component state, not in the URL. Reloading a teacher play link returns to the form because the question is not persisted.
- Homepage section links use Next.js Link replacement navigation. They scroll to the existing section without creating a separate history entry for each hash.
- Solo draws three active questions from Supabase `game_items`. For `game_slug = 'sentence-scramble'`, `room` is the lower-case difficulty and `name` contains the JSON fields `sentence`, `translation` and optional `hint`. Existing public read policies apply. The game reports unavailable content and offers a retry.
- Import [the public Solo seed](../supabase/content/sentence-scramble.sql) as an authorised database operator after setting up the catalogue. For isolated previews, run it after the catalogue content import. The seed uses stable IDs and aborts unless the active pool contains 100 unique rows per difficulty. Solo avoids the preceding round’s sentences whenever enough other entries are available.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. In a browser, visit several homepage sections, open Sentence Scramble, start solo mode, and use browser Back twice. Expect the setup page followed by the homepage. Repeat using the in-game Back button, then repeat in Teacher Mode, checking that the first Back returns to the teacher form and the second returns to game setup. Check direct solo and teacher URLs as well.

## Session lifecycle and answer feedback

- The Teacher Mode form is keyed by its launch identifier. Returning from gameplay to the same teacher session preserves the sentence, translation and hint; a fresh launch creates an empty form even when Next.js retains an inactive page. The result dialog's Home action also explicitly clears the active draft.
- Checking a complete teacher sentence opens a compact native modal immediately. There is no separate Finish step. A green check or red cross, accompanied by a short text label, communicates the result without relying on colour alone.
- Incorrect teacher answers do not reveal the solution automatically. Show Answer and Hide Answer toggle the solution. Try Again dismisses the modal, clears the attempted sentence and reshuffles a copy of the original words. The existing score and mistake count are retained during retries. Back returns to the teacher form; Home returns to the homepage.
- Incomplete submissions are not graded and remain editable. Answer matching still ignores case and a single final full stop, exclamation mark or question mark.
- Solo Mode displays feedback beside the instruction heading on wider screens and immediately below it on narrow screens. Feedback is brought into view when checking from a short viewport. Successful answers replace Check Answer with Next Challenge or Finish Adventure in the existing action row. The original end-of-adventure popup remains; no modal interrupts individual solo questions.

### Regression checks

The gameplay tests cover incomplete, correct and incorrect answers, case and punctuation tolerance, and reshuffling without mutating the original sentence or losing duplicate words. Browser verification should also cover teacher retry, reveal/hide, Back, Home, fresh launches after leaving a draft, and the complete solo adventure on desktop and mobile. Verify the actual Next.js routes and production build after applying changes.
