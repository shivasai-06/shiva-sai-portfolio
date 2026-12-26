/**
 * Structured professional profile data: Education, Hackathons & Innovation,
 * and Achievements & Milestones.
 *
 * Integrity rule:
 * - Only verified facts provided by Shiva Sai appear as live values.
 * - Missing details use explicit null values / TODO strings.
 * - Incomplete entries carry `published: false` so fabricated credentials,
 *   awards, rankings, or accomplishments are never rendered publicly.
 */

import { SITE_CONFIG } from '../lib/site.ts'

export const PROFESSIONAL_PROFILE = {
  name: SITE_CONFIG.name,
  role: SITE_CONFIG.role,
  summary:
    'B.Tech student and developer focused on full-stack web engineering, AI-powered applications, and cybersecurity fundamentals. I combine practical development with thoughtful technology integrations to turn ideas into reliable, interactive products.',
  availability: SITE_CONFIG.availability,
  languages: ['English', 'Hindi', 'Telugu'] as const,
  focusAreas: [
    'Full-Stack Development',
    'Artificial Intelligence',
    'Cybersecurity',
  ] as const,
} as const

/* -------------------------------------------------------------------------- */
/*                                 Education                                  */
/* -------------------------------------------------------------------------- */

export interface EducationEntry {
  readonly id: string
  readonly degree: string
  readonly status: string
  /** Set to null until provided by user — never fabricated. */
  readonly institution: string | null
  readonly specialization: string | null
  readonly period: string | null
  readonly location: string | null
  readonly score: string | null
  readonly coursework: readonly string[]
  readonly published: boolean
  readonly todos: readonly string[]
}

export const EDUCATION_CONTENT = {
  eyebrow: 'ACADEMIC BACKGROUND',
  heading: 'Education',
  description:
    'Formal undergraduate engineering foundation paired with continuous hands-on project building.',
} as const

export const EDUCATION_ENTRIES: readonly EducationEntry[] = [
  {
    id: 'btech',
    degree: 'Bachelor of Technology (B.Tech)',
    status: 'Currently Pursuing',
    institution: 'JNTUH College of Engineering Hyderabad',
    specialization: 'Computer Science and Engineering (Cybersecurity)',
    period: '2025 — 2029',
    location: 'Hyderabad, Telangana, India',
    score: null,
    coursework: [],
    published: true,
    todos: [],
  },
] as const

/* -------------------------------------------------------------------------- */
/*                         Hackathons & Innovation                            */
/* -------------------------------------------------------------------------- */

export interface CertificateAsset {
  readonly label: string
  /** URL-encoded path under public/certificates/ preserving original filename. */
  readonly url: string
  readonly kind: 'pdf' | 'image'
}

export interface HackathonEntry {
  readonly id: string
  readonly eventName: string
  readonly organizer: string | null
  readonly date: string | null
  readonly problemStatement: string | null
  readonly solution: string | null
  readonly role: string | null
  readonly technologies: readonly string[]
  readonly result: string | null
  /** Exact verified qualification and certificate records. */
  readonly highlights?: readonly string[]
  /** Genuine certificate PDFs or images matched directly to this record. */
  readonly certificateAssets?: readonly CertificateAsset[]
  readonly projectUrl?: string
  /** Unpublished entries remain hidden from the public UI and resume export. */
  readonly published: boolean
}

export const HACKATHONS_CONTENT = {
  eyebrow: 'HACKATHONS & COMPETITIONS',
  heading: 'Building Under Pressure',
  description:
    'I actively participate in hackathons and technical competitions to explore new ideas, build practical prototypes, and keep sharpening my problem-solving skills.',
  pendingNote:
    'Verified hackathon entries (event details, problem statements, roles, and outcomes) will be published here as they are added.',
} as const

/**
 * Owner-confirmed hackathon and competition participation records.
 * No event dates, organizers, prizes, or unverified details are invented.
 */
