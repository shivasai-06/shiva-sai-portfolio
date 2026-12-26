import { useSyncExternalStore } from 'react'
import { getPrefersReducedMotion, subscribeReducedMotion } from '../lib/motion.ts'

const getServerSnapshot = () => false

/**
 * Subscribes to the user's `prefers-reduced-motion` media query.
 * Hydration-safe via `useSyncExternalStore`.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getPrefersReducedMotion,
    getServerSnapshot,
  )
}
