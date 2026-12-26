import { getPrefersReducedMotion } from './motion.ts'

/**
 * Smoothly scrolls to a section anchor by ID (respecting `prefers-reduced-motion`).
 * Returns true if the target element existed in the DOM.
 */
export function scrollToSection(sectionId: string): boolean {
  if (typeof document === 'undefined') {
    return false
  }

  const normalizedId = sectionId.startsWith('#') ? sectionId.slice(1) : sectionId
  const target = document.getElementById(normalizedId)

  if (!target) {
    return false
  }

  const behavior: ScrollBehavior = getPrefersReducedMotion() ? 'auto' : 'smooth'
  target.scrollIntoView({ behavior, block: 'start' })

  if (typeof window !== 'undefined' && window.history?.replaceState) {
    window.history.replaceState(null, '', `#${normalizedId}`)
  }

  return true
}
