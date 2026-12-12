import { test } from "node:test";
import assert from "node:assert/strict";
import { canOptimizeGameImage, getPublicStorageImagePatterns } from "../lib/game-image-sources.ts";

const project = "https://example.supabase.co";
const publicPath = "/storage/v1/object/public/who-is-it/person-1.png";

test("image optimizer: only the configured HTTPS public storage origin is allowed", () => {
  assert.deepEqual(getPublicStorageImagePatterns(project), [{
    protocol: "https", hostname: "example.supabase.co", port: "",
    pathname: "/storage/v1/object/public/**", search: "",
  }]);
  assert.equal(canOptimizeGameImage(project + publicPath, project), true);
  assert.equal(canOptimizeGameImage("https://other.supabase.co" + publicPath, project), false);
  assert.equal(canOptimizeGameImage("https://example.supabase.co.evil.example" + publicPath, project), false);
  assert.equal(canOptimizeGameImage("http://example.supabase.co" + publicPath, project), false);
});

test("image optimizer: signed, private and query-bearing URLs bypass optimization", () => {
  for (const path of [
    "/storage/v1/object/sign/bucket/image.png?token=example",
    "/storage/v1/object/authenticated/bucket/image.png",
    publicPath + "?width=128",
    publicPath + "#fragment",
  ]) assert.equal(canOptimizeGameImage(project + path, project), false);
});

test("image optimizer: local assets work and missing or invalid configuration is safe", () => {
  assert.equal(canOptimizeGameImage("/englishquest/item.png", undefined), true);
  assert.equal(canOptimizeGameImage("//example.supabase.co" + publicPath, project), false);
  for (const config of [undefined, "not-a-url", "http://localhost:54321"]) {
    assert.deepEqual(getPublicStorageImagePatterns(config), []);
    assert.equal(canOptimizeGameImage(project + publicPath, config), false);
  }
});
