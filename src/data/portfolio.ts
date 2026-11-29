import resumePdf from "../assets/resume.pdf";
import airlinkImg from "../assets/achievements/airlink.jpg";
import fheenvImg from "../assets/achievements/fheenv.jpg";
import melodypayImg from "../assets/achievements/melodypay.jpg";
import torrentiaImg from "../assets/achievements/torrentia.jpg";

export const meta = {
  name: "Tyra KJ",
  title: "Full-Stack & AI Engineer",
  subtitle: "AI · Web3",
  location: "Mumbai, India",
  coords: "19.0760° N / 72.8777° E",
  email: "tyra191712@gmail.com",
  phone: "+91-8928817540",
  github: "https://github.com/tyraakj",
  linkedin: "https://linkedin.com/in/tyraakj",
  x: "https://x.com/tyraaakj",
  portfolio: "https://tyrakj.vercel.app",
  resumeUrl: resumePdf,
  available: true,
};

export interface Project {
  index: string;
  title: string;
  status?: string;
  tag: string;
  desc: string;
  bullets: string[];
  tags: string[];
  link: string | null;
  linkText?: string;
  youtubeEmbedUrl: string | null;
}

export const projects: Project[] = [
  {
    index: "01",
    title: "Torrentia",
    tag: "High-Throughput P2P Content Distribution Network",
    desc: "Decentralized P2P delivery network for multi-GB AI weights streaming 1 MiB SHA-256 content-addressed blocks over WebRTC with a Go WebSocket tracker and HTTP 402 atomic settlement.",
    bullets: [
      "Architected a decentralized P2P content delivery network for multi-GB AI weights, partitioning binaries into 1 MiB SHA-256 content-addressed blocks streamed over WebRTC data channels with adaptive backpressure and progressive IndexedDB reassembly.",
      "Engineered a high-concurrency Go WebSocket tracker with heartbeat liveness probes for swarm discovery, pairing mesh routing with an HTTP 402 protocol that executes atomic two-party settlement prior to chunk dispatch.",
    ],
    tags: ["Go", "WebRTC", "TypeScript", "React", "IPFS"],
    link: "https://github.com/tyraakj/torrentia",
    linkText: "GitHub Repo",
    youtubeEmbedUrl: "https://www.youtube.com/embed/ugdvt36h2M0?si=Hek-65oVPbxICKVR",
  },
  {
    index: "02",
    title: "AirLink",
    tag: "Remote Execution Harness & Safety Gateway",
    desc: "Open-source remote harness for autonomous AI coding agents orchestrating local MCP tool servers over an outbound WebSocket reverse tunnel with <50ms token streaming and a 180s HITL safety gate.",
    bullets: [
      "Architected an open-source remote harness for autonomous AI coding agents, orchestrating local Model Context Protocol (MCP) tool servers to stream real-time LLM token generation and Git diffs at <50ms latency via an outbound WebSocket reverse tunnel (0 open ports).",
      "Enforced runtime safety against destructive agent actions (shell execution, file overwrites) via an interactive 180s Human-in-the-Loop (HITL) gate with automated fallback denial, backed by a 500-event ring buffer (<500 KB RAM) for lossless event replay.",
    ],
    tags: ["TypeScript", "React Native", "WebSockets", "MCP", "Node.js"],
    link: "https://github.com/Team-Managed/AirLink",
    linkText: "GitHub Repo",
    youtubeEmbedUrl: "https://www.youtube.com/embed/Mmmnd_X7pFs?si=yhW1Obb1pO0ze_co",
  },
  {
    index: "03",
    title: "Caliper",
    status: "IN PROGRESS",
    tag: "Local-First LLM Inference Load Tester",
    desc: "A local-first web app for load testing LLM inference endpoints that visualizes TTFT, TPS, and p99 latency in real time with no account, no data leaving your machine.",
    bullets: [
      "A local-first web app for load testing LLM inference endpoints that visualizes TTFT, TPS, and p99 latency in real time with no account, no data leaving your machine.",
    ],
    tags: [],
    link: "https://github.com/tyraakj/Caliper",
    linkText: "GitHub Repo",
    youtubeEmbedUrl: null,
  },
];