export const HACKATHON_ENTRIES: readonly HackathonEntry[] = [
  {
    id: 'adobe-university-hackathon-2026',
    eventName: 'Adobe University Hackathon 2026',
    organizer: null,
    date: null,
    problemStatement: null,
    solution: null,
    role: null,
    technologies: [],
    result: 'Qualified Through First Two Rounds',
    highlights: [
      'Qualified through the first two rounds.',
      'Participation certificate received.',
    ],
    certificateAssets: [
      {
        label: 'Participation Certificate (PDF)',
        url: '/certificates/adobe%20pc.pdf',
        kind: 'pdf',
      },
    ],
    published: true,
  },
  {
    id: 'hackdevengers-1',
    eventName: 'HackDevengers 1.0',
    organizer: null,
    date: null,
    problemStatement: null,
    solution: null,
    role: null,
    technologies: [],
    result: null,
    highlights: ['Participation certificate received.'],
    published: true,
  },
  {
    id: 'google-gemini-quizoff-2026',
    eventName: 'Google Gemini QuizOff 2026',
    organizer: null,
    date: null,
    problemStatement: null,
    solution: null,
    role: null,
    technologies: [],
    result: '100K Milestone Certificate',
    highlights: [
      '100K Milestone Certificate',
      'Participation Certificate',
      'Appreciation Certificate',
    ],
    certificateAssets: [
      {
        label: '100K Milestone Certificate (PDF)',
        url: '/certificates/campuscre100k%20milestone%20pc.pdf',
        kind: 'pdf',
      },
      {
        label: 'Main Quiz Participation Certificate (Image)',
        url: '/certificates/Screenshot%202026-12-26%20184649.png',
        kind: 'image',
      },
    ],
    published: true,
  },
  {
    id: 'hackdevengers-2',
    eventName: 'HackDevengers 2.0',
    organizer: null,
    date: null,
    problemStatement: null,
    solution: null,
    role: null,
    technologies: [],
    result: 'Top 100',
    highlights: [
      'Listed in the Top 100.',
      'Participation certificate received.',
      'Appreciation certificate received.',
    ],
    certificateAssets: [
      {
        label: 'Appreciation Certificate (PDF)',
        url: '/certificates/HD%202.0%20AC%20Shiva_Sai.pdf',
        kind: 'pdf',
      },
    ],
    published: true,
  },
  {
    id: 'global-innovation-hackathon-2026',
    eventName: 'Global Innovation Hackathon 2026',
    organizer: null,
    date: null,
    problemStatement: null,
    solution: null,
    role: null,
    technologies: [],
    result: null,
    highlights: ['Participation certificate received.'],
    certificateAssets: [
      {
        label: 'Participation Certificate (PDF)',
        url: '/certificates/global%20innovation%20pc.pdf',
        kind: 'pdf',
      },
    ],
    published: true,
  },
  {
    id: 'agentic-ai-hackathon',
    eventName: 'Agentic AI Hackathon',
    organizer: null,
    date: null,
    problemStatement: null,
    solution: null,
    role: null,
    technologies: [],
    result: null,
    highlights: ['Participation certificate received.'],
    certificateAssets: [
      {
        label: 'Participation Certificate (PDF)',
        url: '/certificates/agentic%20ai%20pc.pdf',
        kind: 'pdf',
      },
    ],
    published: true,
  },
  {
    id: 'data-analytics-hackathon',
    eventName: 'Data Analytics Hackathon',
    organizer: null,
    date: null,
    problemStatement: null,
    solution: null,
    role: null,
    technologies: [],
    result: null,
    highlights: ['Participation certificate received.'],
    certificateAssets: [
      {
        label: 'Participation Certificate (PDF)',
        url: '/certificates/data%20analytics%20pc.pdf',
        kind: 'pdf',
      },
    ],
    published: true,
  },
  {
    id: 'hacknowa-global-hackathon-2026',
    eventName: 'HackNowa Global Hackathon 2026',
    organizer: null,
    date: null,
    problemStatement: null,
    solution: null,
    role: null,
    technologies: [],
    result: null,
    highlights: ['Participation certificate received.'],
    certificateAssets: [
      {
        label: 'Participation Certificate (PDF)',
        url: '/certificates/innovation%20hacks%20pc.pdf',
        kind: 'pdf',
      },
    ],
    published: true,
  },
  {
    id: 'prompt-war-syntax-squad',
    eventName: 'Prompt War & Syntax Squad',
    organizer: null,
    date: null,
    problemStatement: null,
    solution: null,
    role: null,
    technologies: [],
    result: null,
    highlights: ['Participation certificate received.'],
    certificateAssets: [
      {
        label: 'Participation Certificate (PDF)',
        url: '/certificates/prompt%20wars%20pc.pdf',
        kind: 'pdf',
      },
    ],
    published: true,
  },
] as const

export function getPublishedHackathons(): readonly HackathonEntry[] {
  return HACKATHON_ENTRIES.filter((entry) => entry.published)
}

/* -------------------------------------------------------------------------- */
/*                       Achievements & Milestones                            */
/* -------------------------------------------------------------------------- */

export type AchievementEntryType =
  | 'milestone'
  | 'recognition'
  | 'leadership'
  | 'qualification'
  | 'certification'

export type AchievementAccent = 'emerald' | 'cyan' | 'violet' | 'amber'

export interface AchievementEntry {
  readonly id: string
  readonly type: AchievementEntryType
  readonly title: string
  /** Monumental typographic figure rendered in the milestone showcase. */
  readonly calloutValue: string
  /** Short descriptive caption beneath the monumental figure. */
  readonly calloutLabel: string
  readonly accent: AchievementAccent
  /** Set true for standout milestone showcases (100K Milestone, Top 100). */
  readonly featured?: boolean
  readonly organization: string | null
  readonly dateRange: string | null
  readonly location: string | null
  readonly summary: string
  /** Exact verified certificates / records associated with this milestone. */
  readonly certificates: readonly string[]
  /** Genuine certificate PDFs or images matched directly to this milestone. */
  readonly certificateAssets?: readonly CertificateAsset[]
  readonly highlights: readonly string[]
  /** Optional cross-reference to prevent duplicating entries inside ResumeView. */
  readonly linkedHackathonId?: string
  readonly url?: string
  /** Keep false until every detail is verified by Shiva Sai. */
  readonly published: boolean
}

