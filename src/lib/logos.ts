const LOGO_DEV_TOKEN = "pk_BZOhereATUe11DHE7ILvBg";

// Explicit brand marks for technologies/protocols whose apex domain is ambiguous or missing on logo.dev.
const DIRECT_ENTITY_LOGOS: Record<string, string> = {
  "Fhenix Hackathon": "https://avatars.githubusercontent.com/u/137282759?s=200&v=4",
  Fhenix: "https://avatars.githubusercontent.com/u/137282759?s=200&v=4",
  FHE: "https://avatars.githubusercontent.com/u/137282759?s=200&v=4",
  JavaScript:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg",
};

const ENTITY_DOMAINS: Record<string, string> = {
  "Astryx.ai": "astryx.ai",
  "Zeu at riidl": "riidl.org",
  riidl: "riidl.org",
  "Monad Blitz V3": "monad.xyz",
  "Monad Blitz V4": "monad.xyz",
  "Monad Blitz Mumbai V3": "monad.xyz",
  "Monad Blitz Mumbai V4": "monad.xyz",
  Monad: "monad.xyz",
  "Codex DevDay": "openai.com",
  "Codex DevDay Exchange Community (Mumbai)": "openai.com",
  Go: "go.dev",
  WebRTC: "webrtc.org",
  TypeScript: "typescriptlang.org",
  React: "react.dev",
  "React Native": "react.dev",
  "React Native (Expo)": "react.dev",
  Expo: "expo.dev",
  "Next.js": "nextjs.org",
  TailwindCSS: "tailwindcss.com",
  Vite: "vite.dev",
  Zod: "zod.dev",
  IPFS: "ipfs.tech",
  MCP: "modelcontextprotocol.io",
  "MCP Protocols": "modelcontextprotocol.io",
  "Node.js": "nodejs.org",
  Python: "python.org",
  Streamlit: "streamlit.io",
  Supabase: "supabase.com",
  PostgreSQL: "postgresql.org",
  Java: "java.com",
  "Spring Boot": "spring.io",
  "Spring Security": "spring.io",
  FastAPI: "fastapi.tiangolo.com",
  LangChain: "langchain.com",
  LangGraph: "langchain.com",
  "watsonx.ai": "ibm.com",
  IBM: "ibm.com",
  "IBM Skills Network": "ibm.com",
  Oracle: "oracle.com",
  Anthropic: "anthropic.com",
  NeonDB: "neon.tech",
  "Apache Kafka": "kafka.apache.org",
  Redis: "redis.io",
  BullMQ: "bullmq.io",
  Docker: "docker.com",
  Linux: "linux.org",
  Git: "git-scm.com",
  "GitHub Actions": "github.com",
  "CI/CD (GitHub Actions)": "github.com",
  "JWE/JWT": "jwt.io",
  "AWS S3": "aws.amazon.com",
  Railway: "railway.app",
  Vercel: "vercel.com",
  Solidity: "soliditylang.org",
  "Base L2": "base.org",
  "Base Sepolia": "base.org",
  "ethers.js": "ethers.org",
  OpenZeppelin: "openzeppelin.com",
  Rust: "rust-lang.org",
};

/**
 * Constructs a high-DPI webp image URL from logo.dev for a given domain.
 */
export function getLogoDevUrl(domain: string): string {
  return `https://img.logo.dev/${domain}?token=${LOGO_DEV_TOKEN}&format=webp&retina=true`;
}

/**
 * Resolves a technology, company, or hackathon label to an explicit brand logo or logo.dev URL.
 */
export function getEntityLogoUrl(label: string): string | null {
  const directUrl = DIRECT_ENTITY_LOGOS[label];
  if (directUrl) return directUrl;
  const domain = ENTITY_DOMAINS[label];
  if (!domain) return null;
  return getLogoDevUrl(domain);
}
