# Game image loading

House Explorer and Who Is It use a shared `GameImage` component backed by `next/image`. The existing image classes, room placement rules, drag behaviour and character interactions remain unchanged. The placed furniture uses `fill` within its existing positioned container. Other images use CSS-controlled dimensions and responsive `sizes` hints; the width and height attributes are layout hints, not verified original asset dimensions. Popup images retain their natural aspect ratio.

## Source policy

The server-side optimizer accepts public Storage object URLs from the HTTPS origin configured in `NEXT_PUBLIC_SUPABASE_URL`, with no query string. The pattern is limited to `/storage/v1/object/public/**` on that origin. The House Explorer image URLs are database fields and may not all use that origin; Who Is It builds URLs from the `who-is-it` public bucket. Other origins and signed URLs bypass optimization and retain the previous direct browser loading behaviour. The component retries the original URL once if optimization fails. This does not grant access to private Storage objects or change database policies.

No Supabase credentials, bucket policies or global lint rule changes are required. The allowlist is derived at build time from the existing public project URL. Images are loaded eagerly as before because the board assets are needed for play; responsive source sizes are supplied for optimized assets.

## Verification

- `tests/game-image-sources.test.mjs`: three source-policy checks passed with the Node test runner in the review environment.
- Isolated Chromium fixtures using the supplied CSS and synthetic non-square images matched the previous rendered image sizes for five image placements at four viewport sizes (320, 390, 768 and 1440 px). These fixtures approximate the new image markup; they do not exercise Next.js Image itself.
- The complete project, installed Next.js runtime, real Storage records and production image optimizer were unavailable in the review environment. Run `npm run typecheck`, `npm run lint`, `npm run test` and `npm run build` in the complete project. With `npm run start`, check both games at mobile and desktop sizes and inspect the network for successful optimized responses; images outside the allowlist should load directly. Recheck transparent furniture, portrait details, preview and winning dialogs, and drag-and-drop. No measured bandwidth or LCP improvement is claimed until these checks are completed.
