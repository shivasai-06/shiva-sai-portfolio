import { type MouseEvent } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { HackathonsSection } from '../sections/HackathonsSection.tsx'
import { getPublishedHackathons } from '../data/profile.ts'
import { PORTFOLIO_ROUTES, navigateToPath } from '../lib/features/routing.ts'

/**
 * Dedicated /hackathons Archive page reusing the single persistent Canvas and
 * canonical HackathonsSection component (zero duplicate data or Canvas).
 */
export function HackathonsPage() {
  const entries = getPublishedHackathons()
  const totalCount = String(entries.length).padStart(2, '0')
  const recognizedCount = String(entries.filter((e) => Boolean(e.result)).length).padStart(2, '0')
  const participationOnlyCount = String(
    entries.filter((e) => !e.result).length,
  ).padStart(2, '0')

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    navigateToPath(path)
  }

  return (
    <div className="relative z-10 flex min-h-dvh flex-col pt-24 sm:pt-28">
      {/* Restrained obsidian & deep-navy architectural grid, contrast scrim & cyan wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[#030504]/45"
      />
      <div
        aria-hidden="true"
        className="hf-grid-overlay pointer-events-none absolute inset-x-0 top-0 h-[36rem] opacity-65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(ellipse_62%_75%_at_18%_0%,rgba(0,217,255,0.085)_0%,transparent_68%)]"
      />

      {/* Refined top route introduction bar */}
      <div className="layout-container relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-5">
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={PORTFOLIO_ROUTES.home}
            onClick={(event) => handleLinkClick(event, PORTFOLIO_ROUTES.home)}
            className="hf-btn-ghost h-9 px-3.5 text-[0.6875rem] hover:border-[#00D9FF]/60 hover:bg-[#00D9FF]/[0.05] hover:text-[#00D9FF]"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </a>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-white/[0.14] sm:block"
          />
          <span className="hidden items-center gap-2 font-mono text-[0.65rem] tracking-[0.2em] text-fg-muted uppercase sm:inline-flex">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.75)]"
            />
            <span>Archive 02 / Hackathons</span>
          </span>
        </div>

        <a
          href={PORTFOLIO_ROUTES.achievements}
          onClick={(event) => handleLinkClick(event, PORTFOLIO_ROUTES.achievements)}
          className="hf-focus-ring group inline-flex items-center gap-1.5 rounded-[2px] font-mono text-[0.6875rem] tracking-[0.16em] text-accent uppercase transition-colors hover:text-white"
        >
          <span>Achievement Vault</span>
          <ArrowUpRight
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </a>
      </div>

      {/* Compact derived archive index bar */}
      <div className="layout-container relative z-10 pt-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-white/[0.08] pb-6 font-mono sm:max-w-[34rem] sm:grid-cols-3 sm:gap-8">
          <div>
            <dt className="text-[0.625rem] tracking-[0.18em] text-fg-muted uppercase">
              Total Entries
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-fg sm:text-[1.75rem]">
              {totalCount}
            </dd>
          </div>
          <div>
            <dt className="text-[0.625rem] tracking-[0.18em] text-fg-muted uppercase">
              Recognitions
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-accent sm:text-[1.75rem]">
              {recognizedCount}
            </dd>
          </div>
          <div>
            <dt className="text-[0.625rem] tracking-[0.18em] text-fg-muted uppercase">
              Participation
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-[#00D9FF] sm:text-[1.75rem]">
              {participationOnlyCount}
            </dd>
          </div>
        </dl>
      </div>

      {/* Main standalone archive */}
      <HackathonsSection standalone />
    </div>
  )
}

export default HackathonsPage
