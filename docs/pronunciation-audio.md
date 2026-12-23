# Shared pronunciation audio

Practice and games call `createPronunciationPlayer` in `lib/pronunciation.ts` with spoken text, accent and playback options. Letters use the separate `letter` kind. A word or phrase with identical normalized text and accent has one object key across the catalogue. Changing the recording provider requires no page changes. Game sound effects retain their own paths and controllers. Memory Quest sequences effects around the shared voice player.

## Storage and deployment

The permanent source is a Supabase Storage bucket for **redistribution-approved** pronunciation recordings. Set `NEXT_PUBLIC_PRONUNCIATION_BUCKET` to that bucket's name in the local app or Vercel build environment, alongside its existing `NEXT_PUBLIC_SUPABASE_URL`. Vercel inlines these public settings at build time. The bucket must expose public reads for guest play. Upload with an authorized account outside the runtime. Keep anonymous and ordinary authenticated uploads, replacements and deletes disabled. No storage credentials, bucket provisioning or policy changes are needed in application code.

Use `pronunciationKey(text, accent, kind)` as the upload object name. Examples are `v1/en-GB/letter/a.mp3` and `v1/en-US/text/red_20apple.mp3`. Names are normalized by case, Unicode form and whitespace. The accent is the actual recorded locale. Upload `audio/mpeg` with a cache lifetime appropriate to the release. The player requests only the selected object, and the browser and Storage CDN reuse their HTTP caches. If a replacement needs immediate visibility, invalidate cached objects or change the shared version prefix along with uploaded keys. No service worker, eager download or runtime TTS provider call is required.

The development-only loopback endpoint can serve the approved local preview inputs under `.eq-local` after a Storage miss or when the bucket is unset. The production endpoint always returns 404. Only prerecorded MP3s are played. A failed or missing clip shows an audio-unavailable notice, and a cancelled clip does not count as successful playback. Listening quizzes require a completed clip before scoring an answer. House Explorer and Number Balloons retain their US locale. Number Balloons shows the target as digits if its Hard mode recording is unavailable.

## Alphabet preservation and rights

The 104 original MP3s are archived byte-for-byte under `.eq-local/pronunciation/alphabet/`. The archive preserves these historical originals. Active local playback uses the separate Azure S0 batches in their Git-ignored folders. Neither archive belongs in the deployable tree. Earlier Git history still contains the original Alphabet files, including commit `7c8006a`. Removing the current copies does not purge previously published history.

The recovered script attributes the Alphabet vocabulary recordings to Edge TTS using Sonia Neural and Guy Neural. The source of the letter-name recordings and the redistribution rights for the original Alphabet audio are unresolved. The Azure trial batch has a separate unresolved redistribution requirement. Upload either batch only after its rights are confirmed. Until approved recordings are available, production shows the audio-unavailable state. The owner must approve any production bucket, configuration and deployment separately.

## Isolated local Storage preview

With the existing Preview stack running, import the seven Azure topic batches and then start the app:

```sh
node supabase/local/run.mjs preview preview-pronunciation
node supabase/local/run.mjs preview preview-app
```

The runner validates the isolated Docker stack and imports only to its loopback Storage gateway. Alphabet letter names map from the Azure manifest's `words/` files to `letter/` keys. Its vocabulary maps from `phrases/` to `text/` keys. Identical normalized text and accent share a key across topics, with the Alphabet example preferred when duplicated. Each object is verified byte-for-byte on the public read path. The current batch uses UK Sonia Neural and US Guy Neural, with 600 source files, 578 unique objects and 22 reused keys. Samples, legacy Alphabet and Kokoro are outside the import. The local development route uses the same Azure recordings if the local bucket is unset or an object is unavailable.

Future Practice topics and games use the shared player and canonical keys. Register eligible recordings through the existing manifest and uploader so the same text and accent reuse their existing object.

## Production setup checklist

