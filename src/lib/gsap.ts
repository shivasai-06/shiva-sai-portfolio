import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { MOTION_DEFAULTS, MOTION_MEDIA_QUERIES } from './motion.ts'

let isRegistered = false

/**
 * Idempotently registers GSAP plugins and global motion defaults.
 * Safe to import in SSR/non-browser environments.
 */
export function registerGsap(): void {
  if (isRegistered || typeof window === 'undefined') {
    return
  }

  gsap.registerPlugin(ScrollTrigger, useGSAP)

  gsap.defaults({
    duration: MOTION_DEFAULTS.duration.base,
    ease: MOTION_DEFAULTS.ease.out,
  })

  ScrollTrigger.defaults({
    markers: false,
  })

  isRegistered = true
}

registerGsap()

/**
 * Safely recalculates ScrollTrigger positions after layout changes.
 */
export function refreshScrollTrigger(): void {
  if (typeof window === 'undefined') {
    return
  }
  ScrollTrigger.refresh()
}

export { gsap, ScrollTrigger, useGSAP, MOTION_DEFAULTS, MOTION_MEDIA_QUERIES }
