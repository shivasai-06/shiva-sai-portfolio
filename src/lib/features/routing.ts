/**
 * Client-side route definitions and zero-dependency History API navigation
 * helpers for dedicated pages (/achievements, /hackathons) and future
 * individual project case-study pages (/projects/:slug).
 */

import type { ProjectId } from '../site.ts'

export const PORTFOLIO_ROUTES = {
  home: '/',
  achievements: '/achievements',
  hackathons: '/hackathons',
  resume: '/resume',
  caseStudyBase: '/projects',
} as const

export type AppRoute =
  | typeof PORTFOLIO_ROUTES.home
  | typeof PORTFOLIO_ROUTES.achievements
  | typeof PORTFOLIO_ROUTES.hackathons

export const ROUTE_TITLES: Readonly<Record<AppRoute, string>> = {
  '/': 'Shiva Sai — Full-Stack Developer & AI Enthusiast',
  '/achievements': 'Achievements & Milestones — Shiva Sai',
  '/hackathons': 'Hackathons & Competitions — Shiva Sai',
}

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') {
    return '/'
  }
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed.length > 0 ? trimmed : '/'
}

export function resolveAppRoute(pathname: string): AppRoute {
  const normalized = normalizePathname(pathname)
  if (normalized === PORTFOLIO_ROUTES.achievements) {
    return PORTFOLIO_ROUTES.achievements
  }
  if (normalized === PORTFOLIO_ROUTES.hackathons) {
    return PORTFOLIO_ROUTES.hackathons
  }
  return PORTFOLIO_ROUTES.home
}

export function navigateToPath(path: string, replace = false): void {
  if (typeof window === 'undefined') {
    return
  }
  const current = `${window.location.pathname}${window.location.hash}`
  if (current === path && !replace) {
    return
  }
  if (replace) {
    window.history.replaceState(null, '', path)
  } else {
    window.history.pushState(null, '', path)
  }
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export interface CaseStudyRoute {
  readonly slug: ProjectId
  readonly path: `/projects/${ProjectId}`
}

export function buildCaseStudyPath(slug: ProjectId): `/projects/${ProjectId}` {
  return `${PORTFOLIO_ROUTES.caseStudyBase}/${slug}`
}

export function parseCaseStudySlug(pathname: string): string | null {
  const prefix = `${PORTFOLIO_ROUTES.caseStudyBase}/`
  if (!pathname.startsWith(prefix)) {
    return null
  }
  const rest = pathname.slice(prefix.length).replace(/\/+$/, '')
  return rest.length > 0 && !rest.includes('/') ? rest : null
}
