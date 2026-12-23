# Shared pronunciation audio

Practice and games call `createPronunciationPlayer` in `lib/pronunciation.ts` with spoken text, accent and playback options. Letters use the separate `letter` kind. A word or phrase with identical normalized text and accent has one object key across the catalogue. Changing the recording provider requires no page changes. Game sound effects retain their own paths and controllers. Memory Quest sequences effects around the shared voice player.

## Storage and deployment

The permanent source is a Supabase Storage bucket for **redistribution-approved** pronunciation recordings. Set `NEXT_PUBLIC_PRONUNCIATION_BUCKET` to that bucket's name in the local app or Vercel build environment, alongside its existing `NEXT_PUBLIC_SUPABASE_URL`. Vercel inlines these public settings at build time. The bucket must expose public reads for guest play. Upload with an authorized account outside the runtime. Keep anonymous and ordinary authenticated uploads, replacements and deletes disabled. No storage credentials, bucket provisioning or policy changes are needed in application code.

Use `pronunciationKey(text, accent, kind)` as the upload object name. Examples are `v1/en-GB/letter/a.mp3` and `v1/en-US/text/red_20apple.mp3`. Names are normalized by case, Unicode form and whitespace. The accent is the actual recorded locale. Upload `audio/mpeg` with a cache lifetime appropriate to the release. The player requests only the selected object, and the browser and Storage CDN reuse their HTTP caches. If a replacement needs immediate visibility, invalidate cached objects or change the shared version prefix along with uploaded keys. No service worker, eager download or runtime TTS provider call is required.

The development-only loopback endpoint serves local recordings under `.eq-local`. Alphabet letter requests try it first so approved local files take precedence over older Preview objects. Other clips try Storage first. The production endpoint always returns 404, and production playback continues to use prerecorded Storage MP3s. A failed or missing clip shows an audio-unavailable notice, and a cancelled clip does not count as successful playback. Listening quizzes require a completed clip before scoring an answer. House Explorer and Number Balloons retain their US locale. Number Balloons shows the target as digits if its Hard mode recording is unavailable.

## Alphabet preservation and rights

The 104 original MP3s are archived byte-for-byte under `.eq-local/pronunciation/alphabet/`. The [local playback manifest](../lib/alphabet-pronunciation-manifest.json) maps UK letters to the 26 silence-trimmed WAV masters and US letters to 26 Guy Neural Azure S0 MP3s under `.eq-local/pronunciation/alphabet-final-v1/`. The batch's private manifest records source and output checksums and the US IPA mapping. A, I, E and Z reuse the approved US IPA recordings. UK MP3 derivatives are kept locally for any future approved Storage release. The existing Alphabet word recordings and shared object keys are unchanged. Earlier Git history still contains the original Alphabet files, including commit `7c8006a`. Keeping the current batches outside Git does not purge that history.

The recovered script attributes the original Alphabet vocabulary recordings to Edge TTS using Sonia Neural and Guy Neural. The owner identifies the same voices and provider for the original letter names. Their exact synthesis settings remain unverified. Redistribution rights remain unresolved for the originals and the UK derivatives. The Azure trial batch has a separate unresolved redistribution question. The owner’s approval for the specific production batch is recorded below. A missing recording shows the audio-unavailable state.

### Legacy Alphabet Git history

The GitHub main branch at `906b423fe7540f02d06e88e2bae99baa4d8eaee7` contains 104 archived-original matches. Commit [`7c8006a`](https://github.com/KaraarslanAysu/English-Quest/commit/7c8006a) introduced all 104 on 27 November 2026. Each file matches the corresponding private archive copy.

| Git path | Count | Generation evidence |
| --- | ---: | --- |
| `public/audio/alphabet/uk/[A-Z].mp3` | 26 | Owner attribution to Python `edge-tts`, `en-GB-SoniaNeural`. Exact inputs and settings unverified. |
| `public/audio/alphabet/us/[A-Z].mp3` | 26 | Owner attribution to Python `edge-tts`, `en-US-GuyNeural`. Exact inputs and settings unverified. |
| `public/audio/alphabet/uk/words/<letter>_<word>.mp3` | 26 | Recovered Python `edge-tts` vocabulary script, `en-GB-SoniaNeural`. |
| `public/audio/alphabet/us/words/<letter>_<word>.mp3` | 26 | Recovered Python `edge-tts` vocabulary script, `en-US-GuyNeural`. |

Azure Standard S0 audio is a separate local batch. No matching generated Azure MP3 blobs were found in the remote main history or outgoing local history.

### Removal and release plan

1. The owner authorized this production batch of 552 Azure MP3s and 26 Edge-derived UK letter MP3s while redistribution clarification remains pending for both sets. Record that approval separately from any licensing clearance. Keep the recordings, manifest and generation artifacts outside Git. A future source code license must exclude third-party audio explicitly.
2. With separate owner approval, preserve a verified private Git backup and all uncommitted work. In a separate disposable clone, inventory branches, tags, pull-request references and all paths matching the restricted blobs. Rehearse a targeted history rewrite for `public/audio/alphabet/` and any other verified copies. Verify path and blob absence across the proposed refs and compare retained trees against the backup. Keep the original working checkout and private archive intact.
3. Before publishing, agree how to handle refs, protections, collaborators and forks. A tip-only removal leaves historical copies accessible. Even after an approved history rewrite, existing clones, forks, cached views and pull-request references may still retain the files. Confirm what GitHub can remove before treating the cleanup as complete. See [GitHub history removal limitations](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).
4. Preserve pronunciation through the existing canonical Storage keys and shared player. For this release, upload only the 578 owner-approved objects and verify public read-back against their local checksums before deployment. Keep restricted blobs out of Git refs. Review both sets when licensing clarification arrives and replace or remove any affected copies as required.

## Isolated local Storage preview

With the existing Preview stack running, import the seven Azure topic batches and then start the app:

```sh
node supabase/local/run.mjs preview preview-pronunciation
node supabase/local/run.mjs preview preview-app
```

The runner validates the isolated Docker stack and imports only to its loopback Storage gateway. Alphabet letter names map from the Azure manifest's `words/` files to `letter/` keys. Its vocabulary maps from `phrases/` to `text/` keys. Identical normalized text and accent share a key across topics, with the Alphabet example preferred when duplicated. Each object is verified byte-for-byte on the public read path. The Azure import uses UK Sonia Neural and US Guy Neural, with 600 source files, 578 unique objects and 22 reused keys. The final Alphabet letter batch is served by the loopback development route and stays outside the import. Samples, original Alphabet and Kokoro are also outside the import.

Future Practice topics and games use the shared player and canonical keys. Register eligible recordings through the existing manifest and uploader so the same text and accent reuse their existing object.

## Production setup checklist

1. Record rights clearance or the explicit, batch-specific owner release decision and select one approved recording per text, type and accent. Keep the upload manifest and recordings in Git-ignored local storage. Inventory at preparation time:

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
