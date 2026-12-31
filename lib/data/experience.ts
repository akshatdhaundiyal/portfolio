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

// One plain line each, and no figures: this is public, through /resume and /api/experience
export const initialExperiences: ExperienceItem[] = [
  {
    id: "exp-bachpana",
    company: "Bachpana",
    role: "Co-Founder",
    location: "Gurugram",
    period: "Jul 2026 — Sep 2026",
    current: false,
    description: "A retro brand we started at Masters' Union, selling soft toys, RC cars and more, online and at stalls.",
    highlights: [],
    skills: [],
    displayOrder: 1,
    featured: true,
  },
  {
    id: "exp-exl",
    company: "EXL Service",
    role: "Data Scientist, Lead Assistant Manager",
    location: "Gurugram",
    period: "Dec 2021 — Jun 2026",
    current: false,
    description: "Models and AI tools for insurance teams: which audits to do, which roofs look bad, and what is behind the claims.",
    highlights: [],
    skills: [],
    displayOrder: 2,
    featured: true,
  },
  {
    id: "exp-networth",
    company: "Networth Corp",
    role: "Data Scientist",
    location: "Bengaluru",
    period: "Sep 2019 — Nov 2020",
    current: false,
    description: "Forecasting how much stock to keep, for everyday products.",
    highlights: [],
    skills: [],
    displayOrder: 3,
    featured: true,
  },
  {
    id: "exp-drdo",
    company: "DRDO, Solid State Physics Laboratory",
    role: "Research Intern",
    location: "Delhi",
    period: "May 2017 — Jun 2017",
    current: false,
    description: "Gas sensors made from carbon nanotubes, and the software to read them.",
    highlights: [],
    skills: [],
    displayOrder: 4,
    featured: true,
  },
];
