import type { RefObject } from "react";
import { meta } from "../../data/portfolio";
import LogoPill from "../LogoPill";

interface HeroProps {
  heroRef: RefObject<HTMLElement | null>;
  cardRef: RefObject<HTMLDivElement | null>;
}

const HERO_STACK = ["TypeScript", "React", "Next.js", "Go", "Node.js", "Python"];

export default function Hero({ heroRef, cardRef }: HeroProps) {
  const scrollToTimeline = () => {
    document.getElementById("drive-timeline")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="hero" ref={heroRef}>
      <div className="hero-ui hero-ui-centered" id="hero-ui">
        <div className="hero-editorial" ref={cardRef}>
          <div className="hero-eyebrow">
            <span>{meta.title.toUpperCase()}</span>
          </div>

          <h1 className="hero-editorial-title">TYRA KJ</h1>

          <p className="hero-editorial-bio">
            Building web, mobile, and AI agent architectures across TypeScript, Go, and Python.
            Shipped remote autonomous AI agent harnesses and decentralized P2P networks; 4× hackathon winner.
          </p>

          <div className="hero-editorial-actions">
            <button type="button" onClick={scrollToTimeline} className="btn-editorial-dark">
              View Work →
            </button>
            <a
              href={meta.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-editorial-light"
            >
              Resume ⤓
            </a>
          </div>

          <div className="hero-stack-strip">
            <div className="hero-stack-caption">BUILT ACROSS THE STACK</div>
            <div className="hero-stack-pills">
              {HERO_STACK.map((item) => (
                <LogoPill key={item} label={item} />
              ))}
            </div>
          </div>
        </div>

        <div className="scroll-hint" aria-hidden="true">
          <span>SCROLL TO DRIVE</span>
          <div className="scroll-line" />
        </div>
      </div>
    </section>
  );
}
