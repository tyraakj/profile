import { useEffect, useMemo, useRef, useState } from "react";
import { meta, projects, skills, timelineEvents } from "../data/portfolio";
import { buildAgentMarkdown } from "../lib/agentMarkdown";
import { buildHighwayStops } from "../lib/highwayData";

interface AgentViewProps {
  onExitAgentView: () => void;
}

const AGENT_SUMMARY =
  "Building web, mobile, and AI agent architectures across TypeScript, Go, and Python. Shipped remote autonomous AI agent harnesses and decentralized P2P networks; 4x hackathon winner.";

export default function AgentView({ onExitAgentView }: AgentViewProps) {
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const stops = useMemo(() => buildHighwayStops(timelineEvents, projects), []);
  const experience = useMemo(() => stops.filter((s) => s.sector === "experience"), [stops]);
  const hacks = useMemo(() => stops.filter((s) => s.sector === "hacks"), [stops]);
  const projectStops = useMemo(() => stops.filter((s) => s.sector === "projects"), [stops]);

  const rawMarkdown = useMemo(
    () => buildAgentMarkdown(meta, timelineEvents, projects, skills, AGENT_SUMMARY),
    []
  );

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(rawMarkdown);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      setShowRaw(true);
    }
  };

  return (
    <main className="agent-page">
      <div className="agent-topbar">
        <a
          href="/"
          className="agent-btn-link"
          onClick={(e) => {
            e.preventDefault();
            onExitAgentView();
          }}
        >
          ← Visual Drive Portfolio
        </a>

        <div className="agent-topbar-actions">
          <button
            type="button"
            className="agent-btn"
            onClick={() => setShowRaw((prev) => !prev)}
          >
            {showRaw ? "Structured View" : "Raw Markdown (llms.txt)"}
          </button>
          <button type="button" className="agent-btn primary" onClick={handleCopyMarkdown}>
            {copied ? "Copied Markdown ✓" : "Copy Markdown"}
          </button>
        </div>
      </div>

      {showRaw ? (
        <pre className="agent-raw-pre" aria-label="Plain markdown portfolio for AI agents">
          {rawMarkdown}
        </pre>
      ) : (
        <article className="agent-doc">
          <header className="agent-header">
            <p className="agent-kicker">AGENT-READABLE PORTFOLIO // LLMS.TXT MODE</p>
            <h1>{meta.name}</h1>
            <p className="agent-role">
              {meta.title} — {meta.location} ({meta.coords})
            </p>
            <p className="agent-summary">{AGENT_SUMMARY}</p>

            <nav className="agent-toc" aria-label="Document Sections">
              <a href="#agent-experience">Experience ({experience.length})</a>
              <a href="#agent-hacks">Hacks &amp; Wins ({hacks.length})</a>
              <a href="#agent-projects">Projects ({projectStops.length})</a>
              <a href="#agent-skills">Tech Stack ({skills.length})</a>
              <a href="#agent-contact">Contact</a>
              <a href={meta.resumeUrl} target="_blank" rel="noopener noreferrer">
                Resume PDF ↗
              </a>
            </nav>
          </header>

          <section id="agent-experience" className="agent-section">
            <h2>Experience</h2>
            {experience.map((item) => (
              <div key={item.id} className="agent-entry">
                <h3>
                  {item.subtitle} — {item.title}
                </h3>
                <p className="agent-meta">
                  {item.dateLabel}
                  {item.location ? ` · ${item.location}` : ""}
                </p>
                <ul>
                  {item.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
                <p className="agent-stack">Stack: {item.tech.join(", ")}</p>
              </div>
            ))}
          </section>

          <section id="agent-hacks" className="agent-section">
            <h2>Hacks &amp; Wins</h2>
            {hacks.map((item) => (
              <div key={item.id} className="agent-entry">
                <h3>
                  {item.title} ({item.subtitle})
                </h3>
                {item.summary && <p>{item.summary}</p>}
                {item.link && (
                  <p>
                    URL:{" "}
                    <a href={item.link} target="_blank" rel="noopener noreferrer">
                      {item.link}
                    </a>
                  </p>
                )}
              </div>
            ))}
          </section>

          <section id="agent-projects" className="agent-section">
            <h2>Projects</h2>
            {projectStops.map((item) => (
              <div key={item.id} className="agent-entry">
                <h3>
                  {item.title} — {item.subtitle}
                  {item.status ? ` [${item.status}]` : ""}
                </h3>
                <ul>
                  {item.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
                {item.tech.length > 0 && (
                  <p className="agent-stack">Technologies: {item.tech.join(", ")}</p>
                )}
                {item.link && (
                  <p>
                    {item.linkText || "GitHub Repo"}:{" "}
                    <a href={item.link} target="_blank" rel="noopener noreferrer">
                      {item.link}
                    </a>
                  </p>
                )}
                {item.youtubeEmbedUrl && (
                  <p>
                    Demo Video:{" "}
                    <a href={item.youtubeEmbedUrl} target="_blank" rel="noopener noreferrer">
                      {item.youtubeEmbedUrl}
                    </a>
                  </p>
                )}
              </div>
            ))}
          </section>

          <section id="agent-skills" className="agent-section">
            <h2>Tech Stack</h2>
            <ul className="agent-skills-list">
              {skills.map((cat) => (
                <li key={cat.id}>
                  <strong>{cat.label}:</strong> {[...cat.primary, ...cat.supporting].join(", ")}
                </li>
              ))}
            </ul>
          </section>

          <section id="agent-contact" className="agent-section">
            <h2>Contact Details</h2>
            <ul className="agent-contact-list">
              <li>
                Email: <a href={`mailto:${meta.email}`}>{meta.email}</a>
              </li>
              <li>
                Phone: <a href={`tel:${meta.phone.replace(/[^+\d]/g, "")}`}>{meta.phone}</a>
              </li>
              <li>
                GitHub:{" "}
                <a href={meta.github} target="_blank" rel="noopener noreferrer">
                  {meta.github}
                </a>
              </li>
              <li>
                LinkedIn:{" "}
                <a href={meta.linkedin} target="_blank" rel="noopener noreferrer">
                  {meta.linkedin}
                </a>
              </li>
              <li>
                X:{" "}
                <a href={meta.x} target="_blank" rel="noopener noreferrer">
                  {meta.x}
                </a>
              </li>
              <li>Location: {meta.location}</li>
            </ul>
          </section>
        </article>
      )}
    </main>
  );
}
