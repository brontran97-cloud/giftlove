# Technical Roadmap — Giftlove

## Phase 1 — Local-first product foundation (implemented in v0.1)

- Vietnamese landing page and guided builder.
- Occasion-specific prompts and reusable block catalog.
- IndexedDB draft persistence.
- Media import and local recipient preview.
- Standalone HTML and JSON export.
- Static PWA shell.

## Phase 2 — Online publishing foundation

### Suggested architecture

- Frontend: React + TypeScript (migrate the v0.1 interaction model once the product flow is accepted).
- API: Cloudflare Workers + Hono.
- Metadata: Cloudflare D1.
- Assets: private Cloudflare R2 bucket.
- Static frontend: Cloudflare Pages.
- Scheduled jobs: Cloudflare Queues / Cron or a dedicated delivery provider.
- Realtime rooms: Durable Objects only for co-creation / multiplayer use cases.

### API surface (proposed)

- `POST /api/gifts` — create draft and editor grant.
- `GET /api/gifts/:giftId` — read owner draft after authorization.
- `PATCH /api/gifts/:giftId` — update metadata and block order.
- `POST /api/gifts/:giftId/assets` — upload an asset after validating grant, MIME, size and quota.
- `POST /api/gifts/:giftId/publish` — publish a version and issue recipient access.
- `POST /api/gifts/:giftId/revoke` — revoke recipient access.
- `GET /g/:shareToken` — recipient gift route resolved server-side.
- `POST /api/gifts/:giftId/replies` — submit recipient response where enabled.
- `POST /api/delivery-jobs` — schedule email delivery.

### Security invariants

- Recipient access and editor access are separate grants.
- Random access tokens have high entropy; only token hashes are stored.
- Gift IDs are identifiers, not secrets.
- Published content is versioned; edits do not silently change an already delivered snapshot unless the owner chooses that behaviour.
- R2 objects are private by default; serve through authorization checks or short-lived signed URLs.
- Validate MIME type from file bytes where possible, not only the filename or browser-supplied content type.
- Enforce per-file and per-gift size limits on the server.
- Rate-limit create, publish, upload and reply routes.
- Use idempotency keys for publish and delivery creation.
- Expiration, deletion and retention jobs must remove media as well as metadata.
- Never put payment secrets or email provider secrets in frontend bundles.

## Phase 3 — Collaboration and scheduled delivery

- Family member invitations with scoped contributor permissions.
- Reply inbox and owner notifications.
- Email schedule with explicit IANA timezone and server-side due-time validation.
- Advent calendar reveal state and time-locked letters.
- QR and device share-sheet actions based on a real published URL.

## Phase 4 — Commercial and multi-platform expansion

- Free / Standard / Premium / Family tiers.
- Server-side payment creation and webhook verification.
- Template marketplace and template versioning.
- Public social preview image generation with privacy controls.
- Export to video / print / QR card.
- English locale, then other locales.
- Native mobile app only when retention and notification needs justify it.

## Phase 5 — Premium experience

- 3D gift scenes using React Three Fiber / Three.js.
- Realtime family / group rooms using Durable Objects or Colyseus.
- Avatar and interactive object systems.
- Optimize WebGL memory, mobile GPU use, accessibility and reduced-motion fallback before launch.
