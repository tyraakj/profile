interface NavProps {
  onOpenAgentView: () => void;
}

export default function Nav({ onOpenAgentView }: NavProps) {
  return (
    <header className="glass-nav-wrap">
      <nav className="glass-nav" aria-label="Primary Navigation">
        <a href="#hero" className="glass-nav-brand">
          <span>TYRA KJ</span>
        </a>

        <div className="glass-nav-links">
          <a href="#experience">Experience</a>
          <a href="#hacks">Hacks</a>
          <a href="#projects">Projects</a>
          <a href="#skills">Stack</a>
          <a href="#contact">Contact</a>
        </div>

        <a
          href="/?view=agent"
          className="glass-nav-agent-btn"
          onClick={(e) => {
            e.preventDefault();
            onOpenAgentView();
          }}
        >
          <span>FOR AGENTS</span>
        </a>
      </nav>
    </header>
  );
}
