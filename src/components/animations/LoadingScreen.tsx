import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../../lib/gsap.ts'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import { LetterFragmentStage } from './LetterFragmentStage.tsx'

export interface LoadingScreenProps {
  /** Session storage key used to play the intro once per browser session. */
  storageKey?: string
  /** Primary displayed name. */
  name?: string
  /** Supporting subtitle label. */
  label?: string
  /** Force the intro to display even if already seen in this session. */
  forceShow?: boolean
  /** Callback invoked after the intro exits or is skipped. */
  onComplete?: () => void
}

interface ParticleSpec {
  id: string
  left: string
  top: string
  size: number
  opacity: number
  driftY: number
  driftX: number
  delay: number
}

const DEFAULT_STORAGE_KEY = 'shiva-sai-portfolio:intro-seen'

const PARTICLES: readonly ParticleSpec[] = [
  { id: 'p1', left: '16%', top: '34%', size: 2, opacity: 0.45, driftY: -18, driftX: 4, delay: 0.05 },
  { id: 'p2', left: '24%', top: '68%', size: 1.5, opacity: 0.35, driftY: -14, driftX: -3, delay: 0.18 },
  { id: 'p3', left: '34%', top: '20%', size: 2, opacity: 0.3, driftY: -16, driftX: 5, delay: 0.12 },
  { id: 'p4', left: '42%', top: '82%', size: 1.5, opacity: 0.4, driftY: -12, driftX: -2, delay: 0.25 },
  { id: 'p5', left: '66%', top: '18%', size: 2, opacity: 0.38, driftY: -17, driftX: -4, delay: 0.08 },
  { id: 'p6', left: '78%', top: '36%', size: 2.5, opacity: 0.42, driftY: -20, driftX: 3, delay: 0.22 },
  { id: 'p7', left: '84%', top: '66%', size: 1.5, opacity: 0.32, driftY: -14, driftX: -5, delay: 0.15 },
  { id: 'p8', left: '61%', top: '80%', size: 2, opacity: 0.36, driftY: -15, driftX: 3, delay: 0.28 },
]

function hasSeenIntro(storageKey: string): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  try {
    return window.sessionStorage.getItem(storageKey) === '1'
  } catch {
    return false
  }
}

function markIntroSeen(storageKey: string): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.sessionStorage.setItem(storageKey, '1')
  } catch {
    // Ignore storage access errors (e.g. restricted private browsing).
  }
}

