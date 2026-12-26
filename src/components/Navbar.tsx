import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, Search, X } from 'lucide-react'
import { NAV_ITEMS, ROUTE_NAV_ITEMS, SITE_CONFIG } from '../lib/site.ts'
import {
  PORTFOLIO_ROUTES,
  navigateToPath,
  type AppRoute,
} from '../lib/features/routing.ts'
import { FRAMER_EASE, FRAMER_TRANSITION } from '../lib/motion.ts'
import { scrollToSection } from '../lib/scroll.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

export interface NavbarProps {
  currentRoute: AppRoute
  onOpenCommandCenter: () => void
}

function getRouteStatusCode(route: AppRoute): string {
  if (route === '/achievements') return '01 ACH'
  if (route === '/hackathons') return '02 HCK'
  if (route === '/projects/cybershadow') return 'CS 01'
  if (route === '/projects/eventpilot-ai') return 'CS 02'
  if (route === '/projects/dsseduai') return 'CS 03'
  return 'INDEX'
}

function getRouteAccentColor(route: AppRoute): string {
  if (route === '/hackathons' || route === '/projects/eventpilot-ai') return '#00D9FF'
  if (route === '/projects/dsseduai') return '#A855F7'
  return '#39FF14'
}

function detectMacPlatform(): boolean {
  if (typeof navigator === 'undefined') {
    return false
  }
  return /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)
}

