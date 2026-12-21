export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location?: string | null;
  period: string;
  startDate?: Date | null;
  endDate?: Date | null;
  current: boolean;
  description?: string | null;
  highlights: string[];
  skills: string[];
  displayOrder: number;
  featured: boolean;
}

export const initialExperiences: ExperienceItem[] = [
  {
    id: "exp-exl",
    company: "EXL Service · Insurance & Actuarial AI Practice",
    role: "Lead Data Scientist & Analytics Architect",
    location: "India · Open to Global / Relocation",
    period: "2023 — Present",
    current: true,
    description: "Insurance & Actuarial AI Practice Lead",
    highlights: [
      "Architected and deployed enterprise compound Generalized Linear Models (Poisson frequency × Gamma severity) for commercial property casualty underwriting, unlocking +$12M in annual premium adjustments.",
      "Contributed to a team-built NLP triage pipeline on Google Vertex AI that extracts claimant injury severity from unstructured notes.",
      "Authored end-to-end model governance whitepapers complying with strict US state regulatory filing standards, ensuring zero black-box bias and full statistical auditability.",
      "Directed cross-functional sprints across actuaries, software engineers, and underwriting executives to align algorithmic output with commercial loss-ratio targets.",
    ],
    skills: ["Compound GLMs", "Google Vertex AI", "PyTorch", "Model Governance", "Actuarial Science"],
    displayOrder: 1,
    featured: true,
  },
  {
    id: "exp-media-chronicle",
    company: "Media Chronicle · Private Photo Library",
    role: "Product & Systems Builder (solo)",
    location: "Remote",
    period: "2026 — Present",
    current: true,
    description: "A private, offline photo library for Windows",
    highlights: [
      "Built a local-first photo library: faces, plain-word search and captions all run on the user's PC, and nothing is uploaded.",
      "Measured indexing at 0.6 s a photo on a GPU against 13 s on a CPU, and made two large models share one small GPU by taking turns.",
    ],
    skills: ["Computer Vision", "FastAPI", "LanceDB", "Local-First Architecture"],
    displayOrder: 2,
    featured: true,
  },
  {
    id: "exp-washqueue",
    company: "WashQueue Smart Appliance & Platform",
    role: "Full-Stack Systems Engineer",
    location: "India",
    period: "2024",
    current: false,
    description: "Low-latency telemetry streaming & IoT appliance platform",
    highlights: [
      "Implemented low-latency telemetry streaming using FastAPI, WebSockets, and Redis for real-time appliance state synchronization across 500+ simulated nodes.",
      "Engineered containerized deployment topology with Docker and automated CI/CD GitHub Actions pipelines.",
    ],
    skills: ["FastAPI", "WebSockets", "Redis", "Docker", "CI/CD"],
    displayOrder: 3,
    featured: true,
  },
];