1. Confirm redistribution rights and select one approved recording per text, type and accent. Put only those files and their manifest in `.eq-local/pronunciation-approved/`. Do not include proof documents or recordings in Git. Inventory at preparation time:

   | Recordings | Files | Bytes | Source and release status |
   | --- | ---: | ---: | --- |
   | Alphabet words | 52 | 579,456 | Edge TTS, Sonia and Guy. Redistribution unresolved. |
   | Alphabet letter names | 52 | 485,568 | Provider, voices and redistribution unresolved. |
   | Azure Speech | 604 | 7,308,576 | S0 trial credits, Sonia and Guy. Includes 600 generated clips and 4 samples. Confirm subscription-specific redistribution. |
   | Kokoro | 62 | 935,424 | Local Kokoro-82M ONNX evaluations. Model release is Apache-2.0. These recordings were not approved for EnglishQuest release. |
   | **Total** | **770** | **9,309,024** | excludes game sound effects |

   Azure generated counts are Alphabet 104, Animals 96, Colors 64, Days 28, Food & Drinks 144, Months 48 and Numbers 116. Kokoro includes 52 accent comparison clips and 10 early color samples. See the [Azure terms](https://www.microsoft.com/licensing/terms/product/MicrosoftAzure/all) and [Kokoro ONNX model card](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX).

2. After owner approval, create a bucket named `pronunciation` in the intended Supabase project via the dashboard. Use standard storage, public access, an `audio/mpeg` MIME allowlist and a 5 MiB limit. Public reads by object URL need no RLS allow rule. Review existing `storage.objects` policies before opening the bucket. Grant neither listings nor writes to guest or signed-in application users. If an existing permissive policy covers this bucket, apply the following narrowly scoped restrictive guard after approval. Other buckets retain their existing policy behavior. [Supabase bucket access](https://supabase.com/docs/guides/storage/buckets/fundamentals)

   ```sql
   create policy pronunciation_admin_only_objects
   on storage.objects as restrictive
   for all to anon, authenticated
   using (bucket_id <> 'pronunciation')
   with check (bucket_id <> 'pronunciation');
   ```

3. Use a JSON array with this shape. `rightsEvidence` is an operator attestation and reference to the approval record. The example contains no eligible asset.

   ```json
   [{"file":"dog-us.mp3","text":"Dog","accent":"en-US","kind":"text","rightsEvidence":"Reference to verified redistribution approval"}]
   ```

   Run the offline validator from the repository root with Node 24:

   ```sh
   node scripts/upload-pronunciation.mjs .eq-local/pronunciation-approved/manifest.json
   ```

   For an authorized upload, supply `PRONUNCIATION_UPLOAD_SUPABASE_URL`, `PRONUNCIATION_UPLOAD_BUCKET` and `PRONUNCIATION_UPLOAD_KEY` from the operator's private environment, then add `--apply`. The upload key is a Supabase secret or legacy service-role key. It is not a Vercel application variable. The script compares SHA-256 contents, skips matching canonical objects, refuses conflicts and never requests upsert or deletion. Upload success requires a matching public read-back. If a batch stops partway through, rerun it with the same manifest. [Supabase upload semantics](https://supabase.com/docs/guides/storage/uploads/standard-uploads) · [Supabase API keys](https://supabase.com/docs/guides/api/api-keys)

4. Verify these Vercel **Production** variable names against the app configuration. Use equivalent non-production values in Preview only if needed. Keep the bucket variable unset until approved MP3s are available. [Vercel environment variables](https://vercel.com/docs/environment-variables)

   | Variable | Required value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | HTTPS project origin that hosts the bucket and the existing app data |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Existing public client key for app data. Public MP3 URLs do not use it. |
   | `NEXT_PUBLIC_PRONUNCIATION_BUCKET` | `pronunciation` to enable Storage playback |

5. After deployment approval, verify anonymous MP3 reads, one UK and one US clip on Practice, Memory Quest pronunciation after a match, and the audio-unavailable state with an intentionally missing clip. Confirm browser traffic carries no privileged upload credentials and cards do not request audio before playback.
