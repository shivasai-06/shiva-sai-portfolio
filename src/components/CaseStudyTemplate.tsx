import { type MouseEvent } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { ProjectArtwork } from './ProjectArtwork.tsx'
import { GitHubIcon } from './SocialIcons.tsx'
import type {
  CaseStudyAccent,
  ProjectCaseStudy,
  PublicCaseStudySlug,
} from '../data/caseStudies.ts'
import {
  buildCaseStudyPath,
  navigateToPath,
} from '../lib/features/routing.ts'

export interface CaseStudyTemplateProps {
  readonly study: ProjectCaseStudy
  readonly prevStudy?: ProjectCaseStudy
  readonly nextStudy?: ProjectCaseStudy
}

interface AccentTheme {
  readonly hex: string
  readonly secondary: string
  readonly wash: string
  readonly hairline: string
  readonly textClass: string
}

const ACCENT_THEMES: Readonly<Record<CaseStudyAccent, AccentTheme>> = {
  emerald: {
    hex: '#39FF14',
    secondary: '#1F8A0C',
    wash: 'radial-gradient(ellipse 62% 72% at 18% 0%, rgba(57,255,20,0.09) 0%, transparent 68%)',
    hairline: 'rgba(57, 255, 20, 0.34)',
    textClass: 'text-accent',
  },
  cyan: {
    hex: '#00D9FF',
    secondary: '#04070D',
    wash: 'radial-gradient(ellipse 62% 72% at 18% 0%, rgba(0,217,255,0.09) 0%, transparent 68%)',
    hairline: 'rgba(0, 217, 255, 0.34)',
    textClass: 'text-[#00D9FF]',
  },
  violet: {
    hex: '#A855F7',
    secondary: '#FF4D9D',
    wash: 'radial-gradient(ellipse 62% 72% at 18% 0%, rgba(168,85,247,0.10) 0%, transparent 68%)',
    hairline: 'rgba(168, 85, 247, 0.36)',
    textClass: 'text-[#C084FC]',
  },
  amber: {
    hex: '#FF8A3D',
    secondary: '#3A1D0D',
    wash: 'radial-gradient(ellipse 62% 72% at 18% 0%, rgba(255,138,61,0.08) 0%, transparent 68%)',
    hairline: 'rgba(255, 138, 61, 0.34)',
    textClass: 'text-[#FF8A3D]',
  },
}

/**
 * Hybrid Future editorial case-study template for verified public projects.
 * - Renders ONLY verified README/repository facts.
 * - Never displays internal developer `todos` or invented fields.
 * - Includes a responsive verified architecture layer diagram and prev/next navigation.
 */
