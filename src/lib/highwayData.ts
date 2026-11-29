export type SectorId = "experience" | "hacks" | "projects";

export interface TimelineEventLike {
  id: string;
  category: "experience" | "achievement";
  badgeType: string;
  badgeLabel: string;
  projectName?: string;
  title: string;
  organization: string;
  startMonth: number;
  endMonth: number;
  dateLabel: string;
  location?: string;
  bullets: string[];
  tech: string[];
  hasPhoto?: boolean;
  photoUrl?: string;
  link?: string | null;
  linkText?: string;
  colorScheme: { primary: string };
}

export interface ProjectLike {
  index: string;
  title: string;
  status?: string;
  tag: string;
  desc: string;
  bullets: string[];
  tags: string[];
  link: string | null;
  linkText?: string;
  youtubeEmbedUrl: string | null;
}

export interface HighwayStop {
  id: string;
  sector: SectorId;
  badgeType: string;
  badgeLabel: string;
  status?: string;
  title: string;
  subtitle: string;
  location?: string;
  dateLabel?: string;
  summary?: string;
  bullets: string[];
  tech: string[];
  hasPhoto?: boolean;
  photoUrl?: string;
  youtubeEmbedUrl?: string | null;
  link?: string | null;
  linkText?: string;
  accentColor: string;
  side: "left" | "right";
}

const HACK_CURATED_ORDER = [
  "ach-airlink",
  "ach-torrentia",
  "ach-fheenv",
  "ach-melodypay",
  "ach-vaulted",
];

const PROJECT_ACCENTS = ["#38bdf8", "#0D9488", "#c026d3", "#ea580c"];

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "youtube-nocookie.com",
  "m.youtube.com",
]);

/**
 * Normalizes supported YouTube URLs (youtu.be, /embed/, /watch, /shorts/)
 * into a privacy-enhanced youtube-nocookie.com embed URL.
 */
export function toYouTubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const host = parsed.hostname.replace(/^www\./, "");
    let videoId: string | null = null;

    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (YOUTUBE_HOSTS.has(host)) {
      if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.replace("/embed/", "").split("/")[0] ?? null;
      } else if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v");
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.replace("/shorts/", "").split("/")[0] ?? null;
      }
    }

    if (!videoId || !/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) return null;
    return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
  } catch {
    return null;
  }
}

function mapEventToStop(
  event: TimelineEventLike,
  sector: "experience" | "hacks"
): Omit<HighwayStop, "side"> {
  const isExperience = sector === "experience";
  return {
    id: event.id,
    sector,
    badgeType: event.badgeType,
    badgeLabel: event.badgeLabel,
    title: event.title,
    subtitle: isExperience ? event.organization : event.projectName || event.organization,
    location: event.location,
    dateLabel: isExperience ? event.dateLabel : undefined,
    summary: isExperience ? event.bullets[0] : (event.bullets[1] ?? event.bullets[0]),
    bullets: event.bullets,
    tech: event.tech,
    hasPhoto: event.hasPhoto,
    photoUrl: event.photoUrl,
    link: event.link,
    linkText: event.linkText,
    accentColor: event.colorScheme.primary,
  };
}

/**
 * Builds ordered alternating highway stops across Experience (descending),
 * Hacks & Wins (curated order, with short project summary and without dates), and Projects.
 */
export function buildHighwayStops(
  events: readonly TimelineEventLike[],
  projects: readonly ProjectLike[]
): HighwayStop[] {
  const experience = events
    .filter((e) => e.category === "experience")
    .slice()
    .sort((a, b) => b.endMonth - a.endMonth || b.startMonth - a.startMonth);

  const hacks = events
    .filter((e) => e.category === "achievement")
    .slice()
    .sort((a, b) => {
      const ia = HACK_CURATED_ORDER.indexOf(a.id);
      const ib = HACK_CURATED_ORDER.indexOf(b.id);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });

  const rawStops: Omit<HighwayStop, "side">[] = [
    ...experience.map((e) => mapEventToStop(e, "experience")),
    ...hacks.map((e) => mapEventToStop(e, "hacks")),
    ...projects.map((p, idx) => ({
      id: `proj-${p.index}`,
      sector: "projects" as const,
      badgeType: `PROJECT ${p.index}`,
      badgeLabel: p.title,
      status: p.status,
      title: p.title,
      subtitle: p.tag,
      dateLabel: undefined,
      summary: p.desc,
      bullets: p.bullets,
      tech: p.tags,
      youtubeEmbedUrl: toYouTubeEmbedUrl(p.youtubeEmbedUrl),
      link: p.link,
      linkText: p.link ? (p.linkText ?? "GitHub Repo") : undefined,
      accentColor: PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length],
    })),
  ];

  return rawStops.map((stop, index) => ({
    ...stop,
    side: index % 2 === 0 ? "left" : "right",
  }));
}

export interface SkillCategoryLike {
  id: string;
  label: string;
  index: string;
  color: string;
  primary: string[];
  supporting: string[];
}

export interface SkillStop extends SkillCategoryLike {
  id: string;
  side: "left" | "right";
}

/**
 * Maps Tech Stack categories into alternating roadside stops for Sector 04.
 */
export function buildSkillStops(categories: readonly SkillCategoryLike[]): SkillStop[] {
  return categories.map((cat, idx) => ({
    ...cat,
    id: `skill-${cat.id}`,
    side: idx % 2 === 0 ? "left" : "right",
  }));
}

/**
 * Selects the nearest stop center within maxDistance of the car's vertical position.
 */
export function selectActiveStopId(
  centers: ReadonlyArray<{ id: string; y: number }>,
  carY: number,
  maxDistance = 240
): string | null {
  let bestId: string | null = null;
  let bestDist = maxDistance;
  for (const item of centers) {
    const dist = Math.abs(item.y - carY);
    if (dist <= bestDist) {
      bestDist = dist;
      bestId = item.id;
    }
  }
  return bestId;
}
