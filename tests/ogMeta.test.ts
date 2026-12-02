import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("src/assets/og.png is a valid 1200x630 PNG image", () => {
  const buf = readFileSync("src/assets/og.png");
  assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(buf.readUInt32BE(16), 1200);
  assert.equal(buf.readUInt32BE(20), 630);
});

test("index.html declares Open Graph and Twitter metadata for og.png", () => {
  const html = readFileSync("index.html", "utf8");
  assert.ok(html.includes('property="og:image" content="https://tyrakj.vercel.app/og.png"'));
  assert.ok(html.includes('property="og:image:width" content="1200"'));
  assert.ok(html.includes('property="og:image:height" content="630"'));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  assert.ok(html.includes('name="twitter:image" content="https://tyrakj.vercel.app/og.png"'));
});
