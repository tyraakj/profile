import test from "node:test";
import assert from "node:assert/strict";
import { getEntityLogoUrl, getLogoDevUrl } from "../src/lib/logos.ts";

test("getLogoDevUrl builds retina webp logo.dev URL", () => {
  const url = getLogoDevUrl("vercel.com");
  assert.equal(
    url,
    "https://img.logo.dev/vercel.com?token=pk_BZOhereATUe11DHE7ILvBg&format=webp&retina=true"
  );
});

test("getEntityLogoUrl resolves known tech/org names and returns null for unknown labels", () => {
  assert.ok(getEntityLogoUrl("TypeScript")?.includes("typescriptlang.org"));
  assert.ok(getEntityLogoUrl("React Native (Expo)")?.includes("react.dev"));
  assert.ok(getEntityLogoUrl("CI/CD (GitHub Actions)")?.includes("github.com"));
  assert.ok(getEntityLogoUrl("Linux")?.includes("linux.org"));
  assert.ok(getEntityLogoUrl("Vite")?.includes("vite.dev"));
  assert.ok(getEntityLogoUrl("Zod")?.includes("zod.dev"));
  assert.ok(getEntityLogoUrl("Astryx.ai")?.includes("astryx.ai"));
  assert.equal(
    getEntityLogoUrl("Fhenix Hackathon"),
    "https://avatars.githubusercontent.com/u/137282759?s=200&v=4"
  );
  assert.equal(
    getEntityLogoUrl("JavaScript"),
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg"
  );
  assert.ok(!getEntityLogoUrl("JavaScript")?.includes("javascript.com"));
  assert.equal(getEntityLogoUrl("Custom Internal Thing"), null);
});
