import { useEffect, useRef, type MouseEvent, type RefObject } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '../components/SocialIcons.tsx'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { gsap, useGSAP } from '../lib/gsap.ts'
import { FORMATION_LABELS } from '../lib/particleShapes.ts'
import type { SceneState } from '../lib/sceneState.ts'
import { scrollToSection } from '../lib/scroll.ts'
import { HERO_CONTENT, SITE_CONFIG } from '../lib/site.ts'

export interface HeroSectionProps {
  /** Triggers the hero entrance animation once any intro overlay finishes. */
  ready?: boolean
  /** Shared mutable scene state ref for aligning the persistent 3D centerpiece. */
  sceneStateRef: RefObject<SceneState>
  /** Current particle formation (0=Core, 1=Identity, 2=Helix). */
  formationIndex: number
  /** Callback to switch particle formations cleanly. */
  onSelectFormation: (index: number) => void
  /** Callback to trigger click-to-disperse & reform burst. */
  onDisperseBurst: () => void
}

const HEADLINE_LINES = [
  { text: 'Building Digital', accent: false },
  { text: 'Experiences', accent: false },
  { text: 'That Matter', accent: true },
] as const

export function HeroSection({
  ready = true,
  sceneStateRef,
  formationIndex,
  onSelectFormation,
  onDisperseBurst,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const particleAnchorRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  // Measure the right-column anchor slot so the persistent full-viewport
  // WebGL Canvas frames SHIVA SAI cleanly across desktop, tablet, and mobile.
  useEffect(() => {
    const anchorEl = particleAnchorRef.current
    if (!anchorEl || typeof window === 'undefined') {
      return
    }

    const measure = () => {
      const state = sceneStateRef.current
      if (!state) return
      const rect = anchorEl.getBoundingClientRect()
      state.heroAnchor = {
        centerX: rect.left + rect.width / 2,
        // Keep viewport-relative Y so the fixed WebGL centerpiece tracks live
        // scrolling cleanly on mobile/tablet when the hero exceeds 100dvh.
        centerY: rect.top + rect.height / 2,
        width: rect.width,
        height: rect.height,
        measured: rect.width > 0 && rect.height > 0,
      }
    }

    measure()
    window.addEventListener('resize', measure, { passive: true })
    window.addEventListener('scroll', measure, { passive: true })

    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure)
      observer.observe(anchorEl)
    }

    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
      observer?.disconnect()
    }
  }, [sceneStateRef])

  useGSAP(
    () => {
      if (!sectionRef.current) {
        return
      }

      if (reducedMotion) {
        gsap.set('[data-hero-reveal]', { opacity: 1, y: 0, clearProps: 'transform' })
        gsap.set('[data-hero-line]', { yPercent: 0, opacity: 1 })
        return
      }

      if (!ready) {
        gsap.set('[data-hero-reveal]', { opacity: 0, y: 18 })
        gsap.set('[data-hero-line]', { yPercent: 108, opacity: 0 })
        return
      }

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
      })

      tl.fromTo(
        '[data-hero-line]',
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: 'expo.out',
        },
        0.06,
      )
        .fromTo(
          '[data-hero-copy]',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.7 },
          0.28,
        )
        .fromTo(
          '[data-hero-actions]',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.65 },
          0.4,
        )
        .fromTo(
          '[data-hero-socials]',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.55 },
          0.5,
        )
        .fromTo(
          '[data-hero-controls]',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.55 },
          0.58,
        )
        .fromTo(
          '[data-hero-scroll]',
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.55 },
          0.62,
        )

      // Subtle continuous breath on the scroll line.
      const scrollCueTween = gsap.fromTo(
        '[data-hero-scroll-line]',
        { scaleY: 0.35, opacity: 0.45, transformOrigin: 'top center' },
        {
          scaleY: 1,
          opacity: 1,
          duration: 1.25,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        },
      )

      return () => {
        tl.kill()
        scrollCueTween.kill()
      }
    },
    { scope: sectionRef, dependencies: [ready, reducedMotion], revertOnUpdate: true },
  )

  const handleAnchorClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    scrollToSection(id)
  }

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="Introduction"
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip bg-transparent pt-20 pb-6 sm:pt-28 sm:pb-10 lg:pt-20"
    >
      {/* Mobile-only soft readability scrim so green corridor waves never obscure Hero copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_92%_54%_at_50%_22%,rgba(3,5,4,0.68)_0%,rgba(3,5,4,0.28)_64%,transparent_100%)] lg:hidden"
      />
      {/* Atmospheric multi-hue cinematic backdrop (deep #030504 base preserved) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_74%_44%,rgba(57,255,20,0.07)_0%,transparent_42%),radial-gradient(circle_at_84%_28%,rgba(0,217,255,0.05)_0%,transparent_38%),radial-gradient(circle_at_66%_72%,rgba(168,85,247,0.045)_0%,transparent_40%),radial-gradient(circle_at_90%_72%,rgba(255,138,61,0.025)_0%,transparent_34%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(57,255,20,0.024)_1px,transparent_1px),linear-gradient(to_bottom,rgba(57,255,20,0.024)_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_42%,#000_22%,transparent_80%)]"
      />

      {/* Main two-column hero grid */}
      <div className="layout-container relative z-10 flex flex-1 items-center py-3 sm:py-8 lg:py-0">
        <div className="grid w-full grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left column: copy & actions (balanced 6/6 on half-screen laptop, 7/5 on 1280px+) */}
          <div className="flex flex-col items-start lg:col-span-6 xl:col-span-7">
            {/* Headline */}
            <h1 className="font-display text-[clamp(2.2rem,5.4vw,4.75rem)] leading-[1.03] font-semibold tracking-[-0.03em] text-fg">
              {HEADLINE_LINES.map((line) => (
                <span key={line.text} className="block overflow-hidden pb-1.5">
                  <span
                    data-hero-line
                    className={`block ${
                      line.accent
                        ? 'bg-gradient-to-r from-[#f3f7f4] via-[#c7ffbc] to-accent bg-clip-text text-transparent'
                        : 'text-fg'
                    }`}
                  >
                    {line.text}
                    {line.accent && <span className="text-accent">.</span>}
                  </span>
                </span>
              ))}
            </h1>

            {/* Supporting paragraph */}
            <p
              data-hero-reveal
              data-hero-copy
              className="mt-4 max-w-[34rem] text-[0.925rem] leading-[1.65] font-normal text-fg-muted sm:mt-7 sm:text-[1.0625rem] sm:leading-[1.7]"
            >
              {HERO_CONTENT.description}
            </p>

            {/* Primary & secondary CTAs */}
            <div
              data-hero-reveal
              data-hero-actions
              className="mt-5 grid w-full grid-cols-2 gap-2.5 sm:mt-9 sm:flex sm:w-auto sm:flex-row sm:items-center sm:gap-4"
            >
              <motion.a
                href={HERO_CONTENT.primaryCta.href}
                onClick={(event) => handleAnchorClick(event, 'projects')}
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="group inline-flex h-11 items-center justify-center gap-1.5 bg-accent px-3 text-[0.8rem] font-semibold tracking-[0.015em] text-[#030504] whitespace-nowrap shadow-[0_0_0_rgba(57,255,20,0)] transition-[background-color,box-shadow] duration-300 hover:bg-[#52ff30] hover:shadow-[0_0_28px_rgba(57,255,20,0.34)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:h-12 sm:gap-2.5 sm:px-6 sm:text-sm sm:tracking-[0.02em]"
              >
                <span>{HERO_CONTENT.primaryCta.label}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 sm:h-4 sm:w-4"
                />
              </motion.a>

              <motion.a
                href={HERO_CONTENT.secondaryCta.href}
                onClick={(event) => handleAnchorClick(event, 'contact')}
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="group inline-flex h-11 items-center justify-center gap-1.5 border border-white/15 bg-white/[0.02] px-3 text-[0.8rem] font-medium tracking-[0.015em] text-fg whitespace-nowrap backdrop-blur-sm transition-[border-color,color,background-color] duration-300 hover:border-accent/55 hover:bg-accent/[0.05] hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:h-12 sm:gap-2 sm:px-6 sm:text-sm sm:tracking-[0.02em]"
              >
                <span>{HERO_CONTENT.secondaryCta.label}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-4 sm:w-4"
                />
              </motion.a>
            </div>

            {/* Social links */}
            <div
              data-hero-reveal
              data-hero-socials
              className="mt-5 flex items-center gap-4 sm:mt-11 sm:gap-5"
            >
              <span aria-hidden="true" className="h-px w-8 bg-accent/35" />
              <div className="flex items-center gap-4">
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile (opens in a new tab)"
                  className="group inline-flex items-center gap-2 rounded-sm font-mono text-[0.7rem] tracking-[0.16em] text-fg-muted uppercase transition-colors hover:text-accent focus-visible:text-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <GitHubIcon className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
                  <span className="hidden sm:inline">GitHub</span>
                </a>
                <a
                  href={SITE_CONFIG.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile (opens in a new tab)"
                  className="group inline-flex items-center gap-2 rounded-sm font-mono text-[0.7rem] tracking-[0.16em] text-fg-muted uppercase transition-colors hover:text-accent focus-visible:text-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <LinkedInIcon className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
                  <span className="hidden sm:inline">LinkedIn</span>
                </a>
                <a
                  href={SITE_CONFIG.emailHref}
                  aria-label={`Email ${SITE_CONFIG.email}`}
                  className="group inline-flex items-center gap-2 rounded-sm font-mono text-[0.7rem] tracking-[0.16em] text-fg-muted uppercase transition-colors hover:text-accent focus-visible:text-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <Mail className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
                  <span className="hidden sm:inline">Email</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right column: transparent anchor slot & controls for persistent 3D Canvas */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-6 xl:col-span-5">
            <div
              ref={particleAnchorRef}
              data-hero-particle-anchor
              role="presentation"
              onClick={() => {
                if (!reducedMotion) {
                  onDisperseBurst()
                }
              }}
              className={`h-[240px] w-full max-w-[340px] sm:h-[360px] sm:max-w-[440px] lg:h-[min(490px,62vh)] lg:max-w-none xl:h-[min(550px,62vh)] ${
                reducedMotion ? '' : 'cursor-pointer'
              }`}
            />

            {/* Subtle accessible formation switcher + click hint */}
            <div
              data-hero-reveal
              data-hero-controls
              className="relative z-10 -mt-2 flex flex-col items-center gap-2"
            >
              <div
                role="group"
                aria-label="3D particle formations"
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-bg/75 px-3 py-1.5 backdrop-blur-sm"
              >
                {FORMATION_LABELS.map((label, idx) => {
                  const isActive = formationIndex === idx
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => onSelectFormation(idx)}
                      aria-pressed={isActive}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[0.625rem] tracking-[0.14em] uppercase transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        isActive ? 'text-accent' : 'text-fg-muted hover:text-fg'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'scale-110 bg-accent shadow-[0_0_8px_#39FF14]'
                            : 'bg-white/25'
                        }`}
                      />
                      <span>{label}</span>
                    </button>
                  )
                })}
              </div>
              {!reducedMotion && (
                <span
                  aria-hidden="true"
                  className="font-mono text-[0.6rem] tracking-[0.18em] text-fg-muted/75 uppercase"
                >
                  Click to disperse
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll-down indicator */}
      <div
        data-hero-reveal
        data-hero-scroll
        className="layout-container relative z-10 flex justify-center pt-4"
      >
        <a
          href="#about"
          onClick={(event) => handleAnchorClick(event, 'about')}
          aria-label="Scroll to about section"
          className="group inline-flex flex-col items-center gap-2 rounded-sm font-mono text-[0.625rem] tracking-[0.26em] text-fg-muted uppercase transition-colors hover:text-accent focus-visible:text-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span>Scroll</span>
          <span className="flex flex-col items-center" aria-hidden="true">
            <span
              data-hero-scroll-line
              className="h-6 w-px bg-gradient-to-b from-accent/80 to-accent/15"
            />
            <ArrowDown className="-mt-1 h-3 w-3 text-accent/75 transition-transform duration-300 group-hover:translate-y-0.5" />
          </span>
        </a>
      </div>
    </section>
  )
}

export default HeroSection
