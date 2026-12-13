import test from "node:test";
import assert from "node:assert/strict";
import { parseInstagramUrl } from "../src/instagram.js";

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
  assert.equal(parseInstagramUrl("https://instagram.com/user/reels/"), null);
  assert.equal(parseInstagramUrl("not a URL"), null);
});
