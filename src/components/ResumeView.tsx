import type { ResumeData } from '../data/resume.ts'

export interface ResumeViewProps {
  readonly data: ResumeData
  /** Shows explicit missing-fields notice in draft preview; hide for print/PDF. */
  readonly showDraftChecklist?: boolean
}

/**
 * Clean, print-friendly professional resume layout reading strictly from
 * verified `ResumeData`. Styled for future native PDF export via @media print
 * without loading heavy PDF libraries or inventing credentials.
 */
export function ResumeView({
  data,
  showDraftChecklist = true,
}: ResumeViewProps) {
  const featuredIds = new Set(
    data.achievements
      .map((item) => item.linkedHackathonId)
      .filter((id): id is string => Boolean(id)),
  )
  const remainingHackathons = data.hackathons.filter(
    (item) => !featuredIds.has(item.id),
  )

  return (
    <article
      aria-label={`${data.header.name} resume preview`}
      className="mx-auto w-full max-w-[52rem] border border-white/[0.12] bg-[#060908] p-8 text-fg shadow-none sm:p-12 print:border-0 print:bg-white print:p-0 print:text-black"
    >
      {/* Header */}
      <header className="border-b border-white/[0.12] pb-6 print:border-neutral-300">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
          {data.header.name}
        </h1>
        <p className="mt-1.5 text-base text-accent print:text-neutral-700">
          {data.header.role}
        </p>

        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.75rem] text-fg-muted print:text-neutral-600">
          <span>{data.header.email}</span>
          <span>{data.header.phone}</span>
          <span>{data.header.githubUrl.replace('https://', '')}</span>
          <span>{data.header.linkedinUrl.replace('https://www.', '')}</span>
        </p>
        <p className="mt-1 font-mono text-[0.72rem] text-fg-muted/85 print:text-neutral-600">
          Languages: {data.header.languages.join(', ')} · {data.header.availability}
        </p>
      </header>

      {/* Summary */}
      <section className="mt-7">
        <h2 className="font-mono text-[0.7rem] font-semibold tracking-[0.2em] text-accent uppercase print:text-black">
          Summary
        </h2>
        <p className="mt-2.5 text-[0.94rem] leading-[1.68] text-fg-muted print:text-neutral-800">
          {data.summary}
        </p>
      </section>

      {/* Technical Skills */}
      <section className="mt-7">
        <h2 className="font-mono text-[0.7rem] font-semibold tracking-[0.2em] text-accent uppercase print:text-black">
          Technical Skills
        </h2>
        <dl className="mt-3 space-y-2 text-[0.9rem]">
          {data.skills.map((category) => (
            <div key={category.id} className="sm:flex sm:gap-4">
              <dt className="font-medium text-fg sm:w-52 sm:shrink-0 print:text-black">
                {category.title}:
              </dt>
              <dd className="text-fg-muted print:text-neutral-800">
                {category.items.map((item) => item.name).join(', ')}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Projects */}
      <section className="mt-7">
        <h2 className="font-mono text-[0.7rem] font-semibold tracking-[0.2em] text-accent uppercase print:text-black">
          Projects
        </h2>
        <div className="mt-3 space-y-4">
          {data.projects.map((project) => (
            <div key={project.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-[1rem] font-semibold text-fg print:text-black">
                  {project.name}
                  {project.status && (
                    <span className="ml-2 font-mono text-[0.65rem] font-normal tracking-[0.14em] text-fg-muted uppercase print:text-neutral-600">
                      ({project.status})
                    </span>
                  )}
                </h3>
                {project.liveDemoUrl && (
                  <span className="font-mono text-[0.7rem] text-fg-muted print:text-neutral-600">
                    {project.liveDemoUrl.replace('https://', '')}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[0.88rem] leading-[1.6] text-fg-muted print:text-neutral-800">
                {project.description}
              </p>
              {project.techStack.length > 0 && (
                <p className="mt-1 font-mono text-[0.7rem] text-fg/80 print:text-neutral-700">
                  Stack: {project.techStack.join(' · ')}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="mt-7">
        <h2 className="font-mono text-[0.7rem] font-semibold tracking-[0.2em] text-accent uppercase print:text-black">
          Education
        </h2>
        {data.education.map((entry) => (
          <div key={entry.id} className="mt-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium text-fg print:text-black">
                {entry.institution ?? entry.degree}
              </p>
              {entry.period && (
                <span className="font-mono text-[0.72rem] text-fg-muted print:text-neutral-600">
                  {entry.period}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[0.88rem] text-fg-muted print:text-neutral-800">
              {entry.degree}
              {entry.specialization ? ` — ${entry.specialization}` : ''}
            </p>
            <p className="mt-0.5 font-mono text-[0.72rem] text-fg-muted/85 print:text-neutral-600">
              {[entry.location, entry.status].filter(Boolean).join(' · ')}
            </p>
          </div>
        ))}
      </section>

      {/* Achievements & Milestones (published only) */}
      {data.achievements.length > 0 && (
        <section className="mt-7">
          <h2 className="font-mono text-[0.7rem] font-semibold tracking-[0.2em] text-accent uppercase print:text-black">
            Achievements &amp; Milestones
          </h2>
          <ul className="mt-3 space-y-2.5 text-[0.88rem] text-fg-muted print:text-neutral-800">
            {data.achievements.map((item) => (
              <li key={item.id}>
                <strong className="font-medium text-fg print:text-black">
                  {item.title}
                </strong>
                {item.dateRange ? ` (${item.dateRange})` : ''}
                <span className="block text-[0.82rem] text-fg-muted/90 print:text-neutral-700">
                  {item.summary}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Additional Hackathons & Competitions (excludes items already highlighted in Achievements) */}
      {remainingHackathons.length > 0 && (
        <section className="mt-7">
          <h2 className="font-mono text-[0.7rem] font-semibold tracking-[0.2em] text-accent uppercase print:text-black">
            Additional Hackathons &amp; Competitions
          </h2>
          <ul className="mt-3 space-y-2 text-[0.88rem] text-fg-muted print:text-neutral-800">
            {remainingHackathons.map((item) => (
              <li key={item.id}>
                <strong className="font-medium text-fg print:text-black">
                  {item.eventName}
                </strong>
                {item.date ? ` (${item.date})` : ''}
                {item.highlights && item.highlights.length > 0 && (
                  <span className="text-[0.82rem] text-fg-muted/90 print:text-neutral-700">
                    {' — '}
                    {item.highlights.join(' · ')}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Draft completion checklist (never printed) */}
      {showDraftChecklist && data.missingFields.length > 0 && (
        <aside className="mt-10 border-t border-white/[0.1] pt-5 print:hidden">
          <p className="font-mono text-[0.65rem] tracking-[0.18em] text-fg-muted uppercase">
            Resume Draft Checklist (Complete Before Exporting PDF)
          </p>
          <ul className="mt-2.5 space-y-1 font-mono text-[0.6875rem] leading-[1.55] text-fg-muted/80">
            {data.missingFields.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  )
}

export default ResumeView
