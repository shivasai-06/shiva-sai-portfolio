import { useRef } from 'react'
import { TechnologyConstellation } from '../components/TechnologyConstellation.tsx'
import { useScrollAnimation } from '../hooks/useScrollAnimation.ts'
import { SKILLS_CONTENT } from '../data/skills.ts'

/**
 * Technical Skills section anchored at #skills — synchronized with the
 * reserved Violet meridian cadence 3D environment (z = -28).
 *
 * Uses open editorial hairline rows rather than repetitive rounded card grids
 * or invented proficiency bars.
 */
export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useScrollAnimation(
    ({ gsap }) => {
      const headerTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: '[data-skills-header]',
          start: 'top 84%',
          once: true,
        },
      })

      headerTl
        .from('[data-skills-eyebrow]', {
          opacity: 0,
          y: 12,
          duration: 0.48,
        })
        .from(
          '[data-skills-heading]',
          {
            opacity: 0,
            y: 20,
            duration: 0.7,
            ease: 'expo.out',
          },
          0.08,
        )
        .from(
          '[data-skills-description]',
          {
            opacity: 0,
            y: 14,
            duration: 0.6,
          },
          0.16,
        )

      gsap.from('[data-skills-constellation]', {
        opacity: 0,
        y: 22,
        duration: 0.72,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-skills-constellation]',
          start: 'top 85%',
          once: true,
        },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative w-full scroll-mt-20 overflow-x-clip bg-transparent py-24 sm:py-28 lg:py-36"
    >
      {/* Subtle section transition hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A855F7]/30 to-transparent"
      />

      {/* Lightweight radial readability scrim letting the Violet 3D cadence shine through */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_74%_64%_at_50%_46%,rgba(3,5,8,0.48)_0%,rgba(3,5,8,0.22)_64%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_76%_26%,rgba(168,85,247,0.065),transparent_72%),radial-gradient(ellipse_44%_36%_at_20%_76%,rgba(57,255,20,0.04),transparent_72%)]"
      />

      <div className="layout-container relative z-10">
        {/* Section Header */}
        <div
          data-skills-header
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <div className="lg:col-span-6">
            <div
              data-skills-eyebrow
              className="mb-4 inline-flex items-center gap-3 font-mono text-[0.6875rem] font-medium tracking-[0.26em] text-[#C084FC] uppercase"
            >
              <span aria-hidden="true" className="h-px w-7 bg-[#A855F7]/70" />
              <span>{SKILLS_CONTENT.eyebrow}</span>
            </div>

            <h2
              id="skills-heading"
              data-skills-heading
              className="font-display text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-fg"
            >
              {SKILLS_CONTENT.heading}
              <span className="text-accent">.</span>
            </h2>
          </div>

          <p
            data-skills-description
            className="max-w-[36rem] text-[0.975rem] leading-[1.75] text-fg-muted lg:col-span-6 lg:pb-1 sm:text-[1.025rem]"
          >
            {SKILLS_CONTENT.description}
          </p>
        </div>

        {/* Interactive Technology Constellation (SVG + semantic DOM over persistent 3D backdrop) */}
        <div data-skills-constellation>
          <TechnologyConstellation />
        </div>
      </div>
    </section>
  )
}

export default SkillsSection
