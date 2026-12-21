export type ArtifactSkin =
  | "boarding-pass"
  | "baggage-tag"
  | "retro-crt"
  | "garment-tag"
  | "spiral-notebook";

export type ProjectSection = "currently-cooking" | "recently-made" | "other-work";

export type ProjectStatus = "Active" | "Shipped" | "Open Source" | "In Progress";

export interface ProjectTradeoff {
  tension: string;
  resolution: string;
}

export interface StrategicCaseStudy {
  id: string;
  title: string;
  subtitle: string;
  category: "Enterprise AI & Systems" | "Applied ML & Vision" | "NLP & Cloud Architecture" | string;
  role: string;
  organization?: string;
  period: string;
  accentColor: string;
  metricBadge: {
    value: string;
    label: string;
  };
  context: string;
  execution: {
    architecture: string[];
    techStack: string[];
    diagramSnippet?: string;
  };
  tradeoffs: {
    tension: string;
    resolution: string;
  }[];
  learntThat: string;
  githubUrl?: string;
  liveUrl?: string;
}

export interface SideQuest {
  id: string;
  title: string;
  oneLiner: string;
  category: "Edge AI" | "IoT Hardware" | "Computer Vision" | "Systems" | string;
  stack: string[];
  latencyOrMetric?: string;
  githubUrl: string;
  demoUrl?: string;
  status: "Active" | "Shipped" | "Open Source" | string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  role?: string;
  organization?: string;
  period?: string;
  accentColor: string;
  metricValue?: string;
  metricLabel?: string;
  summary: string;
  context?: string;
  learntThat?: string;
  architecture: string[];
  techStack: string[];
  tradeoffs?: ProjectTradeoff[];
  artifactSkin: ArtifactSkin;
  artifactMetadata?: {
    barcode?: string;
    seatOrGate?: string;
    flightNo?: string;
    stampText?: string;
    stampColor?: string;
    terminalText?: string;
    careIcons?: string[];
    wireCount?: number;
    wipNote?: string;
    tagNumber?: string;
    eyeletColor?: string;
    [key: string]: any;
  };
  section: ProjectSection;
  status: ProjectStatus;
  displayOrder: number;
  featured: boolean;
  githubUrl?: string;
  liveUrl?: string;
}

