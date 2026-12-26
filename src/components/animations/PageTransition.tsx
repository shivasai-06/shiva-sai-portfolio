import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import { FRAMER_EASE, FRAMER_TRANSITION } from '../../lib/motion.ts'
import type { AppRoute } from '../../lib/features/routing.ts'

export interface PageTransitionProps {
  routeKey: AppRoute
  children: ReactNode
}

function getRouteSweepColor(route: AppRoute): string {
  if (route === '/hackathons' || route === '/projects/eventpilot-ai') {
    return '#00D9FF'
  }
  if (route === '/projects/dsseduai') {
    return '#A855F7'
  }
  return '#39FF14'
}

/**
 * Refined cinematic route transition powered by Phase 1 Hybrid Future tokens.
 * Uses subtle spatial drift, architectural clip masking, restrained blur, and
 * a brief non-blocking 1px horizon sweep. Never blocks interaction or unmounts
 * the persistent Three.js Canvas.
 */
export function PageTransition({ routeKey, children }: PageTransitionProps) {
  const reducedMotion = useReducedMotion()
  const sweepColor = getRouteSweepColor(routeKey)

  return (
    <motion.div
      key={routeKey}
      initial={
        reducedMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              y: 12,
              clipPath: 'inset(1.2% 0% 0% 0%)',
              filter: 'blur(4px)',
            }
      }
      animate={
        reducedMotion
          ? { opacity: 1 }
          : {
              opacity: 1,
              y: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
              filter: 'blur(0px)',
            }
      }
      exit={
        reducedMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              y: -8,
              filter: 'blur(3px)',
            }
      }
      transition={
        reducedMotion
          ? FRAMER_TRANSITION.reduced
          : {
              duration: 0.44,
              ease: FRAMER_EASE.architectural,
            }
      }
      className="relative flex flex-1 flex-col will-change-[transform,opacity,filter]"
    >
      {/* Non-blocking 1px architectural sweep accent on route change */}
      {!reducedMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0.9 }}
          animate={{ scaleX: 1, opacity: 0 }}
          transition={{ duration: 0.65, ease: FRAMER_EASE.architectural }}
          style={{ backgroundColor: sweepColor }}
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-px origin-left"
        />
      )}

      {children}
    </motion.div>
  )
}

export default PageTransition