export function Navbar({ currentRoute, onOpenCommandCenter }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('home')
  const [isMac] = useState<boolean>(() => detectMacPlatform())
  const progressBarRef = useRef<HTMLSpanElement>(null)
  const reducedMotion = useReducedMotion()

  const shortcutLabel = isMac ? '⌘ K' : 'Ctrl K'

  const isHomeRoute = currentRoute === PORTFOLIO_ROUTES.home

  // Update scrolled chrome + 1px scroll progress rule directly via ref (zero re-renders).
  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }
    const handleScroll = () => {
      const scrollY = window.scrollY
      setIsScrolled(scrollY > 24)
      if (progressBarRef.current) {
        const maxScroll = Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1,
        )
        const ratio = Math.min(Math.max(scrollY / maxScroll, 0), 1)
        progressBarRef.current.style.transform = `scaleX(${ratio})`
      }
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [currentRoute])

  // Track active main-portfolio section when on '/'.
  useEffect(() => {
    if (!isHomeRoute || typeof IntersectionObserver === 'undefined') {
      return
    }
    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    )
    if (elements.length === 0) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        const top = visible[0]
        if (top?.target.id) {
          setActiveSection(top.target.id)
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0, 0.1, 0.25, 0.5] },
    )

    for (const el of elements) {
      observer.observe(el)
    }

    return () => {
      observer.disconnect()
    }
  }, [isHomeRoute])

  // Close mobile/tablet drawer when resizing up to desktop breakpoint.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const mq = window.matchMedia('(min-width: 1024px)')
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false)
      }
    }
    mq.addEventListener('change', handleMediaChange)
    return () => {
      mq.removeEventListener('change', handleMediaChange)
    }
  }, [])

  useEffect(() => {
    if (!isMenuOpen) {
      return
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  const handleSectionClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    setIsMenuOpen(false)
    if (isHomeRoute) {
      scrollToSection(id)
    } else {
      navigateToPath(`/#${id}`)
    }
  }

  const handleRouteClick = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    setIsMenuOpen(false)
    navigateToPath(path)
  }

  const solidChrome = isScrolled || isMenuOpen || !isHomeRoute

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        solidChrome
          ? 'border-b border-white/[0.09] bg-[#030504]/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      {/* Subtle 1px scroll-progress datum along navbar base */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden"
      >
        <span
          ref={progressBarRef}
          style={{
            transform: 'scaleX(0)',
            backgroundColor: getRouteAccentColor(currentRoute),
          }}
          className="block h-full w-full origin-left opacity-70"
        />
      </span>

      <nav
        aria-label="Primary navigation"
        className="layout-container flex h-18 items-center justify-between gap-4 sm:h-20"
      >
        {/* Wordmark + compact architectural status readout */}
        <div className="flex shrink-0 items-center gap-3.5">
          <a
            href="/"
            onClick={(event) => handleSectionClick(event, 'home')}
            className="hf-focus-ring group inline-flex items-center gap-2.5 rounded-[2px] font-mono text-xs font-medium tracking-[0.26em] text-fg uppercase transition-colors hover:text-accent sm:text-[0.8125rem]"
          >
            <span
              aria-hidden="true"
              style={{
                backgroundColor: getRouteAccentColor(currentRoute),
                boxShadow: `0 0 9px ${getRouteAccentColor(currentRoute)}`,
              }}
              className="h-1.5 w-1.5 rounded-full transition-transform duration-300 group-hover:scale-125"
            />
            <span>{SITE_CONFIG.wordmark}</span>
          </a>

          <span
            aria-hidden="true"
            className="hidden h-3 w-px bg-white/[0.14] xl:block"
          />
          <span
            aria-hidden="true"
            className="hidden font-mono text-[0.6rem] tracking-[0.2em] text-fg-muted/80 uppercase xl:block"
          >
            {getRouteStatusCode(currentRoute)}
          </span>
        </div>

        {/* Desktop links: focused main anchors + architectural divider + dedicated page actions */}
        <div className="hidden items-center gap-5 lg:flex xl:gap-7">
          <ul className="flex items-center gap-4 xl:gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = isHomeRoute && activeSection === item.id

              return (
                <li key={item.id}>
                  <a
                    href={`/${item.href}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => handleSectionClick(event, item.id)}
                    className={`hf-nav-link hf-focus-ring rounded-[2px] xl:text-[0.72rem] xl:tracking-[0.17em] ${
                      isActive ? 'text-fg' : 'text-fg-muted'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId={reducedMotion ? undefined : 'hf-nav-active-rule'}
                        transition={
                          reducedMotion ? FRAMER_TRANSITION.reduced : FRAMER_TRANSITION.panel
                        }
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-px bg-accent shadow-[0_0_8px_rgba(57,255,20,0.55)]"
                      />
                    )}
                  </a>
                </li>
              )
            })}
          </ul>

          <span aria-hidden="true" className="h-4 w-px bg-white/[0.14]" />

          <ul className="flex items-center gap-2.5 xl:gap-3.5">
            {ROUTE_NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.href
              const isHackathons = item.href === PORTFOLIO_ROUTES.hackathons
              const ariaLabel = isHackathons
                ? 'Hackathons and Competitions page'
                : 'Achievements and Milestones page'

              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-label={ariaLabel}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(event) => handleRouteClick(event, item.href)}
                    className={`group relative inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 font-mono text-[0.65rem] font-medium tracking-[0.14em] uppercase transition-[border-color,color,background-color] duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 xl:text-[0.6875rem] ${
                      isHackathons
                        ? isActive
                          ? 'border-[#00D9FF] bg-[#00D9FF]/12 text-[#00D9FF] focus-visible:outline-[#00D9FF]'
                          : 'border-[#00D9FF]/30 bg-[#00D9FF]/[0.03] text-fg hover:border-[#00D9FF]/80 hover:bg-[#00D9FF]/[0.07] hover:text-[#00D9FF] focus-visible:outline-[#00D9FF]'
                        : isActive
                          ? 'border-accent bg-accent/12 text-accent focus-visible:outline-accent'
                          : 'border-accent/30 bg-accent/[0.03] text-fg hover:border-accent/80 hover:bg-accent/[0.07] hover:text-accent focus-visible:outline-accent'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </li>
              )
            })}
          </ul>

          {/* Desktop Command Center trigger */}
          <button
            type="button"
            onClick={onOpenCommandCenter}
            aria-label={`Open command center (${shortcutLabel})`}
            className="hf-focus-ring inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-white/[0.14] bg-white/[0.02] px-2.5 py-1.5 font-mono text-[0.625rem] tracking-[0.12em] text-fg-muted uppercase transition-colors hover:border-accent/55 hover:text-fg"
          >
            <Search aria-hidden="true" className="h-3.5 w-3.5 text-accent/80" />
            <span className="hidden xl:inline">{shortcutLabel}</span>
          </button>
        </div>

        {/* Mobile / tablet controls: Command Center + menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => {
              setIsMenuOpen(false)
              onOpenCommandCenter()
            }}
            aria-label="Open command center"
            className="hf-focus-ring inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] border border-white/[0.14] bg-[#070b0f]/80 text-fg-muted transition-colors hover:border-accent/60 hover:text-accent"
          >
            <Search aria-hidden="true" className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="hf-focus-ring inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] border border-white/[0.14] bg-[#070b0f]/80 text-fg transition-colors hover:border-accent/60 hover:text-accent"
          >
            {isMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </nav>

      {/* Mobile / tablet architectural navigation drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }
            }
            transition={
              reducedMotion
                ? FRAMER_TRANSITION.reduced
                : { duration: 0.28, ease: FRAMER_EASE.architectural }
            }
            className="border-t border-white/[0.08] bg-[#030504]/95 backdrop-blur-lg lg:hidden"
          >
            <div className="layout-container py-5">
              <p className="mb-2 font-mono text-[0.625rem] tracking-[0.22em] text-fg-muted/80 uppercase">
                Main Portfolio
              </p>
              <ul className="flex flex-col border-t border-white/[0.08]">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = isHomeRoute && activeSection === item.id

                  return (
                    <li key={item.id}>
                      <a
                        href={`/${item.href}`}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={(event) => handleSectionClick(event, item.id)}
                        className={`hf-focus-ring flex min-h-12 items-center justify-between border-b border-white/[0.06] font-mono text-xs tracking-[0.2em] uppercase transition-colors hover:text-accent ${
                          isActive ? 'text-accent' : 'text-fg-secondary'
                        }`}
                      >
                        <span className="inline-flex items-center gap-3.5">
                          <span className="text-[0.625rem] text-fg-muted/75">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={`h-px transition-all duration-200 ${
                            isActive ? 'w-6 bg-accent' : 'w-3 bg-white/25'
                          }`}
                        />
                      </a>
                    </li>
                  )
                })}
              </ul>

              <p className="mt-6 mb-2.5 font-mono text-[0.625rem] tracking-[0.22em] text-fg-muted/80 uppercase">
                Dedicated Pages
              </p>
              <ul className="grid grid-cols-1 gap-2.5 pb-1 sm:grid-cols-2">
                {ROUTE_NAV_ITEMS.map((item) => {
                  const isActive = currentRoute === item.href
                  const isHackathons = item.href === PORTFOLIO_ROUTES.hackathons
                  const displayLabel = isHackathons
                    ? 'Hackathons & Competitions'
                    : 'Achievements'

                  return (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={(event) => handleRouteClick(event, item.href)}
                        className={`flex min-h-12 items-center justify-between rounded-[2px] border px-4 py-3 font-mono text-[0.72rem] font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 ${
                          isHackathons
                            ? isActive
                              ? 'border-[#00D9FF] bg-[#00D9FF]/12 text-[#00D9FF] focus-visible:outline-[#00D9FF]'
                              : 'border-[#00D9FF]/30 bg-[#00D9FF]/[0.04] text-fg hover:border-[#00D9FF] focus-visible:outline-[#00D9FF]'
                            : isActive
                              ? 'border-accent bg-accent/12 text-accent focus-visible:outline-accent'
                              : 'border-accent/30 bg-accent/[0.04] text-fg hover:border-accent focus-visible:outline-accent'
                        }`}
                      >
                        <span>{displayLabel}</span>
                        <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