export interface SkillCategory {
  id: string;
  label: string;
  index: string;
  color: string;
  primary: string[];
  supporting: string[];
}

export const skills: SkillCategory[] = [
  {
    id: "languages",
    label: "Languages",
    index: "01",
    color: "#2563EB",
    primary: ["Go", "Rust", "TypeScript", "Python"],
    supporting: ["JavaScript", "SQL"],
  },
  {
    id: "systems",
    label: "Systems & Backend",
    index: "02",
    color: "#EA580C",
    primary: ["WebSockets", "WebRTC", "Node.js", "FastAPI"],
    supporting: ["PostgreSQL", "Redis", "BullMQ"],
  },
  {
    id: "security",
    label: "Security & Infrastructure",
    index: "03",
    color: "#0D9488",
    primary: ["Docker", "Linux", "CI/CD (GitHub Actions)", "Git"],
    supporting: ["JWE/JWT", "Cryptography"],
  },
  {
    id: "frontend",
    label: "Frontend & Mobile",
    index: "04",
    color: "#7C3AED",
    primary: ["Next.js", "React", "React Native (Expo)"],
    supporting: ["TailwindCSS", "Vite", "Zod"],
  },
];

export interface TimelineEvent {
  id: string;
  category: "experience" | "achievement";
  badgeType: "INTERNSHIP" | "SPEAKER" | "SPECIAL PRIZE" | "PRIVACY PIONEER" | "RECOGNITION";
  badgeLabel: string; // The Hackathon or Organization name
  projectName?: string; // The project built
  title: string;
  organization: string;
  role: string;
  startMonth: number; // 1 to 12 (Jan=1, Dec=12)
  endMonth: number;   // 1 to 12
  dateLabel: string;
  location: string;
  bullets: string[];
  tech: string[];
  hasPhoto?: boolean;
  photoUrl?: string;
  link?: string | null;
  linkText?: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    subAccent?: string;
  };
}

