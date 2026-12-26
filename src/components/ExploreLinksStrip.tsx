import { type MouseEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { getPublishedAchievements, getPublishedHackathons } from '../data/profile.ts'
import { PORTFOLIO_ROUTES, navigateToPath } from '../lib/features/routing.ts'

/**
 * Intentional editorial navigation strip on the main portfolio linking out to
 * the dedicated /achievements and /hackathons pages — NOT ordinary cards.
 */
export function ExploreLinksStrip() {
  const achievementCount = String(getPublishedAchievements().length).padStart(2, '0')
  const hackathonCount = String(getPublishedHackathons().length).padStart(2, '0')

  const handleNavigate = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    navigateToPath(path)
  }

  return (
    <section
      aria-label="Dedicated highlights and participation pages"
      className="relative w-full overflow-x-clip bg-transparent py-14 sm:py-20"
    >
      <div className="layout-container relative z-10">
        <p className="mb-5 font-mono text-[0.65rem] font-medium tracking-[0.26em] text-fg-muted uppercase">
          Explore Dedicated Pages
        </p>

        <nav
          aria-label="Achievements and Hackathons pages"
          className="border-t border-b border-white/[0.12] divide-y divide-white/[0.1] md:grid md:grid-cols-2 md:divide-x md:divide-y-0"
        >
          {/* Achievements CTA */}
          <a
            href={PORTFOLIO_ROUTES.achievements}
            onClick={(event) => handleNavigate(event, PORTFOLIO_ROUTES.achievements)}
            className="group relative flex items-center justify-between gap-6 py-8 pr-2 transition-colors duration-300 md:pr-10 md:py-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out group-hover:scale-x-100"
            />
            <div className="min-w-0">
              <span className="block font-mono text-[0.6875rem] tracking-[0.2em] text-accent uppercase">
                {achievementCount} Verified Milestones
              </span>
              <span className="mt-2 block font-display text-[clamp(1.5rem,2.6vw,2.15rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-fg transition-colors duration-300 group-hover:text-white">
                Achievements
              </span>
            </div>
            <span
              aria-hidden="true"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-accent/30 bg-accent/[0.05] text-accent transition-[background-color,border-color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-accent group-hover:bg-accent group-hover:text-[#030504]"
            >
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </a>

          {/* Hackathons & Competitions CTA */}
          <a
            href={PORTFOLIO_ROUTES.hackathons}
            onClick={(event) => handleNavigate(event, PORTFOLIO_ROUTES.hackathons)}
            className="group relative flex items-center justify-between gap-6 py-8 transition-colors duration-300 md:pl-10 md:py-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00D9FF]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#00D9FF] transition-transform duration-500 ease-out group-hover:scale-x-100"
            />
            <div className="min-w-0">
              <span className="block font-mono text-[0.6875rem] tracking-[0.2em] text-[#00D9FF] uppercase">
                {hackathonCount} Participation Records
              </span>
              <span className="mt-2 block font-display text-[clamp(1.5rem,2.6vw,2.15rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-fg transition-colors duration-300 group-hover:text-white">
                Hackathons &amp; Competitions
              </span>
            </div>
            <span
              aria-hidden="true"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#00D9FF]/30 bg-[#00D9FF]/[0.05] text-[#00D9FF] transition-[background-color,border-color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#00D9FF] group-hover:bg-[#00D9FF] group-hover:text-[#030504]"
            >
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </a>
        </nav>
      </div>
    </section>
  )
}

export default ExploreLinksStrip
