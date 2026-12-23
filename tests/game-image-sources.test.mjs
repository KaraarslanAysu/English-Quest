import { test } from "node:test";
import assert from "node:assert/strict";
import { canOptimizeGameImage, getLocalPreviewCoverUrl, getPublicStorageImagePatterns, localPreviewCoverSource } from "../lib/game-image-sources.ts";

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

test("local game covers use same-origin paths only for content-addressed public preview objects", () => {
  const origin = "http://127.0.0.1:56721";
  const file = "a".repeat(64) + ".jpg";
  const cover = origin + "/storage/v1/object/public/game-covers/preview/" + file;
  assert.equal(getLocalPreviewCoverUrl(file, origin), cover);
  assert.equal(localPreviewCoverSource(cover, origin), "/api/preview-game-cover/" + file);

  for (const other of [project, undefined, "http://127.0.0.1:56722", origin + "@example.com"]) {
    assert.equal(getLocalPreviewCoverUrl(file, other), undefined);
  }
  for (const other of [cover + "?token=example", cover.replace("game-covers", "game-assets"), cover.replace(origin, project), "/englishquest/cover.webp"]) {
    assert.equal(localPreviewCoverSource(other, origin), other);
  }
  for (const other of ["../" + file, file + "?query", "cover.jpg", "a".repeat(64) + ".svg"]) {
    assert.equal(getLocalPreviewCoverUrl(other, origin), undefined);
  }
});
