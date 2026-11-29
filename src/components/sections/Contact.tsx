import type { CSSProperties, RefObject } from "react";
import { meta } from "../../data/portfolio";

interface ContactProps {
  sectionRef?: RefObject<HTMLElement | null>;
}

interface SignPlank {
  id: string;
  title: string;
  subtitle: string;
  direction: "right" | "left";
  bg: string;
  ink: string;
  tiltDeg: number;
  widthPx: number;
  href: string;
  external?: boolean;
}

const SIGN_PLANKS: ReadonlyArray<SignPlank> = [
  {
    id: "email",
    title: "EMAIL",
    subtitle: meta.email,
    direction: "right",
    bg: "#FACC15",
    ink: "#111111",
    tiltDeg: -1.4,
    widthPx: 390,
    href: `mailto:${meta.email}`,
  },
  {
    id: "phone",
    title: "PHONE",
    subtitle: meta.phone,
    direction: "left",
    bg: "#881337",
    ink: "#FAF9F6",
    tiltDeg: 2.2,
    widthPx: 340,
    href: `tel:${meta.phone.replace(/[^+\d]/g, "")}`,
  },
  {
    id: "github",
    title: "GITHUB",
    subtitle: "github.com/tyraakj",
    direction: "right",
    bg: "#0B6B46",
    ink: "#FAF9F6",
    tiltDeg: -1.0,
    widthPx: 375,
    href: meta.github,
    external: true,
  },
  {
    id: "linkedin",
    title: "LINKEDIN",
    subtitle: "linkedin.com/in/tyraakj",
    direction: "left",
    bg: "#1D4ED8",
    ink: "#FAF9F6",
    tiltDeg: 1.8,
    widthPx: 410,
    href: meta.linkedin,
    external: true,
  },
  {
    id: "x",
    title: "X // SOCIAL",
    subtitle: "x.com/tyraaakj",
    direction: "right",
    bg: "#C2410C",
    ink: "#FAF9F6",
    tiltDeg: -1.5,
    widthPx: 335,
    href: meta.x,
    external: true,
  },
];

export default function Contact({ sectionRef }: ContactProps) {
  return (
    <section id="contact" ref={sectionRef} className="contact-signpost-section">
      <div className="drive-finish-gate">
        <div className="drive-checkered-bar" aria-hidden="true" />
        <span className="drive-finish-label">CHECKERED FINISH // ROUTE TERMINUS</span>
      </div>

      <h2 className="section-label">Contact Me</h2>

      <div className="signpost-wrapper">
        <div className="signpost-disc" title={`${meta.location} (${meta.coords})`}>
          <span className="signpost-disc-code">TYR</span>
          <span className="signpost-disc-loc">BOM</span>
        </div>

        <div className="signpost-assembly signpost-centered">
          <div className="signpost-pole-timber" aria-hidden="true" />

          <div className="signpost-plank-stack">
            {SIGN_PLANKS.map((plank) => (
              <a
                key={plank.id}
                href={plank.href}
                target={plank.external ? "_blank" : undefined}
                rel={plank.external ? "noopener noreferrer" : undefined}
                className={`stagger-plank point-${plank.direction}`}
                style={
                  {
                    "--plank-bg": plank.bg,
                    "--plank-ink": plank.ink,
                    "--plank-tilt": `${plank.tiltDeg}deg`,
                    "--plank-w": `${plank.widthPx}px`,
                  } as CSSProperties
                }
              >
                <div className="stagger-plank-inner">
                  <span className="stagger-plank-title">{plank.title}</span>
                  <span className="stagger-plank-sub">{plank.subtitle}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
