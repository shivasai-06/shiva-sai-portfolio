import { useRef, useState } from 'react'
import { ExternalLink, Eye, FileCheck2 } from 'lucide-react'
import { CertificateViewerModal } from '../components/CertificateViewerModal.tsx'
import { useScrollAnimation } from '../hooks/useScrollAnimation.ts'
import {
  ACHIEVEMENTS_CONTENT,
  getPublishedAchievements,
  type AchievementEntryType,
} from '../data/profile.ts'

const TYPE_LABELS: Record<AchievementEntryType, string> = {
  milestone: 'Milestone',
  recognition: 'Recognition',
  leadership: 'Leadership Appointment',
  qualification: 'Qualification Milestone',
  certification: 'Certification',
}

export interface AchievementsSectionProps {
  /** Renders as standalone page centerpiece (uses semantic h1 and mount reveal). */
  standalone?: boolean
}

/**
 * Achievement Vault — Obsidian black + restrained Emerald architectural bands
 * with monumental typographic callouts, certificate-inspired registration
 * brackets, and verified credential descriptions (zero fake assets or trophies).
 */
export function AchievementsSection({
  standalone = false,
}: AchievementsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const entries = getPublishedAchievements()
  const [viewerImage, setViewerImage] = useState<{ label: string; url: string } | null>(null)

  useScrollAnimation(
    ({ gsap }) => {
      const headerTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: standalone
          ? undefined
          : {
              trigger: '[data-ach-header]',
              start: 'top 84%',
              once: true,
            },
      })

      headerTl
        .from('[data-ach-eyebrow]', {
          opacity: 0,
          y: 12,
          duration: 0.48,
        })
        .from(
          '[data-ach-heading]',
          {
            opacity: 0,
            y: 22,
            duration: 0.72,
            ease: 'expo.out',
          },
          0.08,
        )
        .from(
          '[data-ach-description]',
          {
            opacity: 0,
            y: 14,
            duration: 0.6,
          },
          0.16,
        )

      const bands = gsap.utils.toArray<HTMLElement>('[data-ach-band]')
      if (standalone) {
        gsap.from(bands, {
          opacity: 0,
          y: 22,
          duration: 0.68,
          stagger: 0.08,
          delay: 0.12,
          ease: 'power3.out',
        })
      } else {
        for (const band of bands) {
          gsap.from(band, {
            opacity: 0,
            y: 26,
            duration: 0.76,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: band,
              start: 'top 86%',
              once: true,
            },
          })
        }
      }
    },
    { scope: sectionRef, dependencies: [standalone] },
  )

  const HeadingTag = standalone ? 'h1' : 'h2'

  return (
    <section
      id="achievements"
      ref={sectionRef}
      aria-labelledby="achievements-heading"
      className={`relative w-full scroll-mt-20 overflow-x-clip bg-transparent ${
        standalone ? 'pt-8 pb-20 sm:pt-12 sm:pb-24 lg:pb-28' : 'py-24 sm:py-28 lg:py-36'
      }`}
    >
      {!standalone && (
        <div aria-hidden="true" className="hf-hairline-accent absolute inset-x-0 top-0" />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_46%,rgba(3,5,4,0.62)_0%,rgba(3,5,4,0.28)_66%,transparent_100%)]"
      />

      <div className="layout-container relative z-10">
        {/* Vault Header */}
        <div
          data-ach-header
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <div className="lg:col-span-6">
            <p data-ach-eyebrow className="hf-eyebrow text-accent">
              {ACHIEVEMENTS_CONTENT.eyebrow}
            </p>

            <HeadingTag
              id="achievements-heading"
              data-ach-heading
              className="mt-4 font-display text-[clamp(2.25rem,4.8vw,4rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-fg"
            >
              {ACHIEVEMENTS_CONTENT.heading}
              <span className="text-accent">.</span>
            </HeadingTag>
          </div>

          <p
            data-ach-description
            className="max-w-[36rem] text-[0.975rem] leading-[1.75] text-fg-muted lg:col-span-6 lg:pb-1 sm:text-[1.025rem]"
          >
            {ACHIEVEMENTS_CONTENT.description}
          </p>
        </div>

        {/* Monumental editorial vault bands */}
        {entries.length > 0 ? (
          <ol className="mt-14 border-t border-b border-white/[0.12] divide-y divide-white/[0.1] sm:mt-16">
            {entries.map((entry, idx) => {
              const numberLabel = String(idx + 1).padStart(2, '0')
              const isFeatured = Boolean(entry.featured)

              return (
                <li
                  key={entry.id}
                  data-ach-band
                  className="group relative overflow-hidden py-10 transition-colors duration-300 hover:bg-accent/[0.015] sm:py-12 lg:py-14"
                >
                  {/* Restrained emerald atmospheric accent */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                      isFeatured
                        ? 'opacity-80 group-hover:opacity-100 bg-[radial-gradient(ellipse_56%_68%_at_14%_50%,rgba(57,255,20,0.085)_0%,transparent_72%)]'
                        : 'opacity-45 group-hover:opacity-80 bg-[radial-gradient(ellipse_50%_62%_at_14%_50%,rgba(57,255,20,0.05)_0%,transparent_70%)]'
                    }`}
                  />

                  <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
                    {/* Left monumental typographic callout with architectural registration brackets */}
                    <div className="relative lg:col-span-5">
                      <div
                        className={`relative border-l-2 pl-6 sm:pl-8 ${
                          isFeatured
                            ? 'border-accent py-2'
                            : 'border-accent/55 py-1'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 right-0 hidden h-3 w-3 border-t border-r border-accent/35 lg:block"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-0 bottom-0 hidden h-3 w-3 border-r border-b border-accent/35 lg:block"
                        />

                        <p
                          className={`font-display leading-[0.95] font-semibold tracking-[-0.04em] ${
                            isFeatured
                              ? 'text-[clamp(2.85rem,6.2vw,4.9rem)] text-accent'
                              : 'text-[clamp(2.2rem,4.5vw,3.45rem)] text-fg'
                          }`}
                        >
                          {entry.calloutValue}
                        </p>
                        <p className="mt-2.5 font-mono text-[0.72rem] tracking-[0.2em] text-fg/82 uppercase">
                          {entry.calloutLabel}
                        </p>
                      </div>
                    </div>

                    {/* Right editorial narrative & verified credential records */}
                    <div className="min-w-0 lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-[0.72rem] tracking-[0.2em] text-accent">
                          {numberLabel}
                        </span>
                        <span aria-hidden="true" className="h-px w-6 bg-white/20" />
                        <span className="font-mono text-[0.6875rem] font-medium tracking-[0.2em] text-fg-muted uppercase">
                          {TYPE_LABELS[entry.type]}
                        </span>
                        {isFeatured && (
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-accent/35 bg-accent/[0.06] px-2.5 py-0.5 font-mono text-[0.625rem] font-medium tracking-[0.16em] text-accent uppercase">
                            <span className="hf-status-dot" aria-hidden="true" />
                            <span>Key Milestone</span>
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 font-display text-[clamp(1.5rem,2.6vw,2.15rem)] leading-[1.15] font-semibold tracking-[-0.022em] text-fg">
                        {entry.title}
                      </h3>

                      {(entry.organization || entry.dateRange || entry.location) && (
                        <p className="mt-1.5 font-mono text-[0.72rem] tracking-[0.14em] text-fg-muted uppercase">
                          {[entry.organization, entry.dateRange, entry.location]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}

                      <p className="mt-3.5 max-w-[38rem] text-[0.95rem] leading-[1.72] text-fg-muted">
                        {entry.summary}
                      </p>

                      {entry.highlights.length > 0 && (
                        <ul className="mt-4 space-y-1.5 text-[0.9rem] leading-[1.6] text-fg-secondary">
                          {entry.highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-2.5 h-px w-3 shrink-0 bg-accent/70"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Verified certificate descriptions (no fake certificate images) */}
                      {entry.certificates.length > 0 && (
                        <div className="mt-6 border-t border-white/[0.08] pt-5">
                          <p className="mb-3 font-mono text-[0.625rem] tracking-[0.22em] text-fg-muted uppercase">
                            Verified Certificate Records
                          </p>
                          <ul
                            aria-label={`${entry.title} verified certificates`}
                            className="flex flex-wrap gap-x-6 gap-y-2.5"
                          >
                            {entry.certificates.map((cert) => (
                              <li
                                key={cert}
                                className="inline-flex items-center gap-2 font-mono text-[0.75rem] tracking-[0.04em] text-fg/92"
                              >
                                <FileCheck2
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 shrink-0 text-accent"
                                />
                                <span>{cert}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Genuine certificate viewer actions (PDFs open new tab; PNG opens lightbox) */}
                      {entry.certificateAssets && entry.certificateAssets.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2.5">
                          {entry.certificateAssets.map((asset) =>
                            asset.kind === 'pdf' ? (
                              <a
                                key={asset.url}
                                href={asset.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`View ${entry.title} — ${asset.label} (opens in a new tab)`}
                                className="hf-focus-ring inline-flex min-h-9 items-center gap-2 rounded-[2px] border border-accent/35 bg-accent/[0.05] px-3.5 py-1.5 font-mono text-[0.65rem] font-medium tracking-[0.14em] text-accent uppercase transition-colors hover:border-accent hover:bg-accent hover:text-[#030504]"
                              >
                                <ExternalLink aria-hidden="true" className="h-3 w-3 shrink-0" />
                                <span>View: {asset.label}</span>
                              </a>
                            ) : (
                              <button
                                key={asset.url}
                                type="button"
                                onClick={() =>
                                  setViewerImage({
                                    label: `${entry.title} — ${asset.label}`,
                                    url: asset.url,
                                  })
                                }
                                className="hf-focus-ring inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[2px] border border-white/[0.18] bg-white/[0.03] px-3.5 py-1.5 font-mono text-[0.65rem] font-medium tracking-[0.14em] text-fg uppercase transition-colors hover:border-accent/65 hover:text-accent"
                              >
                                <Eye aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                                <span>View: {asset.label}</span>
                              </button>
                            ),
                          )}
                        </div>
                      )}

                      {entry.url && (
                        <a
                          href={entry.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hf-focus-ring mt-5 inline-flex items-center gap-1.5 rounded-[2px] font-mono text-[0.7rem] tracking-[0.14em] text-accent uppercase hover:underline"
                        >
                          <span>View Reference</span>
                          <ExternalLink aria-hidden="true" className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        ) : (
          <div className="mt-14 border-t border-b border-white/[0.12] py-12">
            <p className="font-mono text-[0.7rem] tracking-[0.2em] text-accent/90 uppercase">
              {ACHIEVEMENTS_CONTENT.emptyHeading}
            </p>
            <p className="mt-3 max-w-[40rem] text-[0.95rem] leading-[1.7] text-fg-muted">
              {ACHIEVEMENTS_CONTENT.emptyDescription}
            </p>
          </div>
        )}
      </div>

      <CertificateViewerModal
        image={viewerImage}
        onClose={() => setViewerImage(null)}
      />
    </section>
  )
}

export default AchievementsSection