export const timelineEvents: TimelineEvent[] = [
  {
    id: "exp-zeu",
    category: "experience",
    badgeType: "INTERNSHIP",
    badgeLabel: "riidl",
    title: "Back End Developer Intern",
    organization: "Zeu at riidl",
    role: "Back End Developer Intern",
    startMonth: 1,
    endMonth: 3,
    dateLabel: "January 2026 – March 2026",
    location: "Remote",
    bullets: [
      "Refactored legacy authentication from signed JWTs to authenticated JWE (AES-256-GCM / 2048-bit RSA-OAEP), eliminating plaintext claim exposure across token payloads in transit.",
      "Engineered centralized decryption and schema-validation middleware in Node.js across 15+ backend routes, mitigating MITM attack vectors and hardening endpoints against token replay.",
    ],
    tech: ["Node.js", "JWE", "JWT", "API Security", "Cryptography", "REST APIs"],
    hasPhoto: false,
    colorScheme: {
      primary: "#4c1d95",   // Deep Violet
      secondary: "#7c3aed", // Electric Purple
      accent: "#c026d3",    // Neon Magenta
      subAccent: "#141221",
    },
  },
  {
    id: "exp-garuna",
    category: "experience",
    badgeType: "INTERNSHIP",
    badgeLabel: "GarunaCDX",
    title: "Data Analyst Intern",
    organization: "GarunaCDX",
    role: "Data Analyst Intern",
    startMonth: 3,
    endMonth: 4,
    dateLabel: "March 2026 – April 2026",
    location: "Remote",
    bullets: [
      "Built an automated ETL data ingestion pipeline and interactive Streamlit analytics dashboard, aggregating and normalizing 200+ multi-source web-scraped job datasets into structured relational schemas.",
      "Authored optimized SQL queries and indexing strategies on Supabase (PostgreSQL), delivering sub-second (<200ms) analytical query latency across real-time trend visualization dashboards.",
    ],
    tech: ["Python", "Streamlit", "Supabase", "PostgreSQL", "Data Visualization", "ETL"],
    hasPhoto: false,
    colorScheme: {
      primary: "#c026d3",   // Neon Magenta
      secondary: "#fbbf24", // Radiant Amber
      accent: "#ea580c",    // Hot Flame Orange
      subAccent: "#1e1b4b",
    },
  },
  {
    id: "ach-vaulted",
    category: "achievement",
    badgeType: "RECOGNITION",
    badgeLabel: "HackWithIndia",
    projectName: "Vaulted",
    title: "Tychi Labs Recognition — HackWithIndia 3.0",
    organization: "Tychi Labs / HackWithIndia 3.0",
    role: "Tychi Labs Recognition",
    startMonth: 5,
    endMonth: 5,
    dateLabel: "May 2026",
    location: "National / Remote",
    bullets: [
      "Tychi Labs Recognition at HackWithIndia 3.0 for Vaulted.",
      "Automated milestone escrow platform featuring account/transaction abstraction, on-chain caller identity enforcement, and dispute resolution state machine.",
    ],
    tech: ["Solidity", "Base Sepolia", "Account Abstraction", "Smart Contracts", "TypeScript"],
    hasPhoto: false,
    link: "https://github.com/tyraakj/Vaulted",
    linkText: "GitHub Repo",
    colorScheme: {
      primary: "#0D9488",   // Teal/Ice Blue
      secondary: "#7c3aed", // Electric Purple
      accent: "#38bdf8",    // Sky
      subAccent: "#0f172a",
    },
  },
  {
    id: "ach-melodypay",
    category: "achievement",
    badgeType: "SPECIAL PRIZE",
    badgeLabel: "Monad Blitz V3",
    projectName: "MelodyPay",
    title: "Prize Winner — Monad Blitz Mumbai V3",
    organization: "Monad Blitz Mumbai V3",
    role: "Prize Winner",
    startMonth: 6,
    endMonth: 6,
    dateLabel: "20th June 2026",
    location: "Mumbai",
    bullets: [
      "Prize Winner at Monad Blitz Mumbai V3 for MelodyPay.",
      "Acoustic offline crypto payment protocol that signs transactions offline and broadcasts them over near-ultrasonic audio frequencies without cellular or internet connectivity.",
    ],
    tech: ["Web Audio API", "Ultrasonic Frequencies", "Monad", "Offline Protocols", "Cryptography"],
    hasPhoto: true,
    photoUrl: melodypayImg,
    link: "https://github.com/Team-Managed/MelodyPay",
    linkText: "GitHub Repo",
    colorScheme: {
      primary: "#ea580c",   // Flame Orange
      secondary: "#fbbf24", // Radiant Amber
      accent: "#c026d3",    // Neon Magenta
      subAccent: "#2e1065",
    },
  },
  {
    id: "exp-astryx",
    category: "experience",
    badgeType: "INTERNSHIP",
    badgeLabel: "Astryx.ai",
    title: "Full Stack Engineer Intern",
    organization: "Astryx.ai",
    role: "Full Stack Engineer Intern",
    startMonth: 6,
    endMonth: 8,
    dateLabel: "June 2026 – August 2026",
    location: "Remote",
    bullets: [
      "Architected production client infrastructure in Next.js and React, diagnosing and resolving complex SSR hydration mismatches while reducing initial page load times by ∼35%.",
      "Engineered client-side state architecture using Zustand and custom hooks, eliminating ∼40% of redundant component re-renders and ensuring real-time state synchronization across concurrent user sessions.",
    ],
    tech: ["Next.js", "React", "TailwindCSS", "TypeScript", "Zustand"],
    hasPhoto: false,
    colorScheme: {
      primary: "#ea580c",   // Hot Flame Orange
      secondary: "#fbbf24", // Radiant Amber
      accent: "#0D9488",    // Cyber Teal
      subAccent: "#1c1917",
    },
  },
  {
    id: "ach-fheenv",
    category: "achievement",
    badgeType: "PRIVACY PIONEER",
    badgeLabel: "Fhenix Hackathon",
    projectName: "fheENV",
    title: "Privacy Pioneer Winner — Fhenix Hackathon",
    organization: "Fhenix Hackathon",
    role: "Privacy Pioneer Winner",
    startMonth: 7,
    endMonth: 7,
    dateLabel: "4th July 2026",
    location: "Global / Remote",
    bullets: [
      "Privacy Pioneer Winner at Fhenix Hackathon for fheENV.",
      "Zero-trust encrypted secrets and configuration manager that stores and evaluates environment variables directly on encrypted state using Fully Homomorphic Encryption (FHE).",
    ],
    tech: ["FHE", "Fhenix", "Rust", "Zero-Trust", "Cryptography", "Solidity"],
    hasPhoto: true,
    photoUrl: fheenvImg,
    link: "https://github.com/Team-Managed/fheENV",
    linkText: "GitHub Repo",
    colorScheme: {
      primary: "#7c3aed",   // Electric Purple
      secondary: "#0D9488", // Cyber Teal
      accent: "#fbbf24",    // Radiant Amber
      subAccent: "#09090b",
    },
  },
  {
    id: "ach-torrentia",
    category: "achievement",
    badgeType: "SPECIAL PRIZE",
    badgeLabel: "Monad Blitz V4",
    projectName: "Torrentia",
    title: "Winner — Monad Blitz Mumbai V4",
    organization: "Monad Blitz Mumbai V4",
    role: "Track Winner",
    startMonth: 9,
    endMonth: 9,
    dateLabel: "19th September 2026",
    location: "Mumbai",
    bullets: [
      "Awarded Track Winner at Monad Blitz Mumbai V4 for Torrentia.",
      "Engineered a decentralized peer-to-peer AI model weights delivery network leveraging WebRTC data channels and high-throughput atomic micropayments.",
    ],
    tech: ["WebRTC", "Monad", "P2P Protocols", "Atomic Micropayments", "TypeScript"],
    hasPhoto: true,
    photoUrl: torrentiaImg,
    link: "https://github.com/tyraakj/torrentia",
    linkText: "GitHub Repo",
    colorScheme: {
      primary: "#c026d3",   // Neon Magenta
      secondary: "#ea580c", // Flame Orange
      accent: "#7c3aed",    // Electric Purple
      subAccent: "#18181b",
    },
  },
  {
    id: "ach-airlink",
    category: "achievement",
    badgeType: "SPEAKER",
    badgeLabel: "Codex DevDay",
    projectName: "AirLink",
    title: "Speaker — Codex DevDay Exchange Community",
    organization: "Codex DevDay Exchange Community (Mumbai)",
    role: "Speaker",
    startMonth: 10,
    endMonth: 10,
    dateLabel: "10th October 2026",
    location: "Mumbai",
    bullets: [
      "Presented AirLink at Codex DevDay Exchange Community in Mumbai.",
      "Detailed AirLink's architecture including its outbound WebSocket reverse tunnel, MCP tool orchestration protocol, and ultra-low latency <50ms token streaming pipeline.",
    ],
    tech: ["WebSockets", "MCP Protocols", "FastAPI", "Token Streaming", "Reverse Tunneling"],
    hasPhoto: true,
    photoUrl: airlinkImg,
    link: "https://github.com/Team-Managed/AirLink",
    linkText: "GitHub Repo",
    colorScheme: {
      primary: "#fbbf24",   // Radiant Amber
      secondary: "#ea580c", // Flame Orange
      accent: "#0D9488",    // Cyber Teal
      subAccent: "#172554",
    },
  },
];
