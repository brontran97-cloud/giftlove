# Repository Research — 2026 snapshot

Checked on **13 December 2026**. Stars are a point-in-time signal, not proof of product-market fit, code quality or commercial success. “Updated” and “pushed” timestamps are not interchangeable.

## Most useful directly relevant repositories

| Repository | Stars | Latest push observed | License observed | What to learn |
|---|---:|---|---|---|
| [KKKyrie/giftie](https://github.com/KKKyrie/giftie) | 759 | 10 Oct 2025 | MIT | Gift ideas, personalized message, reveal/lottery. High community attention, but Vue 2 / Node 14 is old for a new product foundation. |
| [FIQTOR/flowers-for-someone](https://github.com/FIQTOR/flowers-for-someone) | 294 | 10 Dec 2026 | MIT | Animated digital bouquet; active update close to this research date. Good source for a discrete love-flower experience. |
| [miyogift/miyo-gift](https://github.com/miyogift/miyo-gift) | 329 | 10 Sep 2026 push; README metadata updated 20 Nov 2026 | GitHub API labels MIT, but no root LICENSE file was found | Good catalog and positioning reference for private digital keepsakes. The public tree is an official README/catalog directory, not the full gift application source. |
| [tonmoydeb404/propose](https://github.com/tonmoydeb404/propose) | 48 | 12 Dec 2026 | No license identified | Recent proposal template. Research UX only; do not copy source or assets. |
| [dohliam/ecards](https://github.com/dohliam/ecards) | 40 | 15 Feb 2021 | MIT | Portable ecard creator, preview, sender/recipient fields and shareable artifact. Mature concept, older code. |
| [warengonzaga/love-cards](https://github.com/warengonzaga/love-cards) | 19 | 9 May 2026 | GPL-3.0 | Customizable love cards. Keep copyleft implications in mind before code reuse. |

## Recently updated / small repositories with specific feature value

| Repository | Stars | Latest push observed | License observed | Useful feature |
|---|---:|---|---|---|
| [git-akki/giftfy](https://github.com/git-akki/giftfy) | 0 | 17 Apr 2026 | MIT | Closest product architecture: multi-step builder, cinematic blocks, publish/reply, inbox, insights, feature tiers. Its README describes demo-mode storage limitations; use as product-logic reference, not production security model. |
| [0mary0/OpenThisWhen](https://github.com/0mary0/OpenThisWhen) | 1 | 25 Feb 2026 | MIT | “Open when” message groups, password and time-lock idea, media attachments. Python desktop app, so adapt the concept rather than transplanting its UI. |
| [R0mb0/Love_link_generator](https://github.com/R0mb0/Love_link_generator) | 2 | 26 Oct 2026 | MIT | Personalized proposal-link workflow and playful reveal. |
| [Wahi185/digital-gift-craft](https://github.com/Wahi185/digital-gift-craft) | 0 | 3 Oct 2026 | No license identified | 3D keepsakes, virtual letters, background music and scratch-off vouchers. Research only. |
| [arponkapuria/memory-lane](https://github.com/arponkapuria/memory-lane) | 0 | 16 Jun 2026 | No license identified | Interactive storybook with photos, quizzes and heartfelt messages. Research only. |

## GitHub trend signals

- The `digital-gifts` topic page showed small, recently updated projects for digital bouquets, open-this-when gifts, 3D keepsakes, storybooks and link-based gift pages. This supports a modular product approach rather than a single card-only experience. See [GitHub digital-gifts topic](https://github.com/topics/digital-gifts).
- The `valentines-day` / `valentine-proposal` topic pages contain a larger group of small interactive projects, including React/TypeScript proposals and 2026 templates. See [valentines-day](https://github.com/topics/valentines-day), [valentine-day](https://github.com/topics/valentine-day), [valentine-proposal](https://github.com/topics/valentine-proposal) and [propose](https://github.com/topics/propose).
- Current `christmas-card` topic results are much more template/print/LaTeX oriented than full digital-gift applications. This is a product opportunity: build Christmas experiences on the same gift engine as Love and Family, rather than treating Noel as a separate application. See [christmas-card](https://github.com/topics/christmas-card).

## How the current Giftlove code uses this research

The current v0.1 is newly written and uses the upstream repositories as feature-flow references. It does not copy source files or design assets from these projects. The resulting Vietnamese implementation includes:

- A seven-step occasion-aware builder inspired by multi-step gift creation patterns.
- Context-sensitive story questions and reusable story blocks.
- Love “Mở khi…” message cards.
- Christmas ornaments and a 24-message Advent builder, with local click-to-reveal in the exported page.
- Recipient-side step-by-step reveal, media, response text export and a portable standalone HTML gift.
- Local draft persistence and import/export.

Online link publishing, password-protected recipient access, server-enforced schedules, QR to a published URL, cloud assets and multi-person collaboration remain future backend tasks.
