/**
 * Client-side route definitions and zero-dependency History API navigation
 * helpers for dedicated pages (/achievements, /hackathons) and public
 * project case-study pages (/projects/:slug).
 *
 * Project Arise intentionally has NO public case-study route.
 */

import {
  getPublicCaseStudyBySlug,
  isPublicCaseStudySlug,
  type PublicCaseStudySlug,
} from '../../data/caseStudies.ts'

export const PORTFOLIO_ROUTES = {
  home: '/',
  achievements: '/achievements',
  hackathons: '/hackathons',
  resume: '/resume',
  caseStudyBase: '/projects',
} as const

export type CaseStudyPath = `/projects/${PublicCaseStudySlug}`

export type AppRoute =
  | typeof PORTFOLIO_ROUTES.home
  | typeof PORTFOLIO_ROUTES.achievements
  | typeof PORTFOLIO_ROUTES.hackathons
  | CaseStudyPath

export const ROUTE_TITLES: Readonly<Record<string, string>> = {
  '/': 'Dubbula Shiva Sai — Full-Stack Developer & AI Enthusiast',
  '/achievements': 'Achievements & Milestones — Dubbula Shiva Sai',
  '/hackathons': 'Hackathons & Competitions — Dubbula Shiva Sai',
}

export function getRouteTitle(route: AppRoute): string {
  const staticTitle = ROUTE_TITLES[route]
  if (staticTitle) {
    return staticTitle
  }
  const slug = parseCaseStudySlug(route)
  if (slug) {
    const study = getPublicCaseStudyBySlug(slug)
    if (study) {
      return `${study.name} — Case Study | Dubbula Shiva Sai`
    }
  }
  return ROUTE_TITLES['/']!
}

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') {
    return '/'
  }
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed.length > 0 ? trimmed : '/'
}

export function parseCaseStudySlug(pathname: string): string | null {
  const prefix = `${PORTFOLIO_ROUTES.caseStudyBase}/`
  if (!pathname.startsWith(prefix)) {
    return null
  }
  const rest = pathname.slice(prefix.length).replace(/\/+$/, '')
  return rest.length > 0 && !rest.includes('/') ? rest : null
}

export function buildCaseStudyPath(slug: PublicCaseStudySlug): CaseStudyPath {
  return `${PORTFOLIO_ROUTES.caseStudyBase}/${slug}`
}

export function resolveAppRoute(pathname: string): AppRoute {
  const normalized = normalizePathname(pathname)
  if (normalized === PORTFOLIO_ROUTES.achievements) {
    return PORTFOLIO_ROUTES.achievements
  }
  if (normalized === PORTFOLIO_ROUTES.hackathons) {
    return PORTFOLIO_ROUTES.hackathons
  }
  const slug = parseCaseStudySlug(normalized)
  if (slug && isPublicCaseStudySlug(slug)) {
    return buildCaseStudyPath(slug)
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
  readonly slug: PublicCaseStudySlug
  readonly path: CaseStudyPath
}
