import { useRef, type ComponentType } from 'react'
import { motion } from 'framer-motion'
import {
  Cpu,
  Crosshair,
  Globe,
  GraduationCap,
  Layers,
  ShieldCheck,
} from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { useScrollAnimation } from '../hooks/useScrollAnimation.ts'
import { ABOUT_CONTENT } from '../lib/site.ts'

const MINDSET_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  '01': Layers,
  '02': Cpu,
  '03': ShieldCheck,
}

const DETAIL_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  education: GraduationCap,
  languages: Globe,
  focus: Crosshair,
}

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  useScrollAnimation(
    ({ gsap }) => {
      const headerTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: '[data-about-intro]',
          start: 'top 84%',
          once: true,
        },
      })

      headerTl
        .from('[data-about-eyebrow]', {
          opacity: 0,
          y: 12,
          duration: 0.5,
        })
        .from(
          '[data-about-heading]',
          {
            opacity: 0,
            y: 22,
            duration: 0.72,
            ease: 'expo.out',
          },
          0.08,
        )
        .from(
          '[data-about-paragraph]',
          {
            opacity: 0,
            y: 16,
            duration: 0.65,
            stagger: 0.1,
          },
          0.18,
        )

      gsap.from('[data-about-detail]', {
        opacity: 0,
        y: 16,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-about-details]',
          start: 'top 86%',
          once: true,
        },
      })

      gsap.from('[data-about-card]', {
        opacity: 0,
        y: 26,
        duration: 0.72,
        stagger: 0.11,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-about-cards]',
          start: 'top 84%',
          once: true,
        },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative w-full scroll-mt-20 overflow-x-clip bg-bg py-24 sm:py-28 lg:py-36"
    >
      {/* Subtle section transition hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/25 to-transparent"
      />

      {/* Restrained emerald ambient backdrop lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_42%_at_18%_28%,rgba(57,255,20,0.05),transparent_70%),radial-gradient(ellipse_48%_38%_at_84%_78%,rgba(57,255,20,0.045),transparent_72%)]"
      />

      <div className="layout-container relative z-10">
        {/* Top split: section heading + concise introduction */}
        <div
          data-about-intro
          className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <div className="lg:col-span-5">
            <div
              data-about-eyebrow
              className="mb-4 inline-flex items-center gap-3 font-mono text-[0.6875rem] font-medium tracking-[0.26em] text-accent/90 uppercase"
            >
              <span aria-hidden="true" className="h-px w-7 bg-accent/60" />
              <span>{ABOUT_CONTENT.eyebrow}</span>
            </div>

            <h2
              id="about-heading"
              data-about-heading
              className="font-display text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-fg"
            >
              {ABOUT_CONTENT.heading}
              <span className="text-accent">.</span>
            </h2>
          </div>

          <div className="space-y-4 lg:col-span-7 lg:pb-1">
            {ABOUT_CONTENT.paragraphs.map((text) => (
              <p
                key={text}
                data-about-paragraph
                className="max-w-[40rem] text-[0.975rem] leading-[1.75] text-fg-muted sm:text-[1.05rem]"
              >
                {text}
              </p>
            ))}
          </div>
        </div>

        {/* Developer mindset: three visually distinct glass feature cards */}
        <div
          data-about-cards
          className="mt-16 grid grid-cols-1 gap-5 sm:mt-20 md:grid-cols-3 lg:gap-6"
        >
          {ABOUT_CONTENT.mindset.map((item) => {
            const Icon = MINDSET_ICONS[item.index] ?? Layers

            return (
              <motion.article
                key={item.index}
                data-about-card
                whileHover={reducedMotion ? undefined : { y: -5 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 backdrop-blur-md transition-[border-color,background-color,box-shadow] duration-300 hover:border-accent/40 hover:bg-white/[0.035] hover:shadow-[0_18px_48px_-24px_rgba(57,255,20,0.28)] sm:p-8"
              >
                {/* Card-specific ambient corner glow */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-500 group-hover:opacity-100 ${item.accentOrigin}`}
                />

                {/* Distinctive top hairline gradient */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r ${item.accentPosition} opacity-80 transition-opacity duration-300 group-hover:opacity-100`}
                />

                <div className="relative z-10 flex items-start justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/25 bg-accent/[0.06] text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-[border-color,background-color,transform] duration-300 group-hover:scale-105 group-hover:border-accent/55 group-hover:bg-accent/[0.12]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <span className="font-mono text-[0.7rem] tracking-[0.2em] text-fg-muted/85 transition-colors duration-300 group-hover:text-accent/90">
                    {item.index}
                  </span>
                </div>

                <div className="relative z-10 mt-10">
                  <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-fg sm:text-[1.325rem]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[0.9375rem] leading-[1.65] text-fg-muted">
                    {item.description}
                  </p>
                </div>

                {/* Subtle lower indicator line */}
                <div
                  aria-hidden="true"
                  className="relative z-10 mt-7 h-px w-10 bg-accent/35 transition-[width,background-color] duration-300 group-hover:w-16 group-hover:bg-accent"
                />
              </motion.article>
            )
          })}
        </div>

        {/* Personal details strip */}
        <dl
          data-about-details
          className="mt-10 grid grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.08] bg-surface/60 backdrop-blur-md sm:mt-12 md:grid-cols-3 md:divide-x md:divide-white/[0.08]"
        >
          {ABOUT_CONTENT.details.map((detail) => {
            const Icon = DETAIL_ICONS[detail.id] ?? Crosshair

            return (
              <div
                key={detail.id}
                data-about-detail
                className="flex items-start gap-4 border-b border-white/[0.06] px-6 py-6 last:border-b-0 sm:px-7 md:border-b-0"
              >
                <div className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/20 bg-accent/[0.05] text-accent">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <dt className="font-mono text-[0.6875rem] tracking-[0.2em] text-fg-muted uppercase">
                    {detail.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-[1.025rem] font-medium tracking-[-0.01em] text-fg sm:text-[1.075rem]">
                    {detail.value}
                  </dd>
                </div>
              </div>
            )
          })}
        </dl>
      </div>
    </section>
  )
}

export default AboutSection
