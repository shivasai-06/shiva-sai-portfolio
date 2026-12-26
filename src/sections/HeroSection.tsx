import { lazy, Suspense, useRef, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '../components/SocialIcons.tsx'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { gsap, useGSAP } from '../lib/gsap.ts'
import { scrollToSection } from '../lib/scroll.ts'
import { HERO_CONTENT, SITE_CONFIG } from '../lib/site.ts'

const EmeraldSphere = lazy(() => import('../components/3d/EmeraldSphere.tsx'))

export interface HeroSectionProps {
  /** Triggers the hero entrance animation once any intro overlay finishes. */
  ready?: boolean
}

const HEADLINE_LINES = [
  { text: 'Building Digital', accent: false },
  { text: 'Experiences', accent: false },
  { text: 'That Matter', accent: true },
] as const

export function HeroSection({ ready = true }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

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
        gsap.set('[data-hero-orb]', { opacity: 0, scale: 0.94 })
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
          '[data-hero-orb]',
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 1.05, ease: 'power2.out' },
          0.08,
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
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip bg-bg pt-24 pb-8 sm:pt-28 sm:pb-10 lg:pt-20"
    >
      {/* Atmospheric subtle backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_76%_46%,rgba(57,255,20,0.08)_0%,rgba(57,255,20,0.015)_32%,transparent_64%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(57,255,20,0.024)_1px,transparent_1px),linear-gradient(to_bottom,rgba(57,255,20,0.024)_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_42%,#000_22%,transparent_80%)]"
      />

      {/* Main two-column hero grid */}
      <div className="layout-container relative z-10 flex flex-1 items-center py-6 sm:py-10 lg:py-0">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left column: copy & actions */}
          <div className="flex flex-col items-start lg:col-span-7">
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
              className="mt-6 max-w-[34rem] text-[0.975rem] leading-[1.7] font-normal text-fg-muted sm:mt-7 sm:text-[1.0625rem]"
            >
              {HERO_CONTENT.description}
            </p>

            {/* Primary & secondary CTAs */}
            <div
              data-hero-reveal
              data-hero-actions
              className="mt-8 flex w-full flex-col gap-3.5 sm:mt-9 sm:w-auto sm:flex-row sm:items-center sm:gap-4"
            >
              <motion.a
                href={HERO_CONTENT.primaryCta.href}
                onClick={(event) => handleAnchorClick(event, 'projects')}
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="group inline-flex h-12 items-center justify-center gap-2.5 bg-accent px-6 text-sm font-semibold tracking-[0.02em] text-[#030504] shadow-[0_0_0_rgba(57,255,20,0)] transition-[background-color,box-shadow] duration-300 hover:bg-[#52ff30] hover:shadow-[0_0_28px_rgba(57,255,20,0.34)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>{HERO_CONTENT.primaryCta.label}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </motion.a>

              <motion.a
                href={HERO_CONTENT.secondaryCta.href}
                onClick={(event) => handleAnchorClick(event, 'contact')}
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="group inline-flex h-12 items-center justify-center gap-2 border border-white/15 bg-white/[0.02] px-6 text-sm font-medium tracking-[0.02em] text-fg backdrop-blur-sm transition-[border-color,color,background-color] duration-300 hover:border-accent/55 hover:bg-accent/[0.05] hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>{HERO_CONTENT.secondaryCta.label}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </motion.a>
            </div>

            {/* Social links */}
            <div
              data-hero-reveal
              data-hero-socials
              className="mt-9 flex items-center gap-5 sm:mt-11"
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

          {/* Right column: 3D emerald glass sphere */}
          <div
            data-hero-reveal
            data-hero-orb
            className="relative flex items-center justify-center lg:col-span-5"
          >
            <div className="h-[280px] w-full max-w-[320px] sm:h-[380px] sm:max-w-[420px] lg:h-[500px] lg:max-w-none xl:h-[560px]">
              <Suspense
                fallback={
                  <div
                    aria-hidden="true"
                    className="flex h-full w-full items-center justify-center"
                  >
                    <div className="h-56 w-56 rounded-full border border-accent/25 bg-[radial-gradient(circle_at_35%_30%,rgba(57,255,20,0.16),rgba(6,20,8,0.85)_68%,transparent_100%)] shadow-[0_0_52px_rgba(57,255,20,0.12)] sm:h-72 sm:w-72" />
                  </div>
                }
              >
                <EmeraldSphere scrollTargetRef={sectionRef} />
              </Suspense>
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
