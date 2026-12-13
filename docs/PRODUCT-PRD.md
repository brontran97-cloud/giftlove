# Product Requirements — Giftlove

**Version:** 0.1.0  
**Status:** MVP frontend / local-first prototype  
**Product brand:** Giftlove  
**Primary language:** Vietnamese (`vi-VN`)  
**Expansion languages:** English first, then locale-specific content packs.

## 1. Product statement

Giftlove is a guided digital gift creation platform. It turns a sender's real memories, words, photos, voice messages and videos into a recipient-facing experience that can be revisited and kept.

The product is not a generic website builder. The sender should not start from a blank canvas. The product guides the sender using occasion-aware questions and prebuilt story structures.

## 2. Audiences and jobs to be done

- Partner or admirer who wants to confess, propose or celebrate a relationship milestone.
- Long-distance partner who wants to send letters that can be revisited at meaningful moments.
- Family member who wants to collect and send memories to parents, grandparents, siblings or the whole family.
- Person or family who wants a personal Christmas / New Year greeting or shared seasonal experience.

## 3. Product groups

### 3.1 Proposal & Confession — Cầu hôn và tỏ tình

Core story blocks:
- Opening / greeting.
- First-meeting story.
- Relationship timeline and key moments.
- Photo gallery.
- What I love / appreciate.
- Optional voice or video message.
- Proposal or confession reveal as the final block.
- Recipient response is a separate workflow and must be optional.

Product rules:
- Support quiet/private and invited-family modes; never assume public proposals are preferred.
- The sender controls whether the recipient response is included.
- The final question is editable, and the app must not manipulate the recipient or remove a genuine ability to decline.

### 3.2 Love Letters — Thư tình và lời yêu thương

Core story blocks:
- Open-when letter collection.
- Photo memories and captions.
- Voice notes, video, optional playlist links.
- Relationship date / countdown, when supplied by the sender.
- Delivery scheduling based on recipient timezone.
- Revisit / archive behaviour with retention controls.

Product rules:
- Every letter has an occasion label (e.g. when you miss me, when you are tired, when you need encouragement).
- Time locks and scheduled release are enforced server-side, not only by the client clock.
- Let the sender preview every letter before publishing.

### 3.3 Family Love — Quà tặng gia đình

Core story blocks:
- Year-by-year photo album.
- Letter for parents, grandparents, siblings or family.
- Shared contributions from invited family members.
- Captions, voice notes, family sayings and stories.
- Year recap / family highlights.

Product rules:
- A contributor can add content without automatically gaining owner/edit privileges.
- The owner can moderate, remove and reorder contributions.
- The product must explain who can view and contribute before invitations are sent.

### 3.4 Christmas Gifts — Quà Noel kỹ thuật số

Core story blocks:
- Personalized Christmas card.
- Christmas tree ornaments that reveal messages.
- Advent calendar with daily reveal.
- Gift box locked until a configured time.
- Secret family wishes / group contributions.
- Year recap and New Year message.

Product rules:
- Timezone is explicit and visible to the sender.
- Advent unlock schedule and gift reveal are controlled by server time when online publishing exists.
- The Christmas template must be reusable for New Year and other seasonal events.

## 4. Guided creation journey

1. **Occasion and recipient:** choose product group, relationship, recipient and sender names, starter template.
2. **Emotional style:** warm, romantic, playful, elegant, nostalgic or festive.
3. **Personal story:** ask a small set of relevant prompts; answers are optional except the minimum content required to create a meaningful gift.
4. **Media:** add images, audio and video; show file limits, preview, remove and reorder actions.
5. **Story sequence:** enable/disable and reorder blocks. Never silently discard content when changing template.
6. **Preview:** recipient view on mobile and desktop; check missing content, media and text overflow.
7. **Publish and deliver:** create a private link, QR code, optional password, scheduled delivery and supported share actions.

## 5. AI writing requirements

AI is an assistant, not the source of truth.
- Draft copy only from facts the sender supplied.
- Do not invent names, meeting stories, dates, promises or family details.
- Identify generated text as a draft and let the sender edit or reject it.
- If there is insufficient factual context, ask for more information or use a neutral transition instead of filling gaps with fiction.
- Do not automatically publish or send generated text.
- Keep media, personal details and private story prompts out of model training unless a separate explicit consent flow exists.

## 6. Cross-platform product requirements

- Responsive web application and installable PWA first.
- Recipient experience opens in a mobile browser without requiring app installation.
- Native mobile app only after usage demonstrates a retention or notification need.
- Share/export adapters: file download, device share sheet, email, WhatsApp, Messenger, QR and printable card.
- Social exports must be opt-in and must not expose a private gift by default.
- Locale packs separate interface translation, prompts, date/currency/time formatting and seasonal templates.

## 7. Core domain entities

- `users`
- `gift_templates`
- `template_versions`
- `template_blocks`
- `gifts`
- `gift_blocks`
- `gift_assets`
- `gift_access_grants`
- `gift_collaborators`
- `gift_replies`
- `delivery_jobs`
- `orders`
- `payment_events`
- `gift_view_events`
- `audit_logs`

The first MVP keeps drafts in IndexedDB and exports a standalone HTML artifact. Do not treat browser storage as a multi-device database.

## 8. MVP acceptance criteria

- Four product groups are visible and selectable.
- Each group has context-specific personal prompts and starter templates.
- Sender can add names, style, story, photo/audio/video and configure the story order.
- Preview reflects the configured order and current text/media.
- User-generated markup is escaped in exported gift pages.
- Draft save/open/delete/import works locally.
- Standalone HTML export opens without a server and preserves the supported content/media.
- App is usable at mobile width and desktop width.
- UI clearly distinguishes local draft/export from online publishing; no fake share link is displayed as a live URL.

## 9. Not in MVP

Online gift publishing, recipient URLs, accounts, cloud media, cross-device sync, QR to live gifts, scheduled email, payments, multi-user contributions, multiplayer 3D, and AI generation.
