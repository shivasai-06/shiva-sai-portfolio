import { useRef } from 'react'
import { GraduationCap } from 'lucide-react'
import { useScrollAnimation } from '../hooks/useScrollAnimation.ts'
import { EDUCATION_CONTENT, EDUCATION_ENTRIES } from '../data/profile.ts'

/**
 * Dedicated Education section displaying verified B.Tech status with clear
 * unfilled placeholders rather than invented academic details.
 */
export function EducationSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useScrollAnimation(
    ({ gsap }) => {
      gsap.from('[data-edu-reveal]', {
        opacity: 0,
        y: 20,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      })
    },
    { scope: sectionRef },
  )

  const publishedEntries = EDUCATION_ENTRIES.filter((entry) => entry.published)

  return (
    <section
      id="education"
      ref={sectionRef}
      aria-labelledby="education-heading"
      className="relative w-full scroll-mt-20 overflow-x-clip bg-transparent py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_50%,rgba(3,5,8,0.48)_0%,rgba(3,5,8,0.18)_66%,transparent_100%)]"
      />

      <div className="layout-container relative z-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial column */}
          <div className="lg:col-span-4">
            <div
              data-edu-reveal
              className="mb-4 inline-flex items-center gap-3 font-mono text-[0.6875rem] font-medium tracking-[0.26em] text-accent/90 uppercase"
            >
              <span aria-hidden="true" className="h-px w-7 bg-accent/60" />
              <span>{EDUCATION_CONTENT.eyebrow}</span>
            </div>

            <h2
              id="education-heading"
              data-edu-reveal
              className="font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-fg"
            >
              {EDUCATION_CONTENT.heading}
              <span className="text-accent">.</span>
            </h2>

            <p
              data-edu-reveal
              className="mt-4 max-w-[26rem] text-[0.95rem] leading-[1.7] text-fg-muted"
            >
              {EDUCATION_CONTENT.description}
            </p>
          </div>

          {/* Right structured record */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-white/[0.08] border-t border-b border-white/[0.12]">
              {publishedEntries.map((entry) => (
                <article
                  key={entry.id}
                  data-edu-reveal
                  className="relative py-9 sm:py-11"
                >
                  {/* Subtle emerald left accent rule */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-9 bottom-9 left-0 hidden w-px bg-gradient-to-b from-accent/70 via-accent/20 to-transparent sm:block"
                  />

                  <div className="sm:pl-7">
                    {/* Top row: Timeline + Status */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {entry.period && (
                        <span className="font-mono text-[0.78rem] font-medium tracking-[0.2em] text-accent">
                          {entry.period}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-2 border border-accent/25 bg-accent/[0.045] px-3 py-1 font-mono text-[0.65rem] font-medium tracking-[0.18em] text-accent uppercase">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_#39FF14]"
                        />
                        <span>{entry.status}</span>
                      </span>
                    </div>

                    {/* Prominent institution heading */}
                    <div className="mt-5 flex items-start gap-4">
                      <span
                        aria-hidden="true"
                        className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-accent/25 bg-accent/[0.05] text-accent sm:hidden"
                      >
                        <GraduationCap className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-[clamp(1.55rem,3vw,2.2rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-fg">
                          {entry.institution ?? entry.degree}
                        </h3>
                        <p className="mt-2.5 font-display text-[1.05rem] font-normal tracking-[-0.01em] text-fg/90 sm:text-[1.15rem]">
                          {entry.degree}
                        </p>
                      </div>
                    </div>

                    {/* Degree specialization & location */}
                    <dl className="mt-7 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
                      {entry.specialization && (
                        <div>
                          <dt className="font-mono text-[0.65rem] tracking-[0.18em] text-fg-muted uppercase">
                            Branch &amp; Specialization
                          </dt>
                          <dd className="mt-1.5 text-[0.95rem] leading-[1.55] text-fg/90">
                            {entry.specialization}
                          </dd>
                        </div>
                      )}

                      {entry.location && (
                        <div>
                          <dt className="font-mono text-[0.65rem] tracking-[0.18em] text-fg-muted uppercase">
                            Location
                          </dt>
                          <dd className="mt-1.5 text-[0.95rem] leading-[1.55] text-fg/90">
                            {entry.location}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {entry.coursework.length > 0 && (
                      <div className="mt-6">
                        <p className="font-mono text-[0.65rem] tracking-[0.18em] text-fg-muted uppercase">
                          Relevant Coursework
                        </p>
                        <p className="mt-2 font-mono text-[0.78rem] leading-[1.7] text-fg/85">
                          {entry.coursework.join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default EducationSection
