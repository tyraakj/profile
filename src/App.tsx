import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AgentView from "./components/AgentView";
import Cursor from "./components/Cursor";
import Footer from "./components/Footer";
import Nav from "./components/Nav";
import Contact from "./components/sections/Contact";
import Hero from "./components/sections/Hero";
import Skills from "./components/sections/Skills";
import VerticalDriveTimeline from "./components/sections/VerticalDriveTimeline";
import { projects, skills, timelineEvents } from "./data/portfolio";
import { useDriveWorldCanvas } from "./hooks/useDriveWorldCanvas";
import { isAgentViewLocation } from "./lib/agentMarkdown";
import { buildHighwayStops, buildSkillStops } from "./lib/highwayData";

interface DrivePortfolioProps {
  onOpenAgentView: () => void;
}

function DrivePortfolio({ onOpenAgentView }: DrivePortfolioProps) {
  const worldRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLElement>(null);
  const skillsRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [activeStopId, setActiveStopId] = useState<string | null>(null);

  const stops = useMemo(() => buildHighwayStops(timelineEvents, projects), []);
  const skillStops = useMemo(() => buildSkillStops(skills), []);
  const allStops = useMemo(() => [...stops, ...skillStops], [stops, skillStops]);

  const handleActiveStopChange = useCallback((id: string | null) => {
    setActiveStopId(id);
  }, []);

  const canvasRef = useDriveWorldCanvas({
    worldRef,
    heroRef,
    cardRef,
    timelineRef,
    endRef: contactRef,
    cardRefs,
    stops: allStops,
    onActiveStopChange: handleActiveStopChange,
  });

  return (
    <>
      <Nav onOpenAgentView={onOpenAgentView} />
      <div id="drive-world" ref={worldRef} className="drive-world">
        <canvas id="car-grid-canvas" ref={canvasRef} className="drive-world-canvas" aria-hidden="true" />
        <Hero heroRef={heroRef} cardRef={cardRef} />
        <VerticalDriveTimeline
          sectionRef={timelineRef}
          cardRefs={cardRefs}
          stops={stops}
          activeStopId={activeStopId}
        />
        <Skills
          sectionRef={skillsRef}
          cardRefs={cardRefs}
          stops={skillStops}
          activeStopId={activeStopId}
        />
        <Contact sectionRef={contactRef} />
      </div>
      <Footer />
    </>
  );
}

export default function App() {
  const [isAgentView, setIsAgentView] = useState(() =>
    isAgentViewLocation(window.location.pathname, window.location.search)
  );

  useEffect(() => {
    const onPopState = () => {
      setIsAgentView(isAgentViewLocation(window.location.pathname, window.location.search));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openAgentView = useCallback(() => {
    window.history.pushState(null, "", "/?view=agent");
    setIsAgentView(true);
    window.scrollTo(0, 0);
  }, []);

  const exitAgentView = useCallback(() => {
    window.history.pushState(null, "", "/");
    setIsAgentView(false);
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Cursor />
      {isAgentView ? (
        <AgentView onExitAgentView={exitAgentView} />
      ) : (
        <DrivePortfolio onOpenAgentView={openAgentView} />
      )}
    </>
  );
}
