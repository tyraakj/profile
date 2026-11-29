import test from "node:test";
import assert from "node:assert/strict";
import { buildAgentMarkdown, isAgentViewLocation } from "../src/lib/agentMarkdown.ts";

test("isAgentViewLocation detects ?view=agent, ?format=plain, /agent, and /llms.txt", () => {
  assert.equal(isAgentViewLocation("/", "?view=agent"), true);
  assert.equal(isAgentViewLocation("/", "?format=plain"), true);
  assert.equal(isAgentViewLocation("/agent", ""), true);
  assert.equal(isAgentViewLocation("/llms.txt", ""), true);
  assert.equal(isAgentViewLocation("/", ""), false);
});

test("buildAgentMarkdown formats sections, experience dates, hack links, projects, and stack", () => {
  const md = buildAgentMarkdown(
    {
      name: "Tyra KJ",
      title: "Full-Stack & AI Engineer",
      location: "Mumbai, India",
      coords: "19.0760° N / 72.8777° E",
      email: "tyra191712@gmail.com",
      phone: "+91-8928817540",
      github: "https://github.com/tyraakj",
      linkedin: "https://linkedin.com/in/tyraakj",
      x: "https://x.com/tyraaakj",
      portfolio: "https://tyrakj.vercel.app",
      resumeUrl: "/resume.pdf",
    },
    [
      {
        id: "exp-astryx",
        category: "experience",
        badgeType: "INTERNSHIP",
        badgeLabel: "Astryx.ai",
        title: "Full Stack Engineer Intern",
        organization: "Astryx.ai",
        startMonth: 6,
        endMonth: 8,
        dateLabel: "June 2026 – August 2026",
        location: "Remote",
        bullets: ["Built Next.js infra"],
        tech: ["Next.js", "TypeScript"],
        colorScheme: { primary: "#ea580c" },
      },
      {
        id: "ach-fheenv",
        category: "achievement",
        badgeType: "PRIVACY PIONEER",
        badgeLabel: "Fhenix Hackathon",
        projectName: "fheENV",
        title: "Privacy Pioneer Winner — Fhenix Hackathon",
        organization: "Fhenix Hackathon",
        startMonth: 7,
        endMonth: 7,
        dateLabel: "4th July 2026",
        bullets: ["Won prize", "Encrypted secrets manager via FHE"],
        tech: ["FHE"],
        link: "https://github.com/tyraakj",
        linkText: "Demo",
        colorScheme: { primary: "#7c3aed" },
      },
    ],
    [
      {
        index: "01",
        title: "Torrentia",
        tag: "P2P CDN",
        desc: "Decentralized weights CDN",
        bullets: ["1 MiB SHA-256 chunks"],
        tags: ["Go", "WebRTC"],
        link: "https://github.com/tyraakj/torrentia",
        linkText: "GitHub Repo",
        youtubeEmbedUrl: "https://www.youtube.com/embed/ugdvt36h2M0",
      },
      {
        index: "03",
        title: "Caliper",
        status: "IN PROGRESS",
        tag: "LLM Load Tester",
        desc: "Local LLM load tester",
        bullets: ["Real-time TTFT, TPS, and p99 latency"],
        tags: [],
        link: "https://github.com/tyraakj/Caliper",
        linkText: "GitHub Repo",
        youtubeEmbedUrl: null,
      },
    ],
    [
      {
        id: "languages",
        label: "Languages",
        index: "01",
        color: "#2563EB",
        primary: ["Go", "TypeScript"],
        supporting: ["SQL"],
      },
    ],
    "Building web, mobile, and AI agent architectures."
  );

  assert.ok(md.includes("# Tyra KJ"));
  assert.ok(md.includes("### Astryx.ai — Full Stack Engineer Intern (June 2026 – August 2026)"));
  assert.ok(md.includes("Encrypted secrets manager via FHE"));
  assert.ok(!md.includes("4th July 2026"));
  assert.ok(md.includes("https://www.youtube-nocookie.com/embed/ugdvt36h2M0?rel=0"));
  assert.ok(md.includes("### Caliper — LLM Load Tester [IN PROGRESS]"));
  assert.ok(md.includes("- GitHub Repo: https://github.com/tyraakj/Caliper"));
  assert.ok(md.includes("**Languages:** Go, TypeScript, SQL"));
  assert.ok(md.includes("Phone: +91-8928817540"));
});