export function CaseStudyTemplate({
  study,
  prevStudy,
  nextStudy,
}: CaseStudyTemplateProps) {
  const theme = ACCENT_THEMES[study.accent]

  const handleInternalLink = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    navigateToPath(path)
  }

  const hasMetaRow = Boolean(study.role || study.timeline || study.teamContext)

  return (
    <article
      aria-labelledby={`case-study-${study.slug}-title`}
      className="relative flex flex-1 flex-col pt-24 pb-20 sm:pt-28 sm:pb-24"
    >
      {/* Subtle architectural grid, dark contrast scrim + project-specific top wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[#030504]/58"
      />
      <div
        aria-hidden="true"
        className="hf-grid-overlay pointer-events-none absolute inset-x-0 top-0 h-[36rem] opacity-65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[30rem]"
        style={{ background: theme.wash }}
      />

      {/* Top route navigation bar */}
      <div className="layout-container relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-5">
        <div className="flex flex-wrap items-center gap-4">
          <a
            href="/#projects"
            onClick={(event) => handleInternalLink(event, '/#projects')}
            className="hf-btn-ghost h-9 px-3.5 text-[0.6875rem]"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Back to Projects</span>
          </a>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-white/[0.14] sm:block"
          />
          <span className="hidden items-center gap-2 font-mono text-[0.65rem] tracking-[0.2em] text-fg-muted uppercase sm:inline-flex">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: theme.hex, boxShadow: `0 0 8px ${theme.hex}` }}
            />
            <span>Case Study {study.index}</span>
          </span>
        </div>

        <span
          className="font-mono text-[0.65rem] font-medium tracking-[0.18em] uppercase"
          style={{ color: theme.hex }}
        >
          {study.status} · {study.identityLabel}
        </span>
      </div>

      {/* Main editorial header */}
      <div className="layout-container relative z-10 pt-10 sm:pt-14">
        <header className="grid grid-cols-1 gap-10 border-b border-white/[0.12] pb-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-7">
            <p
              className={`inline-flex items-center gap-2.5 font-mono text-[0.65rem] font-medium tracking-[0.22em] uppercase sm:text-[0.6875rem] sm:tracking-[0.26em] ${theme.textClass}`}
            >
              <span
                aria-hidden="true"
                className="h-px w-6 shrink-0 bg-current opacity-65 sm:w-7"
              />
              <span>
                Project {study.index} · {study.identityLabel}
              </span>
            </p>

            <h1
              id={`case-study-${study.slug}-title`}
              className="mt-5 font-display text-[clamp(2.4rem,5.2vw,4.4rem)] leading-[1.03] font-semibold tracking-[-0.035em] text-fg"
            >
              {study.name}
              <span style={{ color: theme.hex }}>.</span>
            </h1>

            <p className="mt-5 max-w-[40rem] font-display text-lg leading-[1.52] font-normal text-fg/92 sm:text-[1.22rem]">
              {study.tagline}
            </p>

            {hasMetaRow && (
              <dl className="mt-7 grid grid-cols-1 gap-5 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
                {study.role && (
                  <div>
                    <dt className="font-mono text-[0.625rem] tracking-[0.18em] text-fg-muted uppercase">
                      Role
                    </dt>
                    <dd className="mt-1 text-sm text-fg">{study.role}</dd>
                  </div>
                )}
                {study.teamContext && (
                  <div>
                    <dt className="font-mono text-[0.625rem] tracking-[0.18em] text-fg-muted uppercase">
                      Context
                    </dt>
                    <dd className="mt-1 text-sm text-fg">{study.teamContext}</dd>
                  </div>
                )}
                {study.timeline && (
                  <div>
                    <dt className="font-mono text-[0.625rem] tracking-[0.18em] text-fg-muted uppercase">
                      Timeline
                    </dt>
                    <dd className="mt-1 text-sm text-fg">{study.timeline}</dd>
                  </div>
                )}
              </dl>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {study.liveDemoUrl && (
                <a
                  href={study.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${study.name} live demo (opens in a new tab)`}
                  style={{ backgroundColor: theme.hex }}
                  className="group inline-flex h-11 items-center gap-2 rounded-[2px] px-6 font-mono text-[0.72rem] font-semibold tracking-[0.14em] text-[#030504] uppercase transition-[opacity,transform] duration-200 hover:-translate-y-0.5 hover:opacity-92 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Live Demo</span>
                  <ExternalLink
                    aria-hidden="true"
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              )}

              {study.repoUrl && (
                <a
                  href={study.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${study.name} repository on GitHub (opens in a new tab)`}
                  className="hf-btn-ghost h-11 px-5"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>View Source on GitHub</span>
                </a>
              )}
            </div>
          </div>

          {/* Domain-matched architectural SVG identity visual */}
          <div className="lg:col-span-5">
            <div
              className="relative aspect-[16/9] w-full overflow-hidden rounded-[2px] border bg-[#04070a]"
              style={{ borderColor: theme.hairline }}
            >
              <ProjectArtwork variant={study.projectId} />
            </div>
          </div>
        </header>

        {/* Body grid */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Primary narrative column */}
          <div className="space-y-12 lg:col-span-8">
            <section aria-labelledby={`case-${study.slug}-overview`}>
              <h2
                id={`case-${study.slug}-overview`}
                className={`font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase ${theme.textClass}`}
              >
                01 · Project Overview
              </h2>
              <p className="mt-3.5 max-w-[46rem] text-[1rem] leading-[1.8] text-fg-secondary">
                {study.overview}
              </p>
            </section>

            {study.problem && (
              <section
                aria-labelledby={`case-${study.slug}-problem`}
                className="border-t border-white/[0.08] pt-10"
              >
                <h2
                  id={`case-${study.slug}-problem`}
                  className={`font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase ${theme.textClass}`}
                >
                  02 · Problem Statement
                </h2>
                <p className="mt-3.5 max-w-[46rem] text-[1rem] leading-[1.8] text-fg-muted">
                  {study.problem}
                </p>
              </section>
            )}

            {study.solution && (
              <section
                aria-labelledby={`case-${study.slug}-solution`}
                className="border-t border-white/[0.08] pt-10"
              >
                <h2
                  id={`case-${study.slug}-solution`}
                  className={`font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase ${theme.textClass}`}
                >
                  03 · Proposed Solution
                </h2>
                <p className="mt-3.5 max-w-[46rem] text-[1rem] leading-[1.8] text-fg-muted">
                  {study.solution}
                </p>
              </section>
            )}

            {/* Verified Architecture Flow Diagram */}
            {study.architecture.length > 0 && (
              <section
                aria-labelledby={`case-${study.slug}-architecture`}
                className="border-t border-white/[0.08] pt-10"
              >
                <h2
                  id={`case-${study.slug}-architecture`}
                  className={`font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase ${theme.textClass}`}
                >
                  04 · Architecture &amp; Implementation Layers
                </h2>

                <ol
                  aria-label={`${study.name} verified architecture flow`}
                  className="mt-6 space-y-0"
                >
                  {study.architecture.map((layer, idx) => {
                    const isLast = idx === study.architecture.length - 1
                    return (
                      <li key={layer} className="flex flex-col items-stretch">
                        <div
                          className="flex items-center gap-4 rounded-[2px] border border-white/[0.1] bg-[#05090b]/84 px-5 py-3.5 transition-colors hover:border-white/25"
                          style={{
                            borderLeftWidth: '2px',
                            borderLeftColor: theme.hex,
                          }}
                        >
                          <span
                            className="font-mono text-[0.72rem] tracking-[0.18em]"
                            style={{ color: theme.hex }}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-display text-[0.98rem] font-medium tracking-[-0.01em] text-fg">
                            {layer}
                          </span>
                        </div>
                        {!isLast && (
                          <div
                            aria-hidden="true"
                            className="flex items-center pl-7 py-1.5"
                          >
                            <ArrowDown
                              className="h-3.5 w-3.5"
                              style={{ color: theme.hairline }}
                            />
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </section>
            )}

            {/* Verified Key Features */}
            {study.keyFeatures.length > 0 && (
              <section
                aria-labelledby={`case-${study.slug}-features`}
                className="border-t border-white/[0.08] pt-10"
              >
                <h2
                  id={`case-${study.slug}-features`}
                  className={`font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase ${theme.textClass}`}
                >
                  05 · Verified Key Features
                </h2>
                <ul className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {study.keyFeatures.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 border-l border-white/[0.14] pl-3.5 text-[0.9375rem] leading-[1.6] text-fg-secondary"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: theme.hex }}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Owner-verified sections render strictly when populated */}
            {study.contributions.length > 0 && (
              <section
                aria-labelledby={`case-${study.slug}-contributions`}
                className="border-t border-white/[0.08] pt-10"
              >
                <h2
                  id={`case-${study.slug}-contributions`}
                  className={`font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase ${theme.textClass}`}
                >
                  Role &amp; Contributions
                </h2>
                <ul className="mt-4 space-y-2.5 text-[0.95rem] leading-[1.68] text-fg-muted">
                  {study.contributions.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-px w-3 shrink-0"
                        style={{ backgroundColor: theme.hex }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {study.challenges.length > 0 && (
              <section
                aria-labelledby={`case-${study.slug}-challenges`}
                className="border-t border-white/[0.08] pt-10"
              >
                <h2
                  id={`case-${study.slug}-challenges`}
                  className={`font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase ${theme.textClass}`}
                >
                  Challenges &amp; Solutions
                </h2>
                <dl className="mt-5 divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
                  {study.challenges.map((entry) => (
                    <div key={entry.challenge} className="py-5">
                      <dt className="font-display text-base font-medium text-fg">
                        {entry.challenge}
                      </dt>
                      <dd className="mt-2 text-[0.9375rem] leading-[1.68] text-fg-muted">
                        {entry.solution}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {study.outcomes.length > 0 && (
              <section
                aria-labelledby={`case-${study.slug}-outcomes`}
                className="border-t border-white/[0.08] pt-10"
              >
                <h2
                  id={`case-${study.slug}-outcomes`}
                  className={`font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase ${theme.textClass}`}
                >
                  Verified Outcomes
                </h2>
                <ul className="mt-4 space-y-2.5 text-[0.95rem] leading-[1.68] text-fg-secondary">
                  {study.outcomes.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: theme.hex }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Real media renders strictly when genuine assets are supplied */}
            {study.media.length > 0 && (
              <section
                aria-labelledby={`case-${study.slug}-media`}
                className="border-t border-white/[0.08] pt-10"
              >
                <h2
                  id={`case-${study.slug}-media`}
                  className={`font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase ${theme.textClass}`}
                >
                  Visual Media
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {study.media.map((item) => (
                    <figure key={item.id}>
                      <img
                        src={item.src}
                        alt={item.alt}
                        loading="lazy"
                        className="w-full rounded-[2px] border border-white/[0.1]"
                      />
                      {item.caption && (
                        <figcaption className="mt-2 font-mono text-[0.6875rem] text-fg-muted">
                          {item.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Technical sidebar */}
          <aside className="space-y-8 border-t border-white/[0.1] pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 lg:sticky lg:top-28 lg:self-start">
            {study.technologies.length > 0 && (
              <div>
                <h2 className="font-mono text-[0.6875rem] tracking-[0.22em] text-fg-muted uppercase">
                  Technology Stack
                </h2>
                <ul className="mt-3.5 flex flex-wrap gap-2">
                  {study.technologies.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-[2px] border border-white/[0.12] bg-[#05090b]/85 px-2.5 py-1 font-mono text-[0.72rem] text-fg/92"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {study.integrations.length > 0 && (
              <div className="border-t border-white/[0.08] pt-6">
                <h2 className="font-mono text-[0.6875rem] tracking-[0.22em] text-fg-muted uppercase">
                  Verified Integrations
                </h2>
                <ul className="mt-3.5 space-y-2 font-mono text-[0.76rem] text-fg-secondary">
                  {study.integrations.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: theme.hex }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(study.liveDemoUrl || study.repoUrl) && (
              <div className="space-y-3 border-t border-white/[0.08] pt-6">
                <h2 className="font-mono text-[0.6875rem] tracking-[0.22em] text-fg-muted uppercase">
                  Links
                </h2>
                <div className="flex flex-col gap-2.5">
                  {study.liveDemoUrl && (
                    <a
                      href={study.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hf-focus-ring inline-flex items-center justify-between rounded-[2px] border border-white/[0.12] px-3.5 py-2.5 font-mono text-[0.72rem] text-fg transition-colors hover:border-white/45"
                    >
                      <span>Live Application</span>
                      <ExternalLink
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                        style={{ color: theme.hex }}
                      />
                    </a>
                  )}
                  {study.repoUrl && (
                    <a
                      href={study.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hf-focus-ring inline-flex items-center justify-between rounded-[2px] border border-white/[0.12] px-3.5 py-2.5 font-mono text-[0.72rem] text-fg transition-colors hover:border-white/45"
                    >
                      <span>GitHub Repository</span>
                      <GitHubIcon className="h-3.5 w-3.5 text-fg-muted" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Previous / Next Public Case Study Navigation */}
        {(prevStudy || nextStudy) && (
          <nav
            aria-label="Other project case studies"
            className="mt-16 grid grid-cols-1 gap-4 border-t border-white/[0.12] pt-8 sm:grid-cols-2"
          >
            {prevStudy ? (
              <a
                href={buildCaseStudyPath(prevStudy.slug as PublicCaseStudySlug)}
                onClick={(event) =>
                  handleInternalLink(
                    event,
                    buildCaseStudyPath(prevStudy.slug as PublicCaseStudySlug),
                  )
                }
                className="hf-focus-ring group flex flex-col items-start rounded-[2px] border border-white/[0.1] p-5 transition-colors hover:border-white/35 hover:bg-white/[0.02]"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.625rem] tracking-[0.2em] text-fg-muted uppercase">
                  <ArrowLeft
                    aria-hidden="true"
                    className="h-3 w-3 transition-transform duration-200 group-hover:-translate-x-0.5"
                  />
                  <span>Previous Case Study</span>
                </span>
                <span className="mt-2 font-display text-lg font-medium text-fg">
                  {prevStudy.index} · {prevStudy.name}
                </span>
              </a>
            ) : (
              <div />
            )}

            {nextStudy && (
              <a
                href={buildCaseStudyPath(nextStudy.slug as PublicCaseStudySlug)}
                onClick={(event) =>
                  handleInternalLink(
                    event,
                    buildCaseStudyPath(nextStudy.slug as PublicCaseStudySlug),
                  )
                }
                className="hf-focus-ring group flex flex-col items-end rounded-[2px] border border-white/[0.1] p-5 text-right transition-colors hover:border-white/35 hover:bg-white/[0.02]"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.625rem] tracking-[0.2em] text-fg-muted uppercase">
                  <span>Next Case Study</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </span>
                <span className="mt-2 font-display text-lg font-medium text-fg">
                  {nextStudy.index} · {nextStudy.name}
                </span>
              </a>
            )}
          </nav>
        )}
      </div>
    </article>
  )
}

export default CaseStudyTemplate
