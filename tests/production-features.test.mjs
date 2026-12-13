import test from "node:test";
import assert from "node:assert/strict";
import { createGiftHtml } from "../src/export.js";

test("standalone recipient page embeds official public Instagram posts", () => {
  const html = createGiftHtml({
    title: "A gift",
    recipientName: "A recipient",
    instagramEmbeds: [{ url: "https://www.instagram.com/p/AbCdEf12345/" }]
  });
  assert.match(html, /instagram-media/);
  assert.match(html, /instagram\.com\/embed\.js/);
  assert.match(html, /https:\/\/www\.instagram\.com\/p\/AbCdEf12345\//);
});

test("standalone recipient page omits private editor credentials", () => {
  const html = createGiftHtml({
    title: "A gift",
    recipientName: "A recipient",
    cloudAccess: { giftId: "secret-gift-id", editToken: "owner-only-secret-token" }
  });
  assert.doesNotMatch(html, /owner-only-secret-token/);
  assert.doesNotMatch(html, /secret-gift-id/);
});
