/**
 * Reusable project case-study data foundation for all four portfolio projects.
 *
 * Integrity rule:
 * - Public project details come strictly from their verified READMEs and `PROJECTS_CONTENT`.
 * - Missing assets, metrics, or problem write-ups carry explicit TODOs.
 * - Project Arise stays strictly PRIVATE and IN DEVELOPMENT with zero exposed
 *   repository URLs, architecture layers, or unverified implementation claims.
 */

import { PROJECTS_CONTENT, type ProjectId } from '../lib/site.ts'

export interface CaseStudyMedia {
  readonly id: string
  readonly src: string
  readonly alt: string
  readonly caption?: string
  readonly kind: 'screenshot' | 'diagram' | 'demo'
}

export interface ProjectCaseStudy {
  readonly projectId: ProjectId
  readonly slug: ProjectId
  readonly index: string
  readonly name: string
  readonly status: 'LIVE' | 'IN DEVELOPMENT'
  readonly isPrivate: boolean
  readonly tagline: string
  readonly overview: string
  readonly problem: string | null
  readonly solution: string | null
  readonly keyFeatures: readonly string[]
  readonly architecture: readonly string[]
  readonly technologies: readonly string[]
  readonly integrations: readonly string[]
  readonly media: readonly CaseStudyMedia[]
  readonly liveDemoUrl?: string
  readonly repoUrl?: string
  readonly todos: readonly string[]
}

const byId = (id: ProjectId) => {
  const item = PROJECTS_CONTENT.items.find((entry) => entry.id === id)
  if (!item) {
    throw new Error(`Missing project definition for "${id}" in PROJECTS_CONTENT.`)
  }
  return item
}

const cybershadow = byId('cybershadow')
const eventpilot = byId('eventpilot-ai')
const dsseduai = byId('dsseduai')
const projectArise = byId('project-arise')

export const PROJECT_CASE_STUDIES: readonly ProjectCaseStudy[] = [
  {
    projectId: cybershadow.id,
    slug: 'cybershadow',
    index: cybershadow.index,
    name: cybershadow.name,
    status: 'LIVE',
    isPrivate: false,
    tagline: cybershadow.tagline,
    overview: cybershadow.description,
    problem:
      'Hands-on cybersecurity learning often requires safe, repeatable environments where learners can examine attack paths and defense changes without risking real systems or data.',
    solution:
      'CyberShadow models fictional digital identities inside a deterministic simulation engine paired with AI-assisted security reasoning, allowing before-and-after what-if defense exploration.',
    keyFeatures: [
      'Digital Twin modeling with fictional identities',
      'Scenario Simulation',
      'Attack Path Visualization',
      'Security Findings & What-If Analysis',
      'AI Security Assistant',
      'Before-and-After Results',
      'Reports, Dashboard, Learning & History',
    ],
    architecture: [
      'Digital Twin Layer',
      'Scenario Layer',
      'Deterministic Simulation Engine',
      'Results & Analysis Layer',
      'AI Reasoning Layer (Gemini API)',
      'Dashboard & Reports UI',
    ],
    technologies: [...cybershadow.techStack],
    integrations: ['Google Gemini API', 'Supabase', 'Vercel (Frontend)', 'Render (Backend)'],
    media: [],
    liveDemoUrl: cybershadow.liveDemoUrl,
    repoUrl: cybershadow.repoUrl,
    todos: [
      'Add verified desktop & mobile screenshots to media[]',
      'Confirm quantitative simulation/test metrics (only if measured)',
      'Document role, team size (if team project), and timeline',
    ],
  },
  {
    projectId: eventpilot.id,
    slug: 'eventpilot-ai',
    index: eventpilot.index,
    name: eventpilot.name,
    status: 'LIVE',
    isPrivate: false,
    tagline: eventpilot.tagline,
    overview: eventpilot.description,
    problem:
      'Event planning involves coordinating budgets, schedules, checklists, and risk reviews simultaneously, which often fragments across spreadsheets and notes.',
    solution:
      'EventPilot AI coordinates three specialized collaborating agents with an automated revision loop (up to two revision attempts) in either a local deterministic Demo Mode or Live Gemini Mode.',
    keyFeatures: [
      'Three collaborating agents: MASTERmind, WORKHORSE, and DEVIL\'S ADVOCATE',
      'Revision loop (up to 2 revision attempts)',
      'Local Demo Mode with deterministic JS engine (6 event types: College Fest, Workshop, Birthday, Conference, Wedding, Other)',
      'Live Gemini Mode via Vercel serverless endpoint (/api/plan)',
      'Generates budgets, schedules, checklists, and risk audits',
    ],
    architecture: [
      'React + Vite + Tailwind CSS Client UI',
      'Deterministic Local Demo Mode Engine',
      'Vercel Serverless API (/api/plan)',
      'Multi-Agent Orchestration & Revision Loop',
    ],
    technologies: [...eventpilot.techStack],
    integrations: ['Google GenAI SDK (@google/genai)', 'Vercel Serverless Functions'],
    media: [],
    liveDemoUrl: eventpilot.liveDemoUrl,
    repoUrl: eventpilot.repoUrl,
    todos: [
      'Add verified desktop & mobile screenshots to media[]',
      'Confirm live Gemini model identifier before quoting publicly',
      'Document role, hackathon origin (if applicable), and timeline',
    ],
  },
  {
    projectId: dsseduai.id,
    slug: 'dsseduai',
    index: dsseduai.index,
    name: dsseduai.name,
    status: 'LIVE',
    isPrivate: false,
    tagline: dsseduai.tagline,
    overview: dsseduai.description,
    problem:
      'Students often struggle to identify exact skill gaps and turn them into a structured, adaptable learning path tailored to their current level.',
    solution:
      'DSSEduAI combines skill-gap assessment with personalized roadmap generation and a context-aware EduAI Mentor powered by the Gemini API.',
    keyFeatures: [
      'Skill Gap Analysis',
      'Personalized Learning Roadmap & Progress Tracking',
      'EduAI Mentor (context-aware Gemini chat)',
    ],
    architecture: [
      'React 18 + TypeScript + Vite Frontend',
      'FastAPI + Pydantic Backend API',
      'Google GenAI SDK (Gemini) Integration',
    ],
    technologies: [...dsseduai.techStack],
    integrations: ['Google GenAI SDK (Gemini)', 'FastAPI + Pydantic', 'Vercel'],
    media: [],
    liveDemoUrl: dsseduai.liveDemoUrl,
    repoUrl: dsseduai.repoUrl,
    todos: [
      'Add verified desktop & mobile screenshots to media[]',
      'Confirm backend hosting platform and data persistence layer (if any)',
      'Document role, team members (if team project), and timeline',
    ],
  },
  {
    projectId: projectArise.id,
    slug: 'project-arise',
    index: projectArise.index,
    name: projectArise.name,
    status: 'IN DEVELOPMENT',
    isPrivate: true,
    tagline: projectArise.tagline,
    overview: projectArise.description,
    problem: null,
    solution: null,
    keyFeatures: [],
    architecture: [],
    technologies: [],
    integrations: [],
    media: [],
    todos: [
      'Remains PRIVATE and IN DEVELOPMENT — do not expose private repository URL, source code, or internal architecture.',
      'Share public-safe milestones only when ready for release.',
    ],
  },
] as const

export function getCaseStudyBySlug(slug: string): ProjectCaseStudy | undefined {
  return PROJECT_CASE_STUDIES.find((study) => study.slug === slug)
}
