import { useMemo, useRef, useState } from 'react'
import { ExternalLink, Eye, FileCheck2 } from 'lucide-react'
import { CertificateViewerModal } from '../components/CertificateViewerModal.tsx'
import { useScrollAnimation } from '../hooks/useScrollAnimation.ts'
import { HACKATHONS_CONTENT, getPublishedHackathons } from '../data/profile.ts'

type ArchiveFilter = 'all' | 'recognized' | 'participation'

export interface HackathonsSectionProps {
  /** Renders as standalone page centerpiece (uses semantic h1 and mount reveal). */
  standalone?: boolean
}

/**
 * Hackathon Archive — Obsidian & deep-navy editorial timeline with Cyan event
 * metadata, Emerald/Violet recognition differentiation, and lightweight filtering.
 * Renders every verified record exactly once with zero invented details.
 */
export function HackathonsSection({
  standalone = false,
}: HackathonsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const published = useMemo(() => getPublishedHackathons(), [])
  const [filter, setFilter] = useState<ArchiveFilter>('all')
  const [viewerImage, setViewerImage] = useState<{ label: string; url: string } | null>(null)

  const recognizedCount = useMemo(
    () => published.filter((entry) => Boolean(entry.result)).length,
    [published],
  )
  const participationCount = published.length - recognizedCount

  const visibleEntries = useMemo(() => {
    if (filter === 'recognized') {
      return published.filter((entry) => Boolean(entry.result))
    }
    if (filter === 'participation') {
      return published.filter((entry) => !entry.result)
    }
    return published
  }, [filter, published])

  useScrollAnimation(
    ({ gsap }) => {
      gsap.from('[data-hack-header]', {
        opacity: 0,
        y: 20,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: standalone
          ? undefined
          : {
              trigger: sectionRef.current,
              start: 'top 84%',
              once: true,
            },
      })

      gsap.from('[data-hack-item]', {
        opacity: 0,
        y: 18,
        duration: 0.62,
        stagger: 0.05,
        delay: standalone ? 0.1 : 0,
        ease: 'power3.out',
        scrollTrigger: standalone
          ? undefined
          : {
              trigger: '[data-hack-timeline]',
              start: 'top 84%',
              once: true,
            },
      })
    },
    { scope: sectionRef, dependencies: [standalone] },
  )

  const HeadingTag = standalone ? 'h1' : 'h2'

  return (
    <section
      id="hackathons"
      ref={sectionRef}
      aria-labelledby="hackathons-heading"
      className={`relative w-full scroll-mt-20 overflow-x-clip bg-transparent ${
        standalone ? 'pt-8 pb-20 sm:pt-12 sm:pb-24 lg:pb-28' : 'py-20 sm:py-24 lg:py-28'
      }`}
    >
      {!standalone && (
        <div aria-hidden="true" className="hf-hairline absolute inset-x-0 top-0" />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_74%_62%_at_50%_46%,rgba(4,7,13,0.62)_0%,rgba(4,7,13,0.24)_66%,transparent_100%)]"
      />

      <div className="layout-container relative z-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
            <p
              data-hack-header
              className="hf-eyebrow text-[#00D9FF]"
            >
              {HACKATHONS_CONTENT.eyebrow}
            </p>

            <HeadingTag
              id="hackathons-heading"
              data-hack-header
              className="mt-4 font-display text-[clamp(2.15rem,4.2vw,3.4rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-fg"
            >
              {HACKATHONS_CONTENT.heading}
              <span className="text-[#00D9FF]">.</span>
            </HeadingTag>

            <p
              data-hack-header
              className="mt-4 max-w-[26rem] text-[0.95rem] leading-[1.7] text-fg-muted"
            >
              {HACKATHONS_CONTENT.description}
            </p>

            {/* Clean archive filter rail distinguishing recognition from participation */}
            {published.length > 0 && (
              <div
                data-hack-header
                role="group"
                aria-label="Filter hackathon archive"
                className="mt-7 flex flex-wrap gap-2"
              >
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  aria-pressed={filter === 'all'}
                  className={`hf-focus-ring cursor-pointer rounded-[2px] border px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.14em] uppercase transition-colors ${
                    filter === 'all'
                      ? 'border-[#00D9FF] bg-[#00D9FF]/12 text-[#00D9FF]'
                      : 'border-white/[0.12] text-fg-muted hover:border-white/35 hover:text-fg'
                  }`}
                >
                  All ({published.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('recognized')}
                  aria-pressed={filter === 'recognized'}
                  className={`hf-focus-ring cursor-pointer rounded-[2px] border px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.14em] uppercase transition-colors ${
                    filter === 'recognized'
                      ? 'border-accent bg-accent/12 text-accent'
                      : 'border-white/[0.12] text-fg-muted hover:border-white/35 hover:text-fg'
                  }`}
                >
                  Recognitions ({recognizedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('participation')}
                  aria-pressed={filter === 'participation'}
                  className={`hf-focus-ring cursor-pointer rounded-[2px] border px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.14em] uppercase transition-colors ${
                    filter === 'participation'
                      ? 'border-[#C084FC] bg-[#A855F7]/14 text-[#C084FC]'
                      : 'border-white/[0.12] text-fg-muted hover:border-white/35 hover:text-fg'
                  }`}
                >
                  Participation ({participationCount})
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-8">
            <div
              data-hack-timeline
              className="border-t border-b border-white/[0.12]"
            >
              {visibleEntries.length > 0 ? (
                <ol className="divide-y divide-white/[0.08]">
                  {visibleEntries.map((entry) => {
                    const originalIndex = published.findIndex((p) => p.id === entry.id)
                    const numberLabel = String(originalIndex + 1).padStart(2, '0')
                    const metaLine = [entry.organizer, entry.date, entry.role]
                      .filter(Boolean)
                      .join(' · ')
                    const hasRecognition = Boolean(entry.result)

                    return (
                      <li
                        key={entry.id}
                        data-hack-item
                        className="group relative grid grid-cols-1 gap-4 py-6 transition-colors duration-300 hover:bg-[#00D9FF]/[0.018] sm:grid-cols-12 sm:gap-6 sm:py-7"
                      >
                        {/* Left archive index rail */}
                        <div className="flex items-center gap-3 sm:col-span-2 sm:items-start sm:pt-1">
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              hasRecognition
                                ? 'bg-accent shadow-[0_0_8px_rgba(57,255,20,0.72)]'
                                : 'bg-[#00D9FF]/55'
                            }`}
                          />
                          <span
                            className={`font-mono text-[0.72rem] tracking-[0.2em] ${
                              hasRecognition ? 'text-accent' : 'text-[#00D9FF]/85'
                            }`}
                          >
                            {numberLabel}
                          </span>
                        </div>

                        {/* Right archive record */}
                        <div className="min-w-0 sm:col-span-10">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-fg sm:text-[1.225rem]">
                              {entry.eventName}
                            </h3>

                            {entry.result ? (
                              <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-accent/35 bg-accent/[0.06] px-2.5 py-1 font-mono text-[0.65rem] font-medium tracking-[0.14em] text-accent uppercase">
                                <span className="hf-status-dot" aria-hidden="true" />
                                <span>{entry.result}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-[2px] border border-[#00D9FF]/22 bg-[#00D9FF]/[0.04] px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.14em] text-[#00D9FF]/90 uppercase">
                                Participation
                              </span>
                            )}
                          </div>

                          {metaLine && (
                            <p className="mt-1 font-mono text-[0.72rem] tracking-[0.12em] text-fg-muted uppercase">
                              {metaLine}
                            </p>
                          )}

                          {entry.highlights && entry.highlights.length > 0 && (
                            <ul className="mt-3 space-y-1.5 text-[0.9rem] leading-[1.6] text-fg-secondary">
                              {entry.highlights.map((item) => (
                                <li key={item} className="flex items-start gap-2.5">
                                  <FileCheck2
                                    aria-hidden="true"
                                    className={`mt-1 h-3.5 w-3.5 shrink-0 ${
                                      hasRecognition ? 'text-accent/85' : 'text-[#00D9FF]/75'
                                    }`}
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {entry.problemStatement && (
                            <p className="mt-3 text-[0.92rem] leading-[1.65] text-fg-muted">
                              <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-fg/80 uppercase">
                                Problem:{' '}
                              </span>
                              {entry.problemStatement}
                            </p>
                          )}

                          {entry.solution && (
                            <p className="mt-2 text-[0.92rem] leading-[1.65] text-fg-muted">
                              <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-fg/80 uppercase">
                                Solution:{' '}
                              </span>
                              {entry.solution}
                            </p>
                          )}

                          {/* Genuine certificate viewer actions */}
                          {entry.certificateAssets && entry.certificateAssets.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {entry.certificateAssets.map((asset) =>
                                asset.kind === 'pdf' ? (
                                  <a
                                    key={asset.url}
                                    href={asset.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`View ${entry.eventName} — ${asset.label} (opens in a new tab)`}
                                    className={`hf-focus-ring inline-flex min-h-8 items-center gap-1.5 rounded-[2px] border px-3 py-1 font-mono text-[0.625rem] font-medium tracking-[0.14em] uppercase transition-colors ${
                                      hasRecognition
                                        ? 'border-accent/35 bg-accent/[0.05] text-accent hover:border-accent hover:bg-accent hover:text-[#030504]'
                                        : 'border-[#00D9FF]/30 bg-[#00D9FF]/[0.04] text-[#00D9FF] hover:border-[#00D9FF] hover:bg-[#00D9FF] hover:text-[#030504]'
                                    }`}
                                  >
                                    <ExternalLink aria-hidden="true" className="h-3 w-3 shrink-0" />
                                    <span>View Certificate</span>
                                  </a>
                                ) : (
                                  <button
                                    key={asset.url}
                                    type="button"
                                    onClick={() =>
                                      setViewerImage({
                                        label: `${entry.eventName} — ${asset.label}`,
                                        url: asset.url,
                                      })
                                    }
                                    className="hf-focus-ring inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border border-white/[0.18] bg-white/[0.03] px-3 py-1 font-mono text-[0.625rem] font-medium tracking-[0.14em] text-fg uppercase transition-colors hover:border-[#00D9FF]/70 hover:text-[#00D9FF]"
                                  >
                                    <Eye aria-hidden="true" className="h-3 w-3 shrink-0" />
                                    <span>View Image</span>
                                  </button>
                                ),
                              )}
                            </div>
                          )}

                          {(entry.technologies.length > 0 || entry.projectUrl) && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                              {entry.technologies.length > 0 && (
                                <p className="font-mono text-[0.72rem] tracking-[0.04em] text-fg/80">
                                  {entry.technologies.join(' · ')}
                                </p>
                              )}
                              {entry.projectUrl && (
                                <a
                                  href={entry.projectUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hf-focus-ring inline-flex items-center gap-1.5 rounded-[2px] font-mono text-[0.7rem] tracking-[0.14em] text-[#00D9FF] uppercase hover:underline"
                                >
                                  <span>View Entry</span>
                                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ol>
              ) : (
                <div className="py-10 sm:py-12">
                  <p className="font-mono text-[0.7rem] tracking-[0.2em] text-[#00D9FF]/90 uppercase">
                    Participation Track • Entries Pending Verification
                  </p>
                  <p className="mt-3 max-w-[40rem] text-[0.95rem] leading-[1.7] text-fg-muted">
                    {HACKATHONS_CONTENT.pendingNote}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <CertificateViewerModal
        image={viewerImage}
        onClose={() => setViewerImage(null)}
      />
    </section>
  )
}

export default HackathonsSection
