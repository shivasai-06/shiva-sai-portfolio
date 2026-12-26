import { useRef } from 'react'
import { motion } from 'framer-motion'
import { ExternalLink, Lock } from 'lucide-react'
import { ProjectArtwork } from '../components/ProjectArtwork.tsx'
import { GitHubIcon } from '../components/SocialIcons.tsx'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { useScrollAnimation } from '../hooks/useScrollAnimation.ts'
import { PROJECTS_CONTENT } from '../lib/site.ts'

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  useScrollAnimation(
    ({ gsap }) => {
      const headerTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: '[data-projects-header]',
          start: 'top 84%',
          once: true,
        },
      })

      headerTl
        .from('[data-projects-eyebrow]', {
          opacity: 0,
          y: 12,
          duration: 0.5,
        })
        .from(
          '[data-projects-heading]',
          {
            opacity: 0,
            y: 22,
            duration: 0.72,
            ease: 'expo.out',
          },
          0.08,
        )
        .from(
          '[data-projects-description]',
          {
            opacity: 0,
            y: 16,
            duration: 0.65,
          },
          0.18,
        )

      gsap.from('[data-project-card]', {
        opacity: 0,
        y: 28,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-projects-grid]',
          start: 'top 84%',
          once: true,
        },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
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
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_52%_40%_at_78%_20%,rgba(57,255,20,0.055),transparent_70%),radial-gradient(ellipse_48%_36%_at_18%_82%,rgba(57,255,20,0.045),transparent_72%)]"
      />

      <div className="layout-container relative z-10">
        {/* Section header */}
        <div
          data-projects-header
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <div className="lg:col-span-7">
            <div
              data-projects-eyebrow
              className="mb-4 inline-flex items-center gap-3 font-mono text-[0.6875rem] font-medium tracking-[0.26em] text-accent/90 uppercase"
            >
              <span aria-hidden="true" className="h-px w-7 bg-accent/60" />
              <span>{PROJECTS_CONTENT.eyebrow}</span>
            </div>

            <h2
              id="projects-heading"
              data-projects-heading
              className="font-display text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-fg"
            >
              {PROJECTS_CONTENT.heading}
              <span className="text-accent">.</span>
            </h2>
          </div>

          <p
            data-projects-description
            className="max-w-[30rem] text-[0.975rem] leading-[1.72] text-fg-muted sm:text-[1.03rem] lg:col-span-5 lg:justify-self-end lg:pb-1"
          >
            {PROJECTS_CONTENT.description}
          </p>
        </div>

        {/* Two-column desktop / single-column mobile project grid */}
        <div
          data-projects-grid
          className="mt-14 grid grid-cols-1 gap-6 sm:mt-18 md:grid-cols-2 lg:gap-7"
        >
          {PROJECTS_CONTENT.items.map((project) => (
            <motion.article
              key={project.id}
              data-project-card
              whileHover={reducedMotion ? undefined : { y: -5 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-md transition-[border-color,background-color,box-shadow] duration-300 hover:border-accent/45 hover:bg-white/[0.032] hover:shadow-[0_22px_56px_-26px_rgba(57,255,20,0.3)]"
            >
              {/* Subtle top luminous accent hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-accent/45 to-transparent opacity-40 transition-opacity duration-300 group-hover:opacity-100"
              />

              {/* Custom project artwork header */}
              <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.06] bg-[#040805] sm:h-52">
                <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                  <ProjectArtwork variant={project.id} />
                </div>

                {/* Subtle grid overlay for cohesive depth */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(57,255,20,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(57,255,20,0.03)_1px,transparent_1px)] bg-[size:2.75rem_2.75rem] [mask-image:radial-gradient(ellipse_85%_80%_at_50%_50%,#000_25%,transparent_100%)]"
                />

                {/* Project index label */}
                <span className="absolute top-4 left-5 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-bg/75 px-2.5 py-1 font-mono text-[0.65rem] tracking-[0.2em] text-accent/90 backdrop-blur-sm">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />
                  {project.index}
                </span>
              </div>

              {/* Card content */}
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-fg transition-colors duration-300 group-hover:text-[#e6ffe2]">
                    {project.name}
                  </h3>

                  {project.status && (
                    <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.06] px-2.5 py-1 font-mono text-[0.625rem] font-medium tracking-[0.18em] text-accent uppercase">
                      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                        {!reducedMotion && (
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                        )}
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                      </span>
                      {project.status}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-[0.945rem] leading-[1.7] text-fg-muted">
                  {project.description}
                </p>

                {/* Verified tech stack */}
                {project.techStack.length > 0 && (
                  <ul
                    aria-label={`${project.name} technologies`}
                    className="mt-6 flex flex-wrap gap-2"
                  >
                    {project.techStack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 font-mono text-[0.6875rem] tracking-[0.06em] text-fg/80 transition-colors duration-300 group-hover:border-accent/20 group-hover:text-fg"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                )}

                {/* Footer actions or private in-development status pinned cleanly to bottom */}
                <div className="mt-auto pt-7">
                  <div className="border-t border-white/[0.07] pt-5">
                    {project.liveDemoUrl && project.repoUrl ? (
                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${project.name} live demo (opens in a new tab)`}
                          className="group/demo inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 font-mono text-[0.72rem] font-semibold tracking-[0.12em] text-[#030504] uppercase transition-[background-color,box-shadow] duration-200 hover:bg-[#52ff30] hover:shadow-[0_0_24px_rgba(57,255,20,0.3)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-initial"
                        >
                          <span>Live Demo</span>
                          <ExternalLink
                            aria-hidden="true"
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5"
                          />
                        </a>

                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${project.name} repository on GitHub (opens in a new tab)`}
                          className="group/repo inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.025] px-4 font-mono text-[0.72rem] font-medium tracking-[0.12em] text-fg uppercase transition-[border-color,color,background-color] duration-200 hover:border-accent/55 hover:bg-accent/[0.05] hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-initial"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                          <span>GitHub</span>
                        </a>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.16em] text-fg-muted/85 uppercase">
                          <Lock aria-hidden="true" className="h-3.5 w-3.5 text-accent/70" />
                          <span>Private Repository</span>
                        </span>

                        <span className="font-mono text-[0.72rem] font-medium tracking-[0.14em] text-accent/90 uppercase">
                          Currently Building
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProjectsSection
