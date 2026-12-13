import test from "node:test";
import assert from "node:assert/strict";
import { createGiftHtml } from "../src/export.js";

const exampleGift = {
  title: "Quà cho <script>alert(1)</script>",
  recipientName: "An & Bình",
  senderName: "Người thương",
  subtitle: "Một câu chuyện <b>riêng</b>",
  blocks: ["opening", "letter", "final"],
  story: {
    opening: "Xin chào <img src=x onerror=alert(1)>",
    letter: "Mình nhớ ngày đầu tiên.",
    finalMessage: "Cảm ơn bạn."
  },
  media: []
};

test("exporter embeds a complete standalone Vietnamese gift page", () => {
  const html = createGiftHtml(exampleGift);
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /lang="vi"/);
  assert.match(html, /An &amp; Bình/);
  assert.match(html, /Mình nhớ ngày đầu tiên/);
  assert.match(html, /Lưu lời hồi đáp/);
});

test("user-provided markup is escaped from the generated document", () => {
  const html = createGiftHtml(exampleGift);
  assert.ok(!html.includes("<script>alert(1)</script>"));
  assert.ok(!html.includes("<img src=x onerror=alert(1)>"));
  assert.ok(html.includes("\\u003cscript>alert(1)"));
});

test("exporter preserves the configured section order", () => {
  const html = createGiftHtml({ ...exampleGift, blocks: ["final", "opening"] });
  const finalIndex = html.indexOf("\"blocks\":[\"final\",\"opening\"]");
  assert.notEqual(finalIndex, -1);
});

test("exporter includes interactive open-when, ornament and advent reveals", () => {
  const html = createGiftHtml({
    ...exampleGift,
    category: "christmas",
    blocks: ["openWhen", "ornaments", "advent"],
    story: {
      ...exampleGift.story,
      openWhenLetters: [{ label: "Mở khi nhớ mình", message: "Mình luôn ở đây." }],
      ornamentMessages: ["Chúc bình an"],
      adventMessages: ["Ngày đầu tiên", "Ngày thứ hai"]
    }
  });
  assert.match(html, /secret-grid/);
  assert.match(html, /ornament-grid/);
  assert.match(html, /advent-grid/);
  assert.match(html, /Mình luôn ở đây/);
  assert.match(html, /Chúc bình an/);
  assert.match(html, /Ngày đầu tiên/);
});
