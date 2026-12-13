# Giftlove

Giftlove is a Vietnamese-first personalized digital gift creator for four categories: Proposal & Confession, Love Letters, Family Love, and Christmas Gifts.

## Production services
- Web application: https://giftlove-five.vercel.app
- API: https://giftlove-api.brontran97.workers.dev
- API health: https://giftlove-api.brontran97.workers.dev/health
- Cloudflare D1: giftlove-db
- Cloudflare R2: giftlove-media
- Cloudflare Worker: giftlove-api

## Product capabilities
- Seven-step guided gift builder with templates, personal memories, media and an ordered experience.
- Browser-local drafts.
- Online publishing with immutable public snapshots.
- Separate random editor and recipient tokens; only token hashes are stored in D1.
- Creator-uploaded images, audio and video stored in R2 (up to 15 MB per file and 20 files per gift).
- Unique recipient URL and downloadable QR image.
- Public Instagram post, carousel and Reel embeds through Meta oEmbed. Profile URLs are saved as external profile links only. The app does not request Instagram credentials or cookies and does not scrape profile galleries.
- Standalone HTML and JSON export.

## Local development
Requires Node.js 22 or later.

    npm ci
    npm test
    npm run build
    npm run preview

## Cloudflare Worker
Worker configuration is in worker/wrangler.toml. Apply migrations and deploy with an authenticated Wrangler session.

    cd worker
    npx wrangler d1 migrations apply giftlove-db --remote
    npx wrangler deploy

The Worker binds D1 as DB and R2 as ASSETS. Keep editor tokens in the creator's local draft only; do not place them in public payloads or recipient pages.

## Deployment
The frontend is connected to the brontran97-cloud/giftlove GitHub repository and the Vercel giftlove project. Production deploys are built from main with dist as the output directory.

## Product scope
Giftlove is a digital gift creation and sharing product, not a social network, social-account manager or e-commerce store. Instagram profiles are not bulk-imported. Only publicly embeddable individual posts/Reels are supported; files supplied directly by the gift creator are stored in Giftlove's R2 bucket.
