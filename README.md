# Giftlove

Giftlove is a personalized digital gift builder demo. Create a gift experience, personalize its story and media, preview it, save a local draft, and export a standalone HTML gift.

## Scope of this demo

- Four gift categories: Proposal & Confession, Love Letters, Family Love, and Christmas Gifts.
- Guided 7-step creation flow.
- Local draft persistence in the browser.
- Image, audio, and video media selection.
- Demo-only Instagram profile/post gallery importer using local sample media. It does not authenticate with Instagram, scrape profiles, or fetch real Instagram content.
- Preview and standalone HTML export.
- JSON draft import/export.
- Responsive layout and PWA static-shell files.

## Requirements

- Node.js 20 or newer.

## Run locally

```bash
npm run dev
```

Open http://localhost:4173.

## Build and tests

```bash
npm test
npm run build
```

## Important limitations

This is a front-end demo. It does not yet provide cloud accounts, backend storage, public share URLs, production QR publishing, payment processing, or a real Instagram integration. Drafts are stored locally in the current browser. Instagram gallery content is illustrative local demo data.

## License

MIT. See [LICENSE](LICENSE).
