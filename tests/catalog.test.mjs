import test from "node:test";
import assert from "node:assert/strict";
import { categories, styles, blockDefinitions, templates } from "../src/data.js";

test("catalog contains the four approved product categories", () => {
  assert.deepEqual(categories.map((item) => item.id), ["proposal", "love", "family", "christmas"]);
});

test("each product category has prompts, templates and a final message", () => {
  for (const category of categories) {
    assert.ok(category.prompts.length >= 3, `${category.id} should have enough personal prompts`);
    assert.ok(category.finalLabel);
    assert.ok(category.finalPlaceholder);
    assert.ok(templates.some((template) => template.category === category.id), `${category.id} needs a starter template`);
  }
});

test("mood and content-block catalogs are populated", () => {
  assert.ok(styles.length >= 5);
  assert.ok(blockDefinitions.some((block) => block.id === "gallery"));
  assert.ok(blockDefinitions.some((block) => block.id === "audio"));
  assert.ok(blockDefinitions.some((block) => block.id === "final"));
});
