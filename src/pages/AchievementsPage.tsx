import { type MouseEvent } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { AchievementsSection } from '../sections/AchievementsSection.tsx'
import { getPublishedAchievements } from '../data/profile.ts'
import { PORTFOLIO_ROUTES, navigateToPath } from '../lib/features/routing.ts'

/**
 * Dedicated /achievements Vault page reusing the single persistent Canvas and
 * canonical AchievementsSection component (zero duplicate data or Canvas).
 */
export function AchievementsPage() {
  const entries = getPublishedAchievements()
  const totalCount = String(entries.length).padStart(2, '0')
  const featuredCount = String(entries.filter((e) => e.featured).length).padStart(2, '0')
  const certificateCount = String(
    entries.reduce((sum, e) => sum + e.certificates.length, 0),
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
      {/* Restrained obsidian architectural grid, dark contrast scrim & emerald header wash */}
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
        className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(ellipse_62%_75%_at_18%_0%,rgba(57,255,20,0.08)_0%,transparent_68%)]"
      />

      {/* Refined top route introduction bar */}
      <div className="layout-container relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-5">
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={PORTFOLIO_ROUTES.home}
            onClick={(event) => handleLinkClick(event, PORTFOLIO_ROUTES.home)}
            className="hf-btn-ghost h-9 px-3.5 text-[0.6875rem]"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </a>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-white/[0.14] sm:block"
          />
          <span className="hidden items-center gap-2 font-mono text-[0.65rem] tracking-[0.2em] text-fg-muted uppercase sm:inline-flex">
            <span className="hf-status-dot" aria-hidden="true" />
            <span>Vault 01 / Achievements</span>
          </span>
        </div>

        <a
          href={PORTFOLIO_ROUTES.hackathons}
          onClick={(event) => handleLinkClick(event, PORTFOLIO_ROUTES.hackathons)}
          className="hf-focus-ring group inline-flex items-center gap-1.5 rounded-[2px] font-mono text-[0.6875rem] tracking-[0.16em] text-[#00D9FF] uppercase transition-colors hover:text-white"
        >
          <span>Hackathon Archive</span>
          <ArrowUpRight
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </a>
      </div>

      {/* Compact derived vault index bar */}
      <div className="layout-container relative z-10 pt-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-white/[0.08] pb-6 font-mono sm:max-w-[34rem] sm:grid-cols-3 sm:gap-8">
          <div>
            <dt className="text-[0.625rem] tracking-[0.18em] text-fg-muted uppercase">
              Highlights
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-fg sm:text-[1.75rem]">
              {totalCount}
            </dd>
          </div>
          <div>
            <dt className="text-[0.625rem] tracking-[0.18em] text-fg-muted uppercase">
              Featured
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-accent sm:text-[1.75rem]">
              {featuredCount}
            </dd>
          </div>
          <div>
            <dt className="text-[0.625rem] tracking-[0.18em] text-fg-muted uppercase">
              Certificates
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-fg sm:text-[1.75rem]">
              {certificateCount}
            </dd>
          </div>
        </dl>
      </div>

      {/* Main standalone showcase */}
      <AchievementsSection standalone />
    </div>
  )
}

export default AchievementsPage
