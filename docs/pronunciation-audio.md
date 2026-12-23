# Shared pronunciation audio

Practice and games call `createPronunciationPlayer` in `lib/pronunciation.ts` with spoken text, accent and playback options. Letters use the separate `letter` kind. A word or phrase with identical normalized text and accent has one object key across the catalogue. Changing the recording provider requires no page changes. Game sound effects retain their own paths and controllers. Memory Quest sequences effects around the shared voice player.

## Storage and deployment

The permanent source is a Supabase Storage bucket for **redistribution-approved** pronunciation recordings. Set `NEXT_PUBLIC_PRONUNCIATION_BUCKET` to that bucket's name in the local app or Vercel build environment, alongside its existing `NEXT_PUBLIC_SUPABASE_URL`. Vercel inlines these public settings at build time. The bucket must expose public reads for guest play. Upload with an authorized account outside the runtime. Keep anonymous and ordinary authenticated uploads, replacements and deletes disabled. No storage credentials, bucket provisioning or policy changes are needed in application code.

Use `pronunciationKey(text, accent, kind)` as the upload object name. Examples are `v1/en-GB/letter/a.mp3` and `v1/en-US/text/red_20apple.mp3`. Names are normalized by case, Unicode form and whitespace. The accent is the actual recorded locale. Upload `audio/mpeg` with a cache lifetime appropriate to the release. The player requests only the selected object, and the browser and Storage CDN reuse their HTTP caches. If a replacement needs immediate visibility, invalidate cached objects or change the shared version prefix along with uploaded keys. No service worker, eager download or runtime TTS provider call is required.

The development-only loopback endpoint can serve the approved local preview inputs under `.eq-local` after a Storage miss or when the bucket is unset. The production endpoint always returns 404. Browser speech is the final fallback. Practice and Memory Quest require a locally installed voice for the selected accent. House Explorer and Number Balloons retain their previous browser-default fallback and US locale. A failed or cancelled clip does not register as successful playback.

## Alphabet preservation and rights

The 104 original MP3s are archived byte-for-byte under `.eq-local/pronunciation/alphabet/`. The local adapter keeps the original letter and example-word files. Existing Azure batches also remain in their Git-ignored folders. Neither archive belongs in the deployable tree. Earlier Git history still contains the original Alphabet files, including commit `7c8006a`. Removing the current copies does not purge previously published history.

The recovered script attributes the Alphabet vocabulary recordings to Edge TTS using Sonia Neural and Guy Neural. The source of the letter-name recordings and the redistribution rights for the original Alphabet audio are unresolved. The Azure trial batch has a separate unresolved redistribution requirement. Upload either batch only after its rights are confirmed. Until then, production uses available browser voices wherever there is no approved Storage recording. The owner must approve any production bucket, configuration and deployment separately.
