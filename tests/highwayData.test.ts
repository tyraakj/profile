import test from "node:test";
import assert from "node:assert/strict";
import {
  buildHighwayStops,
  buildSkillStops,
  selectActiveStopId,
  toYouTubeEmbedUrl,
} from "../src/lib/highwayData.ts";

test("toYouTubeEmbedUrl normalizes embed, watch, and short URLs", () => {
  assert.equal(
    toYouTubeEmbedUrl("https://www.youtube.com/embed/ugdvt36h2M0?si=Hek-65oVPbxICKVR"),
    "https://www.youtube-nocookie.com/embed/ugdvt36h2M0?rel=0"
  );
  assert.equal(
    toYouTubeEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0"
  );
  assert.equal(
    toYouTubeEmbedUrl("https://youtu.be/ugdvt36h2M0?t=12"),
    "https://www.youtube-nocookie.com/embed/ugdvt36h2M0?rel=0"
  );
  assert.equal(
    toYouTubeEmbedUrl("https://m.youtube.com/shorts/KMUgCvZ0fqs"),
    "https://www.youtube-nocookie.com/embed/KMUgCvZ0fqs?rel=0"
  );
  assert.equal(toYouTubeEmbedUrl("https://example.com/not-youtube"), null);
  assert.equal(toYouTubeEmbedUrl(null), null);
  assert.equal(toYouTubeEmbedUrl("   "), null);
});

test("buildHighwayStops orders Experience descending, curates Hacks with project summary and no dates, and appends Projects", () => {
  const sampleEvents = [
    {
      id: "exp-zeu",
      category: "experience" as const,
      badgeType: "INTERNSHIP",
      badgeLabel: "riidl",
      title: "Back End Intern",
      organization: "Zeu",
      startMonth: 1,
      endMonth: 3,
      dateLabel: "Jan – Mar 2026",
      bullets: ["b1"],
      tech: ["Node.js"],
      colorScheme: { primary: "#4c1d95" },
    },
    {
      id: "exp-astryx",
      category: "experience" as const,
      badgeType: "INTERNSHIP",
      badgeLabel: "Astryx.ai",
      title: "Full Stack Intern",
      organization: "Astryx.ai",
      startMonth: 6,
      endMonth: 8,
      dateLabel: "Jun – Aug 2026",
      bullets: ["b2"],
      tech: ["Next.js"],
      colorScheme: { primary: "#ea580c" },
    },
    {
      id: "ach-melodypay",
      category: "achievement" as const,
      badgeType: "SPECIAL PRIZE",
      badgeLabel: "Monad Blitz V3",
      projectName: "MelodyPay",
      title: "Special Prize",
      organization: "Monad",
      startMonth: 6,
      endMonth: 6,
      dateLabel: "20th June 2026",
      bullets: ["Awarded Special Prize", "Acoustic offline payment protocol"],
      tech: ["Monad"],
      hasPhoto: true,
      photoUrl: "melody.jpg",
      colorScheme: { primary: "#ea580c" },
    },
    {
      id: "ach-airlink",
      category: "achievement" as const,
      badgeType: "SPEAKER",
      badgeLabel: "Codex DevDay",
      projectName: "AirLink",
      title: "Speaker",
      organization: "Codex DevDay",
      startMonth: 10,
      endMonth: 10,
      dateLabel: "10th October 2026",
      bullets: ["Presented AirLink", "Remote MCP agent harness over WebSocket tunnel"],
      tech: ["WebSockets"],
      hasPhoto: true,
      photoUrl: "airlink.jpg",
      colorScheme: { primary: "#fbbf24" },
    },
  ];

  const sampleProjects = [
    {
      index: "01",
      title: "Torrentia",
      tag: "P2P CDN",
      desc: "Decentralized network",
      bullets: ["pb1"],
      tags: ["Go"],
      link: "https://github.com/example/torrentia",
      linkText: "GitHub Repo",
      youtubeEmbedUrl: "https://www.youtube.com/embed/ugdvt36h2M0?si=Hek-65oVPbxICKVR",
    },
    {
      index: "03",
      title: "Caliper",
      status: "IN PROGRESS",
      tag: "LLM Load Tester",
      desc: "Local LLM inference bench",
      bullets: ["Measures TTFT, TPS, and p99 latency locally"],
      tags: [],
      link: "https://github.com/example/Caliper",
      linkText: "GitHub Repo",
      youtubeEmbedUrl: null,
    },
  ];

  const stops = buildHighwayStops(sampleEvents, sampleProjects);
  assert.deepEqual(
    stops.map((s) => s.id),
    ["exp-astryx", "exp-zeu", "ach-airlink", "ach-melodypay", "proj-01", "proj-03"]
  );
  assert.equal(stops[0].dateLabel, "Jun – Aug 2026");
  assert.equal(stops[2].dateLabel, undefined);
  assert.equal(stops[2].summary, "Remote MCP agent harness over WebSocket tunnel");
  assert.equal(stops[2].hasPhoto, true);
  assert.equal(stops[2].photoUrl, "airlink.jpg");
  assert.equal(stops[3].dateLabel, undefined);
  assert.equal(stops[3].summary, "Acoustic offline payment protocol");
  assert.equal(
    stops[4].youtubeEmbedUrl,
    "https://www.youtube-nocookie.com/embed/ugdvt36h2M0?rel=0"
  );
  assert.equal(stops[4].linkText, "GitHub Repo");
  assert.equal(stops[5].status, "IN PROGRESS");
  assert.equal(stops[5].youtubeEmbedUrl, null);
  assert.deepEqual(
    stops.map((s) => s.side),
    ["left", "right", "left", "right", "left", "right"]
  );
});

test("selectActiveStopId picks nearest card within maxDistance", () => {
  const centers = [
    { id: "a", y: 120 },
    { id: "b", y: 420 },
  ];
  assert.equal(selectActiveStopId(centers, 390, 240), "b");
  assert.equal(selectActiveStopId(centers, 900, 240), null);
  assert.equal(selectActiveStopId([], 100, 240), null);
});

test("toYouTubeEmbedUrl rejects non-HTTP(S) protocols", () => {
  assert.equal(toYouTubeEmbedUrl("ftp://youtube.com/watch?v=dQw4w9WgXcQ"), null);
  assert.equal(toYouTubeEmbedUrl("javascript://youtube.com/watch?v=dQw4w9WgXcQ"), null);
});

test("buildSkillStops prefixes ids and alternates left/right corridor sides", () => {
  const mapped = buildSkillStops([
    { id: "languages", label: "Languages", index: "01", color: "#2563EB", primary: ["Go"], supporting: ["SQL"] },
    { id: "systems", label: "Systems", index: "02", color: "#EA580C", primary: ["Node.js"], supporting: ["Redis"] },
  ]);
  assert.deepEqual(
    mapped.map((s) => ({ id: s.id, side: s.side })),
    [
      { id: "skill-languages", side: "left" },
      { id: "skill-systems", side: "right" },
    ]
  );
});
