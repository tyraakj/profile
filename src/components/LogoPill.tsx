import { useState } from "react";
import { getEntityLogoUrl } from "../lib/logos";

interface LogoPillProps {
  label: string;
  accentColor?: string;
}

export default function LogoPill({ label, accentColor }: LogoPillProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const logoUrl = getEntityLogoUrl(label);
  const imgFailed = failedUrl === logoUrl;

  return (
    <span className="logo-pill">
      {logoUrl && !imgFailed ? (
        <img
          src={logoUrl}
          alt=""
          className="logo-pill-img"
          loading="lazy"
          onError={() => setFailedUrl(logoUrl)}
        />
      ) : (
        <span
          className="logo-pill-dot"
          style={accentColor ? { background: accentColor } : undefined}
          aria-hidden="true"
        />
      )}
      <span className="logo-pill-text">{label}</span>
    </span>
  );
}