export function LoadingScreen({
  storageKey = DEFAULT_STORAGE_KEY,
  name = 'SHIVA SAI',
  label = 'PORTFOLIO • 2026',
  forceShow = false,
  onComplete,
}: LoadingScreenProps) {
  const [isVisible, setIsVisible] = useState<boolean>(
    () => forceShow || !hasSeenIntro(storageKey),
  )

  const containerRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const isExitingRef = useRef(false)
  const hasFinishedRef = useRef(false)

  const reducedMotion = useReducedMotion()

  const finish = useCallback(() => {
    if (hasFinishedRef.current) {
      return
    }
    hasFinishedRef.current = true
    markIntroSeen(storageKey)
    setIsVisible(false)
    onComplete?.()
  }, [onComplete, storageKey])

  // Prevent background scrolling while the overlay is mounted.
  useEffect(() => {
    if (!isVisible || typeof document === 'undefined') {
      return
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isVisible])

  const { contextSafe } = useGSAP(
    () => {
      if (!isVisible || !containerRef.current) {
        return
      }

      isExitingRef.current = false
      hasFinishedRef.current = false

      if (reducedMotion) {
        gsap.set('[data-intro-static]', { opacity: 1, clearProps: 'transform' })
        gsap.set('[data-intro-progress]', { scaleX: 1 })

        const tl = gsap.timeline({
          onComplete: finish,
        })
        tl.to(containerRef.current, {
          opacity: 0,
          duration: 0.2,
          delay: 0.08,
          ease: 'power1.out',
        })
        timelineRef.current = tl

        return () => {
          tl.kill()
          timelineRef.current = null
        }
      }

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: finish,
      })

      tl.fromTo(
        '[data-intro-glow]',
        { opacity: 0, scale: 0.72 },
        { opacity: 1, scale: 1, duration: 0.85, ease: 'power2.out' },
        0,
      )
        .fromTo(
          '[data-intro-reticle]',
          { opacity: 0, scale: 0.9, rotation: -8, svgOrigin: '110 110' },
          { opacity: 1, scale: 1, rotation: 0, svgOrigin: '110 110', duration: 0.9, ease: 'power2.out' },
          0.04,
        )
        .fromTo(
          '[data-intro-prism]',
          { opacity: 0, scale: 0.84, y: 12, rotation: -10, transformOrigin: '50% 50%' },
          { opacity: 1, scale: 1, y: 0, rotation: 0, transformOrigin: '50% 50%', duration: 0.72, ease: 'expo.out' },
          0.06,
        )
        .fromTo(
          '[data-intro-shard="top"]',
          { opacity: 0, x: -12, y: -14, rotation: -18, svgOrigin: '52 57' },
          { opacity: 1, x: 0, y: 0, rotation: 0, svgOrigin: '52 57', duration: 0.7, ease: 'power3.out' },
          0.18,
        )
        .fromTo(
          '[data-intro-shard="bottom"]',
          { opacity: 0, x: 12, y: 14, rotation: 16, svgOrigin: '148 138' },
          { opacity: 1, x: 0, y: 0, rotation: 0, svgOrigin: '148 138', duration: 0.7, ease: 'power3.out' },
          0.22,
        )
        .fromTo(
          '[data-intro-title]',
          { opacity: 0, y: 14, letterSpacing: '0.46em' },
          { opacity: 1, y: 0, letterSpacing: '0.36em', duration: 0.72, ease: 'power3.out' },
          0.22,
        )
        .fromTo(
          '[data-intro-label]',
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
          0.38,
        )
        .fromTo(
          '[data-intro-track]',
          { opacity: 0, scaleX: 0.65 },
          { opacity: 1, scaleX: 1, duration: 0.45, ease: 'power2.out' },
          0.28,
        )
        .fromTo(
          '[data-intro-progress]',
          { scaleX: 0 },
          { scaleX: 1, duration: 1.48, ease: 'power2.inOut' },
          0.24,
        )
        .fromTo(
          '[data-intro-skip]',
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
          0.3,
        )
        .to(
          '[data-intro-prism]',
          { rotation: 4, y: -4, duration: 1.05, ease: 'sine.inOut' },
          0.74,
        )
        .to(
          '[data-intro-shard="top"]',
          { y: -6, x: 3, rotation: 6, duration: 0.95, ease: 'sine.inOut' },
          0.84,
        )
        .to(
          '[data-intro-shard="bottom"]',
          { y: 6, x: -3, rotation: -6, duration: 0.95, ease: 'sine.inOut' },
          0.84,
        )
        .fromTo(
          '[data-intro-sheen]',
          { attr: { x: 2 }, opacity: 0 },
          { attr: { x: 160 }, opacity: 0.9, duration: 0.78, ease: 'power2.inOut' },
          0.72,
        )
        // Hold briefly, then transition Stage 1 cleanly into Stage 2 (letter-fragment reveal).
        .to(
          '[data-intro-stage]',
          { opacity: 0, scale: 1.035, y: -10, duration: 0.38, ease: 'power2.in' },
          1.74,
        )
        // ---- STAGE 2: Cinematic SHIVA SAI geometric letter-fragment assembly ----
        .fromTo(
          '[data-reveal-stage]',
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' },
          1.96,
        )
        .fromTo(
          '[data-reveal-glow]',
          { opacity: 0, scale: 0.72 },
          { opacity: 1, scale: 1, duration: 0.95, ease: 'power2.out' },
          1.98,
        )
        .fromTo(
          '[data-reveal-rule-top], [data-reveal-rule-bottom]',
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.75, ease: 'expo.out' },
          2.02,
        )

      // Animate every geometric letter fragment from dispersed rotated state into lockup
      const fragElements = gsap.utils.toArray<SVGGElement>('[data-reveal-frag]')
      fragElements.forEach((el) => {
        const fromX = Number(el.dataset.fromX || 0)
        const fromY = Number(el.dataset.fromY || 0)
        const fromRot = Number(el.dataset.fromRot || 0)
        const fromScale = Number(el.dataset.fromScale || 1)
        const delay = Number(el.dataset.delay || 0)
        const origin = `${el.dataset.originX || 460} ${el.dataset.originY || 95}`

        tl.fromTo(
          el,
          {
            opacity: 0,
            x: fromX,
            y: fromY,
            rotation: fromRot,
            scale: fromScale,
            svgOrigin: origin,
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            svgOrigin: origin,
            duration: 0.88,
            ease: 'expo.out',
          },
          2.02 + delay,
        )
      })

      tl.fromTo(
        '[data-reveal-solid]',
        { opacity: 0 },
        { opacity: 1, duration: 0.24, ease: 'power1.out' },
        3.02,
      )
        .to(
          '[data-reveal-frag]',
          { opacity: 0, duration: 0.2, ease: 'power1.out' },
          3.12,
        )
        .fromTo(
          '[data-reveal-sheen]',
          { attr: { x: -260 }, opacity: 0 },
          { attr: { x: 1020 }, opacity: 0.92, duration: 0.72, ease: 'power2.inOut' },
          3.06,
        )
        .fromTo(
          '[data-reveal-subtitle]',
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.48, ease: 'power2.out' },
          3.1,
        )
        // Smooth final fade straight into the existing Hybrid Future homepage (~4.35s total)
        .to(
          '[data-reveal-stage]',
          { opacity: 0, scale: 1.02, duration: 0.44, ease: 'power2.in' },
          3.84,
        )
        .to(
          '[data-intro-skip]',
          { opacity: 0, duration: 0.22, ease: 'power1.in' },
          3.86,
        )
        .to(
          containerRef.current,
          { opacity: 0, duration: 0.46, ease: 'power2.inOut' },
          3.9,
        )

      // Subtle drifting emerald micro-particles.
      const particleTweens = PARTICLES.map((particle) =>
        gsap.fromTo(
          `[data-intro-particle="${particle.id}"]`,
          { opacity: 0, y: 0, x: 0, scale: 0.7 },
          {
            opacity: particle.opacity,
            y: particle.driftY,
            x: particle.driftX,
            scale: 1,
            duration: 1.35,
            delay: particle.delay,
            ease: 'sine.inOut',
          },
        ),
      )

      timelineRef.current = tl

      return () => {
        tl.kill()
        for (const tween of particleTweens) {
          tween.kill()
        }
        timelineRef.current = null
      }
    },
    { scope: containerRef, dependencies: [isVisible, reducedMotion], revertOnUpdate: true },
  )

  const handleSkip = useCallback(() => {
    contextSafe(() => {
      if (isExitingRef.current || hasFinishedRef.current) {
        return
      }
      isExitingRef.current = true
      timelineRef.current?.kill()

      if (!containerRef.current) {
        finish()
        return
      }

      gsap.to(containerRef.current, {
        opacity: 0,
        duration: reducedMotion ? 0.12 : 0.28,
        ease: 'power2.out',
        onComplete: finish,
      })
    })()
  }, [contextSafe, finish, reducedMotion])

  // Allow dismissing via Escape key.
  useEffect(() => {
    if (!isVisible) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        handleSkip()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [handleSkip, isVisible])

  if (!isVisible) {
    return null
  }

  const labelParts = label.split('•')

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio loading intro"
      className="fixed inset-0 z-50 flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#030504] text-fg select-none"
    >
      {/* Subtle radial vignette backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(57,255,20,0.065)_0%,rgba(5,7,6,0)_52%)]"
      />

      {/* Centered content stage */}
      <div
        data-intro-stage
        className="relative flex flex-col items-center px-6 text-center"
      >
        {/* Central glass-like emerald shard visual */}
        <div
          aria-hidden="true"
          className="relative mb-9 flex h-44 w-44 items-center justify-center sm:mb-10 sm:h-56 sm:w-56"
        >
          {/* Ambient glow behind the crystal */}
          <div
            data-intro-glow
            data-intro-static
            className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(57,255,20,0.22)_0%,rgba(57,255,20,0.06)_48%,transparent_76%)] blur-2xl"
          />

          {/* Restrained drifting micro-particles */}
          {!reducedMotion &&
            PARTICLES.map((particle) => (
              <span
                key={particle.id}
                data-intro-particle={particle.id}
                className="pointer-events-none absolute rounded-full bg-accent shadow-[0_0_8px_rgba(57,255,20,0.65)]"
                style={{
                  left: particle.left,
                  top: particle.top,
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                  opacity: 0,
                }}
              />
            ))}

          {/* Precision hairline reticle */}
          <svg
            data-intro-reticle
            data-intro-static
            viewBox="0 0 220 220"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            <circle
              cx="110"
              cy="110"
              r="88"
              stroke="rgba(57,255,20,0.12)"
              strokeWidth="0.75"
              strokeDasharray="2 7"
            />
            <circle
              cx="110"
              cy="110"
              r="66"
              stroke="rgba(57,255,20,0.08)"
              strokeWidth="0.75"
            />
            <line x1="110" y1="8" x2="110" y2="20" stroke="rgba(57,255,20,0.3)" strokeWidth="0.75" />
            <line x1="110" y1="200" x2="110" y2="212" stroke="rgba(57,255,20,0.3)" strokeWidth="0.75" />
            <line x1="8" y1="110" x2="20" y2="110" stroke="rgba(57,255,20,0.3)" strokeWidth="0.75" />
            <line x1="200" y1="110" x2="212" y2="110" stroke="rgba(57,255,20,0.3)" strokeWidth="0.75" />
          </svg>

          {/* Abstract faceted glass emerald shard composition */}
          <svg
            data-intro-prism
            data-intro-static
            viewBox="0 0 200 200"
            className="relative h-full w-full overflow-visible drop-shadow-[0_0_28px_rgba(57,255,20,0.16)]"
            fill="none"
          >
            <defs>
              <linearGradient id="emerald-facet-left" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#39FF14" stopOpacity="0.34" />
                <stop offset="50%" stopColor="#124A16" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#050E07" stopOpacity="0.88" />
              </linearGradient>
              <linearGradient id="emerald-facet-right" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#C8FFBE" stopOpacity="0.24" />
                <stop offset="45%" stopColor="#26B810" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#071509" stopOpacity="0.86" />
              </linearGradient>
              <linearGradient id="emerald-facet-core" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#E6FFE0" stopOpacity="0.36" />
                <stop offset="32%" stopColor="#39FF14" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#081C0B" stopOpacity="0.65" />
              </linearGradient>
              <linearGradient id="emerald-facet-base" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1B6D12" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#030804" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id="emerald-sheen" x1="0%" y1="0%" x2="100%" y2="30%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="48%" stopColor="#D7FFD0" stopOpacity="0.55" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#39FF14" stopOpacity="0" />
              </linearGradient>
              <clipPath id="emerald-crystal-clip">
                <polygon points="100,26 142,84 100,174 58,84" />
              </clipPath>
              <filter id="emerald-edge-glow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="1.8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Satellite upper-left glass shard */}
            <g data-intro-shard="top" data-intro-static>
              <polygon
                points="52,44 64,62 49,70 42,56"
                fill="url(#emerald-facet-left)"
                stroke="rgba(57,255,20,0.48)"
                strokeWidth="0.75"
              />
              <line
                x1="52"
                y1="44"
                x2="49"
                y2="70"
                stroke="rgba(220,255,214,0.42)"
                strokeWidth="0.6"
              />
            </g>

            {/* Satellite lower-right glass shard */}
            <g data-intro-shard="bottom" data-intro-static>
              <polygon
                points="148,124 159,138 145,152 138,136"
                fill="url(#emerald-facet-right)"
                stroke="rgba(57,255,20,0.42)"
                strokeWidth="0.75"
              />
              <line
                x1="148"
                y1="124"
                x2="145"
                y2="152"
                stroke="rgba(220,255,214,0.34)"
                strokeWidth="0.6"
              />
            </g>

            {/* Primary glass-like emerald prism */}
            <polygon
              points="100,26 142,84 100,174 58,84"
              fill="url(#emerald-facet-base)"
              stroke="rgba(57,255,20,0.4)"
              strokeWidth="0.9"
            />
            {/* Upper-left translucent facet */}
            <polygon
              points="100,26 58,84 100,104"
              fill="url(#emerald-facet-left)"
            />
            {/* Upper-right translucent facet */}
            <polygon
              points="100,26 142,84 100,104"
              fill="url(#emerald-facet-right)"
            />
            {/* Lower-left deep facet */}
            <polygon
              points="58,84 100,104 100,174"
              fill="rgba(8,28,11,0.72)"
            />
            {/* Lower-right reflective facet */}
            <polygon
              points="142,84 100,104 100,174"
              fill="url(#emerald-facet-core)"
              fillOpacity="0.45"
            />
            {/* Inner specular crown */}
            <polygon
              points="100,40 124,84 100,118 76,84"
              fill="url(#emerald-facet-core)"
              stroke="rgba(218,255,210,0.22)"
              strokeWidth="0.6"
            />

            {/* Single animated reflection sweep clipped to the prism */}
            {!reducedMotion && (
              <g clipPath="url(#emerald-crystal-clip)">
                <g transform="rotate(22 100 100)">
                  <rect
                    data-intro-sheen
                    x="2"
                    y="-10"
                    width="44"
                    height="220"
                    fill="url(#emerald-sheen)"
                    opacity="0"
                  />
                </g>
              </g>
            )}

            {/* Luminous central ridges */}
            <g filter="url(#emerald-edge-glow)">
              <polyline
                points="58,84 100,26 142,84"
                stroke="#39FF14"
                strokeOpacity="0.82"
                strokeWidth="0.95"
              />
              <line
                x1="100"
                y1="26"
                x2="100"
                y2="174"
                stroke="#C9FFC0"
                strokeOpacity="0.58"
                strokeWidth="0.7"
              />
              <polyline
                points="58,84 100,104 142,84"
                stroke="#39FF14"
                strokeOpacity="0.52"
                strokeWidth="0.7"
              />
            </g>

            {/* Bright top vertex reflection */}
            <circle cx="100" cy="26" r="1.8" fill="#E8FFE4" />
            <circle cx="100" cy="104" r="1.4" fill="#39FF14" opacity="0.85" />
          </svg>
        </div>

        {/* Typography */}
        <p
          data-intro-title
          data-intro-static
          className="text-[clamp(1.25rem,3.4vw,2.15rem)] font-light tracking-[0.36em] text-fg uppercase mr-[-0.36em]"
        >
          {name}
        </p>

        <p
          data-intro-label
          data-intro-static
          className="mt-3 font-mono text-[0.6875rem] tracking-[0.34em] text-fg-muted uppercase mr-[-0.34em]"
        >
          {labelParts.length > 1 ? (
            <>
              {labelParts[0]}
              <span className="text-accent">•</span>
              {labelParts.slice(1).join('•')}
            </>
          ) : (
            label
          )}
        </p>

        {/* Refined thin electric-green hairline loading indicator */}
        <div
          data-intro-track
          data-intro-static
          aria-hidden="true"
          className="relative mt-8 flex h-px w-44 items-center bg-accent/15 sm:w-56"
        >
          <span className="absolute -left-1.5 h-1.5 w-px bg-accent/35" />
          <span
            data-intro-progress
            data-intro-static
            className="h-full w-full origin-left bg-accent shadow-[0_0_12px_rgba(57,255,20,0.85)]"
            style={{ transform: 'scaleX(0)' }}
          />
          <span className="absolute -right-1.5 h-1.5 w-px bg-accent/35" />
        </div>
      </div>

      {/* Phase 1 Stage 2 — Cinematic SHIVA SAI letter-fragment assembly */}
      <LetterFragmentStage reducedMotion={reducedMotion} />

      {/* Visible Skip intro control */}
      <button
        type="button"
        data-intro-skip
        data-intro-static
        onClick={handleSkip}
        className="group absolute bottom-6 inline-flex cursor-pointer items-center gap-2 border border-transparent px-3 py-1.5 font-mono text-[0.6875rem] tracking-[0.22em] text-fg-muted uppercase transition-colors hover:text-accent focus-visible:border-accent/60 focus-visible:text-accent focus-visible:outline-none sm:right-8 sm:bottom-8"
      >
        <span>Skip intro</span>
        <span
          aria-hidden="true"
          className="h-px w-3 bg-current transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </button>
    </div>
  )
}

export default LoadingScreen
