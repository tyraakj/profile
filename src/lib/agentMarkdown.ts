import type { ProjectLike, SkillCategoryLike, TimelineEventLike } from "./highwayData.ts";
import { buildHighwayStops } from "./highwayData.ts";

export interface AgentMetaLike {
  name: string;
  title: string;
  location: string;
  coords: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  x: string;
  portfolio: string;
  resumeUrl: string;
}

/**
 * Checks whether the current browser location requests the plain agent-readable route.
 */
export function isAgentViewLocation(pathname: string, search: string): boolean {
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  if (cleanPath === "/agent" || cleanPath === "/llms.txt") {
    return true;
  }
  const params = new URLSearchParams(search);
  return params.get("view") === "agent" || params.get("format") === "plain";
}

/**
 * Generates an llms.txt-compatible plain Markdown representation of the portfolio.
 */
export function buildAgentMarkdown(
  meta: AgentMetaLike,
  events: readonly TimelineEventLike[],
  projects: readonly ProjectLike[],
  skills: readonly SkillCategoryLike[],
  summary: string
): string {
  const stops = buildHighwayStops(events, projects);
  const experience = stops.filter((s) => s.sector === "experience");
  const hacks = stops.filter((s) => s.sector === "hacks");
  const projectStops = stops.filter((s) => s.sector === "projects");

  const lines: string[] = [
    `# ${meta.name}`,
    `> ${meta.title} | ${meta.location} (${meta.coords})`,
    "",
    summary,
    "",
    "## Navigation Sections",
    "- [Experience](#experience)",
    "- [Hacks & Wins](#hacks)",
    "- [Projects](#projects)",
    "- [Tech Stack](#skills)",
    "- [Contact](#contact)",
    `- [Visual Mode](/)`,
    "",
    "## Contact",
    `- Email: ${meta.email} (mailto:${meta.email})`,
    `- Phone: ${meta.phone}`,
    `- GitHub: ${meta.github}`,
    `- LinkedIn: ${meta.linkedin}`,
    `- X: ${meta.x}`,
    `- Portfolio: ${meta.portfolio}`,
    `- Resume PDF: ${meta.resumeUrl}`,
    "",
    "## Experience",
  ];

  for (const item of experience) {
    lines.push(
      `### ${item.subtitle} — ${item.title}${item.dateLabel ? ` (${item.dateLabel})` : ""}${item.location ? ` | ${item.location}` : ""}`
    );
    for (const b of item.bullets) {
      lines.push(`- ${b}`);
    }
    if (item.tech.length > 0) {
      lines.push(`- Stack: ${item.tech.join(", ")}`);
    }
    lines.push("");
  }

  lines.push("## Hacks & Wins");
  for (const item of hacks) {
    lines.push(`### ${item.title} (${item.subtitle})`);
    if (item.summary) {
      lines.push(`- ${item.summary}`);
    }
    if (item.link) {
      lines.push(`- Link (${item.linkText || "Live"}): ${item.link}`);
    }
    lines.push("");
  }

  lines.push("## Projects");
  for (const item of projectStops) {
    lines.push(
      `### ${item.title} — ${item.subtitle}${item.status ? ` [${item.status}]` : ""}`
    );
    for (const b of item.bullets) {
      lines.push(`- ${b}`);
    }
    if (item.tech.length > 0) {
      lines.push(`- Tech: ${item.tech.join(", ")}`);
    }
    if (item.youtubeEmbedUrl) {
      lines.push(`- Demo Video: ${item.youtubeEmbedUrl}`);
    }
    if (item.link) {
      lines.push(`- ${item.linkText || "Repository"}: ${item.link}`);
    }
    lines.push("");
  }

  lines.push("## Tech Stack");
  for (const cat of skills) {
    lines.push(`- **${cat.label}:** ${[...cat.primary, ...cat.supporting].join(", ")}`);
  }

  return lines.join("\n");
}
