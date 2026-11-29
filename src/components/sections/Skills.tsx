import type { CSSProperties, RefObject } from "react";
import { useEffect } from "react";
import type { SkillStop } from "../../lib/highwayData";
import LogoPill from "../LogoPill";

interface SkillsProps {
  sectionRef: RefObject<HTMLElement | null>;
  cardRefs: RefObject<Map<string, HTMLElement>>;
  stops: SkillStop[];
  activeStopId: string | null;
}

export default function Skills({
  sectionRef,
  cardRefs,
  stops,
  activeStopId,
}: SkillsProps) {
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
    <section id="skills" ref={sectionRef} className="drive-skills-section">
      <div className="drive-highway-container">
        <div className="drive-sector-block">
          <div className="drive-sector-gate">
            <span className="drive-sector-code">SECTOR 04</span>
            <span className="drive-sector-spacer" aria-hidden="true" />
            <h2 className="drive-sector-title">Tech Stack</h2>
          </div>

          <div className="drive-sector-rows">
            {stops.map((cat) => {
              const isLit = activeStopId === cat.id;
              return (
                <div key={cat.id} className="drive-row">
                  <div
                    data-stop-id={cat.id}
                    className={`drive-entry sector-skills side-${cat.side}${isLit ? " is-active" : ""}`}
                    style={{ "--card-accent": cat.color } as CSSProperties}
                  >
                    <div className="drive-connector" aria-hidden="true" />

                    {/* Reflective Highway Green Direction Plaque pointing into the headlight lane */}
                    <div className="skill-highway-plaque-row">
                      <div className={`skill-highway-plaque dir-${cat.side}`}>
                        <span className="skill-plaque-index">{cat.index}</span>
                        <h3 className="skill-plaque-title">{cat.label}</h3>
                      </div>
                    </div>

                    <div className="drive-entry-pills drive-skill-pills">
                      {cat.primary.map((tech) => (
                        <LogoPill key={tech} label={tech} accentColor={cat.color} />
                      ))}
                      {cat.supporting.map((tag) => (
                        <LogoPill key={tag} label={tag} accentColor={cat.color} />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
