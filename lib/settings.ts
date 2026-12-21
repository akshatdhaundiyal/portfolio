import { prisma } from "./prisma";

export interface AboutPolaroidItem {
  id: string;
  imageUrl: string;
  caption: string;
  locationOrDate?: string;
  rotation?: number;
  linkUrl?: string;
}

export interface PinnedStravaActivity {
  title: string;
  sportType: string; // "Run" | "Ride" | "Workout"
  distance: string; // e.g. "5.2 km"
  pace: string; // e.g. "5:12 /km"
  duration: string; // e.g. "26m 40s"
  date: string; // e.g. "Recent Activity"
  stravaUrl: string;
}

export interface WorkspaceSettings {
  displayName: string;
  headline: string;
  bio: string;
  locationPill: string;
  educationBadge: string;
  contactEmail: string;
  githubUsername: string;
  linkedinUrl: string;
  twitterUrl: string;
  cvDownloadUrl: string;
  githubToken: string;
  mediumToken: string;
  trelloBoardUrl: string;
  rolesConfig: {
    superAdminPasscode: string;
    adminPasscode: string;
    devPasscode: string;
  };
  aboutPolaroids?: AboutPolaroidItem[];
  pinnedStrava?: PinnedStravaActivity;
  lastUpdated: string;
}

let memorySettings: WorkspaceSettings = {
  displayName: "Akshat Dhaundiyal",
  headline: "AI Product Strategy & Applied ML Systems",
  bio: "Lead Analytics Architect and MBA Candidate bridging mathematical soundness with commercial enterprise outcomes. Architect of +$12M impact systems.",
  locationPill: "India (GMT +5:30) • MBA Candidate",
  educationBadge: "MBA Candidate @ High-Leverage AI Systems",
  contactEmail: "akshatdhaundiyal@gmail.com",
  githubUsername: "akshatdhaundiyal",
  linkedinUrl: "https://linkedin.com/in/akshatdhaundiyal",
  twitterUrl: "https://twitter.com/akshatdhaundiyal",
  cvDownloadUrl: "/resume",
  githubToken: "ghp_mock_live_telemetry_token_99182",
  mediumToken: "",
  trelloBoardUrl: "https://trello.com/b/akshat-studio-production",
  rolesConfig: {
    superAdminPasscode: "super123",
    adminPasscode: "admin123",
    devPasscode: "dev123",
  },
  aboutPolaroids: [
    {
      id: "polaroid-1",
      imageUrl: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80",
      caption: "Early morning trail kilometers & road resets.",
      locationOrDate: "Cycling & Roads // 6:00 AM",
      rotation: -2,
      linkUrl: "https://instagram.com",
    },
    {
      id: "polaroid-2",
      imageUrl: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=600&q=80",
      caption: "Court time: quick reflexes, smashes & zero screens.",
      locationOrDate: "Weekend Badminton Sessions",
      rotation: 1.5,
      linkUrl: "https://instagram.com",
    },
    {
      id: "polaroid-3",
      imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80",
      caption: "Distortion pedals, heavy riffs & late night focus.",
      locationOrDate: "Royal Blood / Linkin Park / Tool",
      rotation: -1,
      linkUrl: "https://instagram.com",
    },
    {
      id: "polaroid-4",
      imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80",
      caption: "Cohort debates, case breakdowns & building ventures.",
      locationOrDate: "Masters' Union // Gurugram",
      rotation: 2,
      linkUrl: "https://instagram.com",
    },
  ],
  pinnedStrava: {
    title: "Morning 5K Tempo Reset",
    sportType: "Run",
    distance: "5.24 km",
    pace: "5:12 /km",
    duration: "27m 18s",
    date: "Recent Outdoor Session",
    stravaUrl: "https://strava.com",
  },
  lastUpdated: "2026-09-10",
};

let isSettingsDbDown = false;

export async function getWorkspaceSettings(): Promise<WorkspaceSettings> {
  if (!isSettingsDbDown) {
    try {
      const record = await prisma.setting.findUnique({
        where: { key: "workspace_settings" },
      });
      if (record?.value) {
        return { ...memorySettings, ...JSON.parse(record.value) };
      }
    } catch {
      // Retain memory fallback if DB is not reachable, and stop retrying it on every request
      isSettingsDbDown = true;
    }
  }
  return memorySettings;
}

export async function updateWorkspaceSettings(updates: Partial<WorkspaceSettings>): Promise<WorkspaceSettings> {
  memorySettings = {
    ...memorySettings,
    ...updates,
    lastUpdated: new Date().toISOString().split("T")[0],
  };

  try {
    await prisma.setting.upsert({
      where: { key: "workspace_settings" },
      update: { value: JSON.stringify(memorySettings) },
      create: { key: "workspace_settings", value: JSON.stringify(memorySettings) },
    });
  } catch {
    // Retain in memory
  }

  return memorySettings;
}

