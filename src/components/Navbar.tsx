import { useEffect, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { NAV_ITEMS, SITE_CONFIG } from '../lib/site.ts'
import { scrollToSection } from '../lib/scroll.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('home')
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Track active section in view for accessible nav state.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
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
  }, [])

  // Close mobile drawer when resizing up to desktop breakpoint.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const mq = window.matchMedia('(min-width: 768px)')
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

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    setIsMenuOpen(false)
    scrollToSection(id)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        isScrolled || isMenuOpen
          ? 'border-b border-accent/12 bg-bg/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="layout-container flex h-18 items-center justify-between sm:h-20"
      >
        {/* Wordmark */}
        <a
          href="#home"
          onClick={(event) => handleNavClick(event, 'home')}
          className="group inline-flex items-center gap-2.5 font-mono text-xs font-medium tracking-[0.26em] text-fg uppercase transition-colors hover:text-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent sm:text-[0.8125rem]"
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_rgba(57,255,20,0.85)] transition-transform duration-300 group-hover:scale-125"
          />
          <span>{SITE_CONFIG.wordmark}</span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id

            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(event) => handleNavClick(event, item.id)}
                  className={`group relative inline-flex rounded-sm py-1 font-mono text-[0.75rem] tracking-[0.18em] uppercase transition-colors hover:text-fg focus-visible:text-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                    isActive ? 'text-fg' : 'text-fg-muted'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-accent transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-accent/20 bg-surface/60 text-fg transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
        >
          {isMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
        </button>
      </nav>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-accent/10 bg-bg/95 backdrop-blur-lg md:hidden"
          >
            <ul className="layout-container flex flex-col py-4">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id

                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={(event) => handleNavClick(event, item.id)}
                      className={`flex items-center justify-between border-b border-white/5 py-3.5 font-mono text-xs tracking-[0.22em] uppercase transition-colors last:border-b-0 hover:text-accent focus-visible:text-accent focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        isActive ? 'text-accent' : 'text-fg-muted'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={`h-px w-4 ${isActive ? 'bg-accent' : 'bg-accent/40'}`}
                      />
                    </a>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
