import type { RefObject } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.ts'
import { useReducedMotion } from './useReducedMotion.ts'

export type GsapContextSafe = ReturnType<typeof useGSAP>['contextSafe']

export interface ScrollAnimationContext {
  gsap: typeof gsap
  ScrollTrigger: typeof ScrollTrigger
  context: gsap.Context
  contextSafe: GsapContextSafe | undefined
  reducedMotion: boolean
}

export type ScrollAnimationCallback = (
  ctx: ScrollAnimationContext,
) => void | (() => void)

export interface UseScrollAnimationOptions<T extends Element = HTMLElement> {
  /** Ref scoping GSAP selector queries and automatic cleanup. */
  scope?: RefObject<T | null>
  /** Extra dependencies that should re-run the animation setup. */
  dependencies?: unknown[]
  /** Revert previous animations before re-running when dependencies change. Defaults to true. */
  revertOnUpdate?: boolean
  /** Skip running the callback when `prefers-reduced-motion: reduce` is active. Defaults to true. */
  respectReducedMotion?: boolean
  /** Manually disable the scroll animation setup. Defaults to false. */
  disabled?: boolean
}

/**
 * Reusable scroll-triggered GSAP hook built on `@gsap/react`'s `useGSAP`.
 *
 * Automatically:
 * - Ensures `ScrollTrigger` is registered before setup
 * - Scopes selectors and reverts all tweens/ScrollTriggers on unmount
 * - Respects `prefers-reduced-motion` by default
 * - Reverts and re-evaluates cleanly when motion preferences change
 */
export function useScrollAnimation<T extends Element = HTMLElement>(
  callback: ScrollAnimationCallback,
  options: UseScrollAnimationOptions<T> = {},
): ReturnType<typeof useGSAP> {
  const {
    scope,
    dependencies = [],
    revertOnUpdate = true,
    respectReducedMotion = true,
    disabled = false,
  } = options

  const reducedMotion = useReducedMotion()

  return useGSAP(
    (context, contextSafe) => {
      if (disabled || (respectReducedMotion && reducedMotion)) {
        return
      }

      return callback({
        gsap,
        ScrollTrigger,
        context,
        contextSafe,
        reducedMotion,
      })
    },
    {
      scope,
      dependencies: [reducedMotion, disabled, respectReducedMotion, ...dependencies],
      revertOnUpdate,
    },
  )
}
