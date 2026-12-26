export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)' as const

export const MOTION_MEDIA_QUERIES = {
  reduced: '(prefers-reduced-motion: reduce)',
  motionSafe: '(prefers-reduced-motion: no-preference)',
} as const

/**
 * Shared Framer Motion cubic-bezier curves matching the Hybrid Future
 * architectural motion grammar (controlled deceleration, zero bounce).
 */
export const FRAMER_EASE = {
  architectural: [0.22, 1, 0.36, 1] as const,
  swift: [0.4, 0, 0.2, 1] as const,
  exit: [0.32, 0, 0.67, 0] as const,
} as const

export const MOTION_DEFAULTS = {
  duration: {
    instant: 0.12,
    fast: 0.35,
    base: 0.75,
    slow: 1.1,
    cinematic: 1.4,
  },
  ease: {
    out: 'power3.out',
    inOut: 'power3.inOut',
    expoOut: 'expo.out',
  },
  stagger: {
    tight: 0.05,
    base: 0.08,
    relaxed: 0.12,
  },
  scrollTrigger: {
    start: 'top 85%',
    end: 'bottom 20%',
    toggleActions: 'play none none none',
  },
} as const

export const FRAMER_TRANSITION = {
  hover: { duration: 0.22, ease: FRAMER_EASE.architectural },
  panel: { duration: 0.36, ease: FRAMER_EASE.architectural },
  page: { duration: 0.45, ease: FRAMER_EASE.architectural },
  reduced: { duration: MOTION_DEFAULTS.duration.instant },
} as const

export function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

export function subscribeReducedMotion(listener: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {}
  }

  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY)
  mediaQuery.addEventListener('change', listener)

  return () => {
    mediaQuery.removeEventListener('change', listener)
  }
}