// Initial rich dataset fallback
export const initialProjects: ProjectItem[] = [
  {
    id: "proj-media-chronicle",
    slug: "media-chronicle",
    title: "Media Chronicle: A Private Photo Library",
    subtitle: "Find your photos by who, where and what. Nothing leaves your PC.",
    category: "Applied ML & Vision",
    role: "Product Architect & Lead Developer",
    period: "2026 — Present",
    accentColor: "#f43f5e",
    metricValue: "23×",
    metricLabel: "Faster indexing on a GPU (0.6s vs 13s a photo)",
    summary:
      "A Windows app that indexes photos where they already sit and lets you search them in plain words. No cloud, no account.",
    context:
      "Years of photos live on external drives. Cloud apps want an upload and a yearly fee.",
    architecture: [
      "A Flutter app and a local Python engine, both on your PC",
      "Finds faces, then groups the same person together",
      "Turns every photo into something searchable by meaning",
      "Everything is stored in one folder you own",
    ],
    techStack: ["Flutter", "FastAPI", "SQLite", "LanceDB", "PyTorch", "llama.cpp"],
    tradeoffs: [
      {
        tension: "One small GPU, two big models",
        resolution: "They take turns: one loads while the other rests.",
      },
      {
        tension: "Private vs. convenient",
        resolution: "Nothing downloads on its own. You choose when.",
      },
    ],
    learntThat:
      "A 6 GB graphics card shaped the whole design. Constraints make the sharpest product decisions.",
    artifactSkin: "retro-crt",
    artifactMetadata: {
      terminalText: "LOCAL INDEX // READY",
      stampText: "NOTHING LEAVES YOUR PC",
      stampColor: "#10b981",
      wipNote: "Next up: licence and trial, an installer, then macOS.",
    },
    section: "currently-cooking",
    status: "In Progress",
    displayOrder: 1,
    featured: true,
    githubUrl: "https://github.com/akshatdhaundiyal/media_chronicle",
  },
  {
    id: "proj-nowsentinel",
    slug: "nowsentinel",
    title: "NowSentinel: An AI Copilot IT Teams Can Trust",
    subtitle: "Reads the logs, drafts the fix, asks a human when it is unsure.",
    category: "Enterprise AI & Systems",
    role: "Product & Systems Builder",
    period: "2026 — Present",
    accentColor: "#06b6d4",
    metricValue: "85%",
    metricLabel: "Confidence needed to skip a human",
    summary:
      "An incident copilot that finds similar past tickets, drafts a fix and scores its own confidence. Anything unsure goes to a person.",
    context:
      "IT teams will not run AI-written commands they cannot check, audit or afford.",
    architecture: [
      "Logs in, similar past tickets found, a fix drafted",
      "A confidence score decides: go ahead, or ask a human",
      "Every step traced, costed and scrubbed of secrets",
      "Next: an approval-gated workflow you can drive over MCP",
    ],
    techStack: ["FastAPI", "Qdrant", "Gemini", "Langfuse", "Grafana", "Nuxt"],
    tradeoffs: [
      {
        tension: "Automation vs. safety",
        resolution: "An 85% bar: high enough to trust, low enough to save time.",
      },
      {
        tension: "One monitoring tool vs. two",
        resolution: "One for AI traces, one for system health. They answer different questions.",
      },
    ],
    learntThat:
      "Trust is the product. The approval step matters more than the model.",
    artifactSkin: "spiral-notebook",
    artifactMetadata: {
      wipNote: "Prototype built. Rebuilding it as an approval-gated workflow.",
    },
    section: "currently-cooking",
    status: "In Progress",
    displayOrder: 2,
    featured: true,
    githubUrl: "https://github.com/akshatdhaundiyal",
  },
  {
    id: "proj-actuarial-glm",
    slug: "frequency-severity-pricing-model",
    title: "Actuarial Pricing & GLM Triage Engine",
    subtitle: "Decomposing Enterprise Policy Risk into a Two-Stage Statistical Triage Matrix",
    category: "Enterprise AI & Systems",
    role: "Lead Analytics Architect (Data Scientist)",
    organization: "EXL Service",
    period: "2023 — 2024",
    accentColor: "#6366f1",
    metricValue: "+$12M",
    metricLabel: "Annual Audit Premium Recovery",
    summary:
      "Decomposed commercial insurance policy audits into a two-stage statistical triage matrix (Binomial GLM frequency × Gamma GLM severity), prioritizing field dispatches and automating zero-variance accounts.",
    context:
      "Commercial insurance accounts operate on estimated exposures with year-end reconciliation audits. Sending field auditors out blindly on millions in policy volume burned operational budget on zero-variance accounts, while massive under-reported liabilities slipped past blunt heuristic rules.",
    architecture: [
      "Decomposed classification problem into two distinct statistical targets: a Binomial GLM (logit link) predicting adjustment probability, and a Gamma GLM (log link) estimating recoverable dollar severity.",
      "Engineered an automated Expected Audit Value (EAV = P(Adjustment) × E[Severity]) prioritization matrix.",
      "Built schema contracts and idempotent feature validation pipelines in Python to guarantee production reproducibility across multi-million row quarterly policy dumps.",
    ],
    techStack: ["Python", "Statsmodels", "Actuarial GLMs", "XGBoost", "PostgreSQL", "SQL"],
    tradeoffs: [
      {
        tension: "Black-Box Gradient Boosting vs. Interpretable Actuarial GLMs",
        resolution:
          "Underwriters refused black-box deep learning scores for regulatory compliance. By calibrating robust Poisson/Gamma GLMs, we maintained mathematical transparency while matching 98% of the boosted tree's ranking power.",
      },
      {
        tension: "Field Audit Dispatch Cost vs. False Positive Rates",
        resolution:
          "Calibrated cost-sensitive threshold curves: tier-1 high EAV accounts received physical audits, moderate EAV went to remote phone desk audits, and low variance accounts were automated via self-serve portals.",
      },
    ],
    learntThat:
      "In enterprise AI, stakeholder adoption is governed by explainability and unit economics, not raw test-set F1. Giving underwriting executives verifiable mathematical coefficients enabled them to trust model recommendations across $100M+ risk portfolios.",
    artifactSkin: "boarding-pass",
    artifactMetadata: {
      barcode: "GLM-4921-99210-EXL",
      seatOrGate: "GATE 04 • ZONE A",
      flightNo: "AUDIT-2024",
      stampText: "EXECUTIVE AUDIT // VERIFIED +$12M",
      stampColor: "#d94e34",
    },
    section: "recently-made",
    status: "Shipped",
    displayOrder: 3,
    featured: true,
    githubUrl: "https://github.com/akshatdhaundiyal",
  },
  {
    id: "proj-claims-vertex",
    slug: "claims-text-analytics-vertex-ai",
    title: "Claims NLP Triage on Google Vertex AI",
    subtitle: "Team-Built Text Analytics Pipeline Flagging Subrogation & Litigation Signals in Unstructured Notes",
    category: "NLP & Cloud Architecture",
    role: "Contributor",
    organization: "EXL Service",
    period: "2023 — 2024",
    accentColor: "#06b6d4",
    metricValue: "70%",
    metricLabel: "Team Result: Reduction in Triage Latency",
    summary:
      "A team-built text ingestion and transformer inference pipeline on Google Vertex AI that extracts subrogation and litigation signals from unstructured insurance adjuster notes. I contributed to it as part of the team.",
    context:
      "Insurance adjusters generate tens of thousands of freeform clinical and accident notes every day. Hidden inside these unstructured text blocks were critical indicators: impending attorney involvement and third-party recovery opportunities that expired if not acted upon rapidly.",
    architecture: [
      "The team's ingestion pipeline used spaCy for custom named-entity recognition and automated PII scrubbing (SSNs, policy IDs, medical codes).",
      "Fine-tuned transformer models and sentence embeddings classified litigation risk and subrogation recovery flags.",
      "Weights were packaged in an asynchronous FastAPI inference container on Google Vertex AI custom prediction endpoints with auto-scaling.",
    ],
    techStack: ["Google Vertex AI", "Hugging Face BERT", "spaCy", "Sentence Transformers", "FastAPI", "Docker"],
    tradeoffs: [
      {
        tension: "Transformer Model Size vs. Production SLA Latency",
        resolution:
          "The team applied post-training int8 quantization and torchscript compilation, cutting container memory footprint by 60% and dropping p95 inference latency below 85ms.",
      },
      {
        tension: "Cold Start Latency vs. Cloud Compute Idle Cost",
        resolution:
          "Configured minimal warm replica triggers with custom health probes, eliminating 10-second cold start spikes on morning batch processing runs.",
      },
    ],
    learntThat:
      "Model accuracy on static validation sets is meaningless if cold starts breach SLA. Watching the team trade a little offline F1 for quantization and container warmup showed me how much serving latency drives adoption.",
    artifactSkin: "baggage-tag",
    artifactMetadata: {
      tagNumber: "VTX-77402-NLP",
      stampText: "SLA VERIFIED (<85MS)",
      stampColor: "#10b981",
      eyeletColor: "#cbd5e1",
    },
    section: "other-work",
    status: "Shipped",
    displayOrder: 8,
    featured: false,
    githubUrl: "https://github.com/akshatdhaundiyal",
  },
  {
    id: "proj-washqueue",
    slug: "washqueue",
    title: "WashQueue Smart Appliance",
    subtitle: "Hostel Laundry Telemetry with Tuya Smart Plugs, 2-Min Soak Debounce, and Native WebSockets",
    category: "IoT Hardware | 2024",
    accentColor: "#10b981",
    metricValue: "<1s",
    metricLabel: "Live WebSocket State Broadcast",
    summary:
      "Hostel laundry telemetry appliance using local Tuya smart plugs, a 2-min soak debounce algorithm, and native WebSockets broadcasting real-time cycle status.",
    architecture: [
      "Sub-second power draw monitoring via TinyTuya local protocol",
      "State-machine debounce isolating machine pauses from full wash completion",
      "Full duplex WebSocket broadcast to mobile PWA",
    ],
    techStack: ["FastAPI", "WebSockets (/ws)", "TinyTuya", "SQLite", "Next.js"],
    artifactSkin: "spiral-notebook",
    artifactMetadata: {
      wireCount: 8,
      stampText: "CAMPUS IOT // SHIPPED",
    },
    section: "other-work",
    status: "Shipped",
    displayOrder: 4,
    featured: false,
    githubUrl: "https://github.com/akshatdhaundiyal/washqueue",
  },
  {
    id: "proj-rooftop-analysis",
    slug: "rooftop-analysis",
    title: "Rooftop Solar & Hazard CV",
    subtitle: "Deep Learning Semantic Segmentation Isolating Degradation & Usable Solar Area",
    category: "Computer Vision | 2024",
    accentColor: "#f59e0b",
    metricValue: "~85%",
    metricLabel: "Risk Segmentation Precision",
    summary:
      "Deep learning semantic segmentation isolating rooftop degradation, structural risk markers, and usable solar area from high-resolution satellite imagery.",
    architecture: [
      "U-Net / Mask R-CNN multi-class segmentation pipeline",
      "Automated orthomosaic preprocessing and tile normalization",
      "GeoJSON polygon hazard export for underwriting risk scoring",
    ],
    techStack: ["PyTorch", "OpenCV", "FastAPI", "Satellite Imagery"],
    artifactSkin: "garment-tag",
    artifactMetadata: {
      careIcons: ["clean", "safe", "verified", "solar"],
      stampText: "CV SEGMENTATION",
    },
    section: "other-work",
    status: "Shipped",
    displayOrder: 5,
    featured: false,
    githubUrl: "https://github.com/akshatdhaundiyal/rooftop_analysis",
  },
  {
    id: "proj-marketplace",
    slug: "dropshipping-marketplace",
    title: "Decentralized Marketplace Broker",
    subtitle: "Multi-Vendor Inventory Synchronization & Automated Order Routing Engine",
    category: "Systems | 2023",
    accentColor: "#8b5cf6",
    metricValue: "100%",
    metricLabel: "Multi-Supplier Stock Synchronization",
    summary:
      "Multi-vendor inventory synchronization and automated order fulfillment routing engine handling split-order supplier dispatch and automated webhook retries.",
    architecture: [
      "Idempotent webhook intake queues with exponential backoff",
      "Real-time atomic stock decrement across split supplier warehouses",
      "Dockerized microservice cluster with PostgreSQL transaction locks",
    ],
    techStack: ["Python", "PostgreSQL", "Docker", "REST Webhooks"],
    artifactSkin: "spiral-notebook",
    artifactMetadata: {
      wireCount: 8,
      stampText: "OPEN SOURCE",
    },
    section: "other-work",
    status: "Open Source",
    displayOrder: 6,
    featured: false,
    githubUrl: "https://github.com/Prodman-MU/dropshipping-marketplace",
  },
  {
    id: "proj-portfolio-platform",
    slug: "portfolio-platform-fullstack",
    title: "Next.js Full-Stack Portfolio Platform",
    subtitle: "Containerized Developer Showcase with Physical Artifacts & Medium Syndication",
    category: "Systems | 2026",
    accentColor: "#d94e34",
    metricValue: "150MB",
    metricLabel: "Standalone Google Cloud Run Container",
    summary:
      "Clean Next.js 15 App Router portfolio engine with authentic physical artifact aesthetic, dynamic Super Admin blog studio, and 1-click Medium cross-posting.",
    architecture: [
      "Next.js 15 standalone output packaged into multi-stage Docker container",
      "Dual database/in-memory fallback ensuring zero downtime if PostgreSQL is unreachable",
      "Medium REST v1 syndication with canonical URL SEO attribution",
    ],
    techStack: ["Next.js 15", "React 19", "Prisma ORM", "Tailwind CSS", "Docker"],
    artifactSkin: "spiral-notebook",
    artifactMetadata: {
      wireCount: 8,
      stampText: "PRODUCTION READY",
    },
    section: "other-work",
    status: "Active",
    displayOrder: 7,
    featured: false,
    githubUrl: "https://github.com/akshatdhaundiyal/portfolio_platform",
  },
];

// Backwards compatibility aliases
export const strategicCaseStudies: StrategicCaseStudy[] = initialProjects
  .filter((p) => p.section === "recently-made" || p.section === "currently-cooking")
  .map((p) => ({
    id: p.slug,
    title: p.title,
    subtitle: p.subtitle || "",
    category: p.category,
    role: p.role || "",
    organization: p.organization,
    period: p.period || "",
    accentColor: p.accentColor,
    metricBadge: {
      value: p.metricValue || "",
      label: p.metricLabel || "",
    },
    context: p.context || p.summary,
    execution: {
      architecture: p.architecture,
      techStack: p.techStack,
    },
    tradeoffs: p.tradeoffs || [],
    learntThat: p.learntThat || "",
    githubUrl: p.githubUrl,
    liveUrl: p.liveUrl,
  }));

export const sideQuests: SideQuest[] = initialProjects
  .filter((p) => p.section === "other-work")
  .map((p) => ({
    id: p.slug,
    title: p.title,
    oneLiner: p.summary || p.subtitle || "",
    category: p.category,
    stack: p.techStack,
    latencyOrMetric: p.metricValue,
    githubUrl: p.githubUrl || "",
    demoUrl: p.liveUrl,
    status: p.status,
  }));
