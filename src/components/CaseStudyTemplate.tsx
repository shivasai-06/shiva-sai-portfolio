import { ExternalLink, Lock } from 'lucide-react'
import { GitHubIcon } from './SocialIcons.tsx'
import type { ProjectCaseStudy } from '../data/caseStudies.ts'

export interface CaseStudyTemplateProps {
  readonly study: ProjectCaseStudy
}

/**
 * Reusable editorial case-study template prepared for Stage 4 individual
 * project pages (/projects/:slug).
 *
 * Strictly hides repository links, architecture, and unverified details for
 * private projects such as Project Arise.
 */
export function CaseStudyTemplate({ study }: CaseStudyTemplateProps) {
  return (
    <article
      aria-labelledby={`case-study-${study.slug}-title`}
      className="layout-container py-20 sm:py-28"
    >
      {/* Header */}
      <header className="border-b border-white/[0.12] pb-10">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-mono text-[0.72rem] tracking-[0.22em] text-accent uppercase">
            Case Study {study.index}
          </span>
          <span className="font-mono text-[0.6875rem] tracking-[0.18em] text-fg-muted uppercase">
            {study.status}
          </span>
        </div>

        <h1
          id={`case-study-${study.slug}-title`}
          className="mt-5 font-display text-[clamp(2.4rem,5vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-fg"
        >
          {study.name}
        </h1>

        <p className="mt-4 max-w-[44rem] font-display text-lg leading-[1.55] text-fg/90 sm:text-xl">
          {study.tagline}
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          {!study.isPrivate && study.liveDemoUrl && (
            <a
              href={study.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 bg-accent px-6 font-mono text-[0.72rem] font-semibold tracking-[0.14em] text-[#030504] uppercase hover:bg-[#52ff30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>Live Demo</span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          )}

          {!study.isPrivate && study.repoUrl && (
            <a
              href={study.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 border border-white/20 px-5 font-mono text-[0.72rem] font-medium tracking-[0.14em] text-fg uppercase hover:border-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
          )}

          {study.isPrivate && (
            <span className="inline-flex items-center gap-2 font-mono text-[0.72rem] tracking-[0.16em] text-fg-muted uppercase">
              <Lock aria-hidden="true" className="h-3.5 w-3.5 text-[#FF8A3D]" />
              <span>Private Repository • In Development</span>
            </span>
          )}
        </div>
      </header>

      {/* Body */}
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          <section aria-labelledby={`case-${study.slug}-overview`}>
            <h2
              id={`case-${study.slug}-overview`}
              className="font-mono text-[0.7rem] tracking-[0.22em] text-accent uppercase"
            >
              Overview
            </h2>
            <p className="mt-3 text-[1rem] leading-[1.78] text-fg-muted">
              {study.overview}
            </p>
          </section>

          {!study.isPrivate && study.problem && (
            <section aria-labelledby={`case-${study.slug}-problem`}>
              <h2
                id={`case-${study.slug}-problem`}
                className="font-mono text-[0.7rem] tracking-[0.22em] text-accent uppercase"
              >
                Problem Addressed
              </h2>
              <p className="mt-3 text-[1rem] leading-[1.78] text-fg-muted">
                {study.problem}
              </p>
            </section>
          )}

          {!study.isPrivate && study.solution && (
            <section aria-labelledby={`case-${study.slug}-solution`}>
              <h2
                id={`case-${study.slug}-solution`}
                className="font-mono text-[0.7rem] tracking-[0.22em] text-accent uppercase"
              >
                Proposed Solution
              </h2>
              <p className="mt-3 text-[1rem] leading-[1.78] text-fg-muted">
                {study.solution}
              </p>
            </section>
          )}

          {!study.isPrivate && study.keyFeatures.length > 0 && (
            <section aria-labelledby={`case-${study.slug}-features`}>
              <h2
                id={`case-${study.slug}-features`}
                className="font-mono text-[0.7rem] tracking-[0.22em] text-accent uppercase"
              >
                Verified Key Features
              </h2>
              <ul className="mt-4 space-y-2.5 text-[0.95rem] leading-[1.65] text-fg-muted">
                {study.keyFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {study.media.length > 0 && (
            <section aria-labelledby={`case-${study.slug}-media`}>
              <h2
                id={`case-${study.slug}-media`}
                className="font-mono text-[0.7rem] tracking-[0.22em] text-accent uppercase"
              >
                Visual Media
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {study.media.map((item) => (
                  <figure key={item.id}>
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full border border-white/[0.1]"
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

        {/* Sidebar metadata */}
        <aside className="space-y-8 border-t border-white/[0.1] pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          {!study.isPrivate && study.architecture.length > 0 && (
            <div>
              <h2 className="font-mono text-[0.7rem] tracking-[0.22em] text-fg-muted uppercase">
                Architecture
              </h2>
              <ol className="mt-3 space-y-2 font-mono text-[0.78rem] text-fg/90">
                {study.architecture.map((layer, idx) => (
                  <li key={layer} className="flex gap-2.5">
                    <span className="text-accent/80">0{idx + 1}</span>
                    <span>{layer}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {!study.isPrivate && study.technologies.length > 0 && (
            <div>
              <h2 className="font-mono text-[0.7rem] tracking-[0.22em] text-fg-muted uppercase">
                Technologies
              </h2>
              <p className="mt-3 font-mono text-[0.78rem] leading-[1.8] text-fg/90">
                {study.technologies.join(' · ')}
              </p>
            </div>
          )}

          {!study.isPrivate && study.integrations.length > 0 && (
            <div>
              <h2 className="font-mono text-[0.7rem] tracking-[0.22em] text-fg-muted uppercase">
                Integrations
              </h2>
              <p className="mt-3 font-mono text-[0.78rem] leading-[1.8] text-fg/90">
                {study.integrations.join(' · ')}
              </p>
            </div>
          )}

          {study.todos.length > 0 && (
            <div className="border-t border-white/[0.08] pt-6">
              <h2 className="font-mono text-[0.65rem] tracking-[0.2em] text-fg-muted uppercase">
                Documentation Notes
              </h2>
              <ul className="mt-2.5 space-y-1.5 font-mono text-[0.6875rem] leading-[1.55] text-fg-muted/80">
                {study.todos.map((note) => (
                  <li key={note}>• {note}</li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </article>
  )
}

export default CaseStudyTemplate
