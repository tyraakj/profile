import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function readJpegDimensions(buf: Buffer): { width: number; height: number } {
  assert.equal(buf[0], 0xff);
  assert.equal(buf[1], 0xd8);
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return {
        height: buf.readUInt16BE(i + 5),
        width: buf.readUInt16BE(i + 7),
      };
    }
    const segLen = buf.readUInt16BE(i + 2);
    i += 2 + segLen;
  }
  throw new Error("JPEG SOF marker not found");
}

test("src/assets/og.jpg is a valid 1200x630 JPEG under 300 KB for WhatsApp", () => {
  const buf = readFileSync("src/assets/og.jpg");
  const { width, height } = readJpegDimensions(buf);
  assert.equal(width, 1200);
  assert.equal(height, 630);
  assert.ok(buf.byteLength < 300 * 1024, `Expected og.jpg < 300 KB, got ${buf.byteLength}`);
});

test("index.html declares Open Graph and Twitter metadata for og.jpg and favicons", () => {
  const html = readFileSync("index.html", "utf8");
  assert.ok(html.includes("<title>Tyra KJ | Full-Stack &amp; AI Engineer</title>"));
  assert.ok(html.includes('property="og:title" content="Tyra KJ | Full-Stack &amp; AI Engineer"'));
  assert.ok(html.includes('property="og:image" content="https://tyrakj.vercel.app/og.jpg"'));
  assert.ok(html.includes('property="og:image:secure_url" content="https://tyrakj.vercel.app/og.jpg"'));
  assert.ok(html.includes('property="og:image:type" content="image/jpeg"'));
  assert.ok(html.includes('property="og:image:width" content="1200"'));
  assert.ok(html.includes('property="og:image:height" content="630"'));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  assert.ok(html.includes('name="twitter:title" content="Tyra KJ | Full-Stack &amp; AI Engineer"'));
  assert.ok(html.includes('name="twitter:image" content="https://tyrakj.vercel.app/og.jpg"'));
  assert.ok(html.includes('rel="icon" type="image/svg+xml" href="/favicon.svg"'));
  assert.ok(html.includes('rel="icon" type="image/png" sizes="180x180" href="/favicon.png"'));
  assert.ok(html.includes('rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"'));
});

test("src/assets/favicon.svg and favicon.png are valid GitHub-grid T assets", () => {
  const svg = readFileSync("src/assets/favicon.svg", "utf8");
  assert.ok(svg.includes('viewBox="0 0 64 64"'));
  assert.ok(svg.includes("GitHub Contribution Grid T Favicon"));

  const png = readFileSync("src/assets/favicon.png");
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), 180);
  assert.equal(png.readUInt32BE(20), 180);
});
