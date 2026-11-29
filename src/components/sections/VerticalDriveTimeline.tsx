import type { CSSProperties, RefObject } from "react";
import { useEffect } from "react";
import type { HighwayStop, SectorId } from "../../lib/highwayData";
import { getEntityLogoUrl } from "../../lib/logos";
import LogoPill from "../LogoPill";

const SECTORS: ReadonlyArray<{ id: SectorId; anchor: string; label: string; title: string }> = [
  { id: "experience", anchor: "experience", label: "SECTOR 01", title: "Experience" },
  { id: "hacks", anchor: "hacks", label: "SECTOR 02", title: "Hacks & Wins" },
  { id: "projects", anchor: "projects", label: "SECTOR 03", title: "Projects" },
];

interface VerticalDriveTimelineProps {
  sectionRef: RefObject<HTMLElement | null>;
  cardRefs: RefObject<Map<string, HTMLElement>>;
  stops: HighwayStop[];
  activeStopId: string | null;
}

export default function VerticalDriveTimeline({
  sectionRef,
  cardRefs,
  stops,
  activeStopId,
}: VerticalDriveTimelineProps) {
  useEffect(() => {
    const map = cardRefs.current;
    const section = sectionRef.current;
    if (!section) return;
    const registeredIds: string[] = [];
    const cards = section.querySelectorAll<HTMLElement>("[data-stop-id]");
    for (const card of cards) {
      const id = card.dataset.stopId;
      if (id) {
        map.set(id, card);
        registeredIds.push(id);
      }
    }
    return () => {
      for (const id of registeredIds) {
        map.delete(id);
      }
    };
  }, [sectionRef, cardRefs, stops]);

  return (
    <section id="drive-timeline" ref={sectionRef} className="drive-timeline-section">
      <div className="drive-highway-container">
        {SECTORS.map((sector) => {
          const sectorStops = stops.filter((s) => s.sector === sector.id);
          return (
            <div key={sector.id} id={sector.anchor} className="drive-sector-block">
              <div className="drive-sector-gate">
                <span className="drive-sector-code">{sector.label}</span>
                <span className="drive-sector-spacer" aria-hidden="true" />
                <h2 className="drive-sector-title">{sector.title}</h2>
              </div>

              <div className="drive-sector-rows">
                {sectorStops.map((stop, idx) => {
                  const isActive = activeStopId === stop.id;
                  const isHack = stop.sector === "hacks";
                  const hasOrgLogo = Boolean(getEntityLogoUrl(stop.badgeLabel));
                  const showDate = !isHack && Boolean(stop.dateLabel);
                  const sectorNumber = String(idx + 1).padStart(2, "0");

                  return (
                    <div key={stop.id} className="drive-row">
                      <article
                        data-stop-id={stop.id}
                        className={`drive-entry side-${stop.side} sector-${stop.sector}${isActive ? " is-active" : ""}`}
                        style={{ "--card-accent": stop.accentColor } as CSSProperties}
                      >
                        <div className="drive-connector" aria-hidden="true" />
                        <div className="drive-entry-bg-num" aria-hidden="true">
                          {sectorNumber}
                        </div>

                        {(showDate || hasOrgLogo || stop.status) && (
                          <div className="drive-entry-meta">
                            {showDate && <span className="drive-entry-date">{stop.dateLabel}</span>}
                            {stop.status && <span className="drive-status-pill">{stop.status}</span>}
                            {hasOrgLogo && <LogoPill label={stop.badgeLabel} accentColor={stop.accentColor} />}
                          </div>
                        )}

                        <h3 className="drive-entry-title">{stop.title}</h3>
                        {stop.sector === "experience" ? (
                          <div className="drive-entry-company-row">
                            <span className="drive-entry-company-name">{stop.subtitle}</span>
                            {stop.location && (
                              <span className="drive-entry-company-loc">· {stop.location}</span>
                            )}
                          </div>
                        ) : (
                          <div className="drive-entry-subtitle">{stop.subtitle}</div>
                        )}

                        {isHack && stop.hasPhoto && stop.photoUrl && (
                          <div className="drive-hack-photo">
                            <img src={stop.photoUrl} alt={`${stop.badgeLabel} showcase`} loading="lazy" />
                          </div>
                        )}

                        {isHack && stop.summary && (
                          <p className="drive-entry-summary">{stop.summary}</p>
                        )}

                        {!isHack && stop.bullets.length > 0 && (
                          <ul className="drive-entry-bullets">
                            {stop.bullets.map((bullet, bIdx) => (
                              <li key={bIdx} className="drive-entry-bullet">
                                {bullet}
                              </li>
                            ))}
                          </ul>
                        )}

                        {stop.sector === "projects" && stop.youtubeEmbedUrl && (
                          <div className="drive-youtube-wrap">
                            <div className="drive-youtube-frame">
                              <iframe
                                src={stop.youtubeEmbedUrl}
                                title={`${stop.title} demo video`}
                                loading="lazy"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                              />
                            </div>
                          </div>
                        )}

                        {!isHack && stop.tech.length > 0 && (
                          <div className="drive-entry-pills">
                            {stop.tech.map((t) => (
                              <LogoPill key={t} label={t} accentColor={stop.accentColor} />
                            ))}
                          </div>
                        )}

                        {stop.link && (
                          <div className="drive-entry-actions">
                            <a
                              href={stop.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="drive-live-link"
                            >
                              {stop.linkText || "Live"} ↗
                            </a>
                          </div>
                        )}
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
