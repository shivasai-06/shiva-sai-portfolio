/**
 * Derived professional resume data structure assembled strictly from verified
 * portfolio sources. Ready for print-to-PDF styling and future PDF exporters.
 */

import { SITE_CONFIG, PROJECTS_CONTENT, type ProjectItem } from '../lib/site.ts'
import {
  EDUCATION_ENTRIES,
  PROFESSIONAL_PROFILE,
  getPublishedAchievements,
  getPublishedHackathons,
  type AchievementEntry,
  type EducationEntry,
  type HackathonEntry,
} from './profile.ts'
import { SKILLS_CONTENT, type SkillCategory } from './skills.ts'

export interface ResumeData {
  readonly header: {
    readonly name: string
    readonly role: string
    readonly email: string
    readonly phone: string
    readonly githubUrl: string
    readonly linkedinUrl: string
    readonly availability: string
    readonly languages: readonly string[]
  }
  readonly summary: string
  readonly skills: readonly SkillCategory[]
  readonly education: readonly EducationEntry[]
  readonly projects: readonly ProjectItem[]
  readonly hackathons: readonly HackathonEntry[]
  readonly achievements: readonly AchievementEntry[]
  /** Explicit checklist of information Shiva Sai should supply before exporting a PDF. */
  readonly missingFields: readonly string[]
}

export function buildResumeData(): ResumeData {
  const achievements = getPublishedAchievements()

  return {
    header: {
      name: SITE_CONFIG.name,
      role: SITE_CONFIG.role,
      email: SITE_CONFIG.email,
      phone: SITE_CONFIG.whatsapp,
      githubUrl: SITE_CONFIG.githubUrl,
      linkedinUrl: SITE_CONFIG.linkedinUrl,
      availability: 'Open to internships and freelance projects',
      languages: PROFESSIONAL_PROFILE.languages,
    },
    summary: PROFESSIONAL_PROFILE.summary,
    skills: SKILLS_CONTENT.categories,
    education: EDUCATION_ENTRIES,
    projects: PROJECTS_CONTENT.items,
    hackathons: getPublishedHackathons(),
    achievements,
    missingFields: [
      'Event dates and organizers for hackathons/competitions (optional)',
      'Additional verified skills (if any beyond current stack)',
      'Live portfolio URL once deployed on Vercel',
    ],
  }
}

export const RESUME_DATA: ResumeData = buildResumeData()