export const ACHIEVEMENTS_CONTENT = {
  eyebrow: 'ACHIEVEMENTS & MILESTONES',
  heading: 'Achievements & Milestones',
  description:
    'Selected verified milestones, certificates, leadership appointments, and competition recognitions earned along the way.',
  emptyHeading: 'Ready for verified achievements',
  emptyDescription:
    'No awards, rankings, certificates, or recognitions are fabricated here. Verified milestones will appear in this section as they are confirmed and published.',
  categories: [
    'Milestones',
    'Recognitions',
    'Leadership Milestones',
    'Qualifications',
    'Certifications',
  ] as const,
} as const

/**
 * Owner-confirmed Achievements & Milestones showcase.
 * Zero invented prizes, rankings, dates, metrics, or certificate images.
 */
export const ACHIEVEMENT_ENTRIES: readonly AchievementEntry[] = [
  {
    id: 'google-gemini-quizoff-2026-milestone',
    type: 'milestone',
    title: 'Google Gemini QuizOff 2026',
    calloutValue: '100K',
    calloutLabel: 'Milestone Certificate',
    accent: 'emerald',
    featured: true,
    organization: null,
    dateRange: null,
    location: null,
    summary:
      'Received the 100K Milestone Certificate along with Participation and Appreciation certificates.',
    certificates: [
      '100K Milestone Certificate',
      'Participation Certificate',
      'Appreciation Certificate',
    ],
    certificateAssets: [
      {
        label: '100K Milestone Certificate (PDF)',
        url: '/certificates/campuscre100k%20milestone%20pc.pdf',
        kind: 'pdf',
      },
      {
        label: 'Main Quiz Participation Certificate (Image)',
        url: '/certificates/Screenshot%202026-12-26%20184649.png',
        kind: 'image',
      },
    ],
    highlights: [],
    linkedHackathonId: 'google-gemini-quizoff-2026',
    published: true,
  },
  {
    id: 'hackdevengers-2-top-100',
    type: 'recognition',
    title: 'HackDevengers 2.0',
    calloutValue: 'Top 100',
    calloutLabel: 'Participants',
    accent: 'cyan',
    featured: true,
    organization: null,
    dateRange: null,
    location: null,
    summary:
      'Listed among the Top 100 participants and awarded Participation and Appreciation certificates.',
    certificates: ['Participation Certificate', 'Appreciation Certificate'],
    certificateAssets: [
      {
        label: 'Appreciation Certificate (PDF)',
        url: '/certificates/HD%202.0%20AC%20Shiva_Sai.pdf',
        kind: 'pdf',
      },
    ],
    highlights: ['Listed among the Top 100 participants.'],
    linkedHackathonId: 'hackdevengers-2',
    published: true,
  },
  {
    id: 'campuscrew-ambassador-jntuh',
    type: 'leadership',
    title: 'CampusCrew Ambassador — JNTUH',
    calloutValue: 'JNTUH',
    calloutLabel: 'Ambassador Appointment',
    accent: 'violet',
    organization: 'JNTUH',
    dateRange: null,
    location: null,
    summary: 'Appointed as a CampusCrew Ambassador at JNTUH.',
    certificates: [
      'Certificate of Ambassadorship',
      'Certificate of Excellence',
    ],
    certificateAssets: [
      {
        label: 'Ambassadorship & Excellence Certificates (PDF)',
        url: '/certificates/campuscrew%20%20ambassador.pdf',
        kind: 'pdf',
      },
    ],
    highlights: [
      'Ambassador appointment and leadership milestone (not employment experience).',
    ],
    published: true,
  },
  {
    id: 'adobe-university-hackathon-2026-qualified',
    type: 'qualification',
    title: 'Adobe University Hackathon 2026',
    calloutValue: '2 Rounds',
    calloutLabel: 'Qualified',
    accent: 'amber',
    organization: null,
    dateRange: null,
    location: null,
    summary:
      'Qualified through the first two rounds and received a Participation Certificate.',
    certificates: ['Participation Certificate'],
    certificateAssets: [
      {
        label: 'Participation Certificate (PDF)',
        url: '/certificates/adobe%20pc.pdf',
        kind: 'pdf',
      },
    ],
    highlights: ['Qualified through the first two rounds.'],
    linkedHackathonId: 'adobe-university-hackathon-2026',
    published: true,
  },
] as const

export function getPublishedAchievements(): readonly AchievementEntry[] {
  return ACHIEVEMENT_ENTRIES.filter((entry) => entry.published)
}
