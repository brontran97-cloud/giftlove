import test from "node:test";
import assert from "node:assert/strict";
import { parseInstagramUrl } from "../src/instagram.js";
import { instagramDemoPosts } from "../src/instagram-demo.js";

test("Instagram URL parser accepts profile URLs", () => {
  assert.deepEqual(parseInstagramUrl("https://www.instagram.com/example.user/"), {
    type: "profile", username: "example.user", shortcode: null
  });
});

test("Instagram URL parser accepts post, reel and tv permalinks", () => {
  assert.equal(parseInstagramUrl("https://instagram.com/p/ABC_123/").type, "post");
  assert.equal(parseInstagramUrl("https://www.instagram.com/reel/ABC123/").shortcode, "ABC123");
  assert.equal(parseInstagramUrl("https://www.instagram.com/tv/ABC123/").type, "post");
});

test("Instagram URL parser rejects unrelated domains and malformed URLs", () => {
  assert.equal(parseInstagramUrl("https://instagram.com.evil.test/user"), null);
  assert.equal(parseInstagramUrl("https://example.com/user"), null);
  assert.equal(parseInstagramUrl("https://not-instagram.com/user"), null);
  assert.equal(parseInstagramUrl("https://api.instagram.com/user"), null);
  assert.equal(parseInstagramUrl("not a URL"), null);
});

test("Instagram demo catalogue has image assets and supported post types", () => {
  assert.equal(instagramDemoPosts.length, 6);
  assert.ok(instagramDemoPosts.every((post) => ["IMAGE", "VIDEO", "CAROUSEL_ALBUM"].includes(post.type)));
  assert.ok(instagramDemoPosts.every((post) => post.image.startsWith("/public/demo-media/")));
});
