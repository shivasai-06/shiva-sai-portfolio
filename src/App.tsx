import { lazy, Suspense, useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { LoadingScreen } from './components/animations/LoadingScreen.tsx'
import { PageTransition } from './components/animations/PageTransition.tsx'
import { CommandCenter } from './components/CommandCenter.tsx'
import { DeveloperTerminal } from './components/DeveloperTerminal.tsx'
import { ExploreLinksStrip } from './components/ExploreLinksStrip.tsx'
import { Navbar } from './components/Navbar.tsx'
import { HeroSection } from './sections/HeroSection.tsx'
import { AboutSection } from './sections/AboutSection.tsx'
import { SkillsSection } from './sections/SkillsSection.tsx'
import { EducationSection } from './sections/EducationSection.tsx'
import { ProjectsSection } from './sections/ProjectsSection.tsx'
import { ContactSection } from './sections/ContactSection.tsx'
import { ClosingQuoteSection } from './sections/ClosingQuoteSection.tsx'
import { AchievementsPage } from './pages/AchievementsPage.tsx'
import { HackathonsPage } from './pages/HackathonsPage.tsx'
import { ProjectCaseStudyPage } from './pages/ProjectCaseStudyPage.tsx'
import { isPublicCaseStudySlug } from './data/caseStudies.ts'
import { useReducedMotion } from './hooks/useReducedMotion.ts'
import {
  PORTFOLIO_ROUTES,
  getRouteTitle,
  navigateToPath,
  parseCaseStudySlug,
  resolveAppRoute,
  type AppRoute,
} from './lib/features/routing.ts'
import { ScrollTrigger, refreshScrollTrigger } from './lib/gsap.ts'
import { FORMATION_LABELS } from './lib/particleShapes.ts'
import {
  DEFAULT_CHAPTER_STOPS,
  createInitialSceneState,
  measureChapterStops,
  type SceneState,
} from './lib/sceneState.ts'
import { scrollToSection } from './lib/scroll.ts'
import { CONTACT_CONTENT, SITE_CONFIG } from './lib/site.ts'

const PortfolioCanvas = lazy(() => import('./components/3d/PortfolioCanvas.tsx'))

const IDENTITY_INDEX = 1
const IDENTITY_HOLD_MS = 10500
const OTHER_HOLD_MS = 6800
const INTERACTION_PAUSE_MS = 11000

function isIntroAlreadySeen(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  try {
    return window.sessionStorage.getItem(SITE_CONFIG.introStorageKey) === '1'
  } catch {
    return false
  }
}

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') {
    return PORTFOLIO_ROUTES.home
  }
  return resolveAppRoute(window.location.pathname)
}

function App() {
  const [route, setRoute] = useState<AppRoute>(() => getInitialRoute())
  const [introComplete, setIntroComplete] = useState<boolean>(() =>
    isIntroAlreadySeen() || getInitialRoute() !== PORTFOLIO_ROUTES.home,
  )
  const [formationIndex, setFormationIndex] = useState(IDENTITY_INDEX)
  const [burstNonce, setBurstNonce] = useState(0)
  const [interactionNonce, setInteractionNonce] = useState(0)
  const [isCommandOpen, setIsCommandOpen] = useState(false)

  const sceneStateRef = useRef<SceneState>(createInitialSceneState())
  const reducedMotion = useReducedMotion()
  const isHomeRoute = route === PORTFOLIO_ROUTES.home

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true)
  }, [])

  const handleSelectFormation = useCallback(
    (index: number) => {
      setInteractionNonce((prev) => prev + 1)
      if (index === formationIndex) {
        if (!reducedMotion) {
          setBurstNonce((prev) => prev + 1)
        }
        return
      }
      setFormationIndex(index)
    },
    [formationIndex, reducedMotion],
  )

  const handleDisperseBurst = useCallback(() => {
    setBurstNonce((prev) => prev + 1)
    setInteractionNonce((prev) => prev + 1)
  }, [])

  const handleBackToTop = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (isHomeRoute) {
      scrollToSection('home')
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }

  const handleBackToPortfolio = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    navigateToPath(PORTFOLIO_ROUTES.home)
  }

  const handleOpenCommandCenter = useCallback(() => {
    setIsCommandOpen(true)
  }, [])

  const handleCloseCommandCenter = useCallback(() => {
    setIsCommandOpen(false)
  }, [])

  // Single global Ctrl+K / Cmd+K listener with input-field shortcut protection.
  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey) {
        return
      }

      const target = event.target instanceof HTMLElement ? event.target : null
      const isCommandInput = Boolean(target?.hasAttribute('data-command-input'))
      const isEditableField =
        Boolean(target) &&
        !isCommandInput &&
        (target!.tagName === 'INPUT' ||
          target!.tagName === 'TEXTAREA' ||
          target!.tagName === 'SELECT' ||
          target!.isContentEditable)

      if (isEditableField) {
        return
      }

      event.preventDefault()
      setIsCommandOpen((prev) => !prev)
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown)
    }
  }, [])

  // Listen for browser back/forward and client-side History API navigation.
  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const handlePopState = () => {
      const nextRoute = resolveAppRoute(window.location.pathname)
      setRoute(nextRoute)
      if (nextRoute !== PORTFOLIO_ROUTES.home) {
        setIntroComplete(true)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  // Keep browser document title synchronized with active route.
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = getRouteTitle(route)
    }
  }, [route])

  // Honor initial hash target once on first direct load of '/#<section>'.
  useEffect(() => {
    if (typeof window === 'undefined' || !isHomeRoute || !window.location.hash) {
      return
    }
    const targetId = window.location.hash.slice(1)
    const frame = window.requestAnimationFrame(() => {
      scrollToSection(targetId)
    })
    return () => {
      window.cancelAnimationFrame(frame)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Single root GSAP ScrollTrigger synchronizing normalized scroll progress
  // on '/' while parking the single persistent Canvas calmly on sub-pages.
  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    if (!isHomeRoute) {
      sceneStateRef.current.projectsFocus = 0
      sceneStateRef.current.projectsProgress = 0
      sceneStateRef.current.chapterStops = DEFAULT_CHAPTER_STOPS.map((stop) => ({ ...stop }))
      sceneStateRef.current.progress =
        route === PORTFOLIO_ROUTES.hackathons ||
        route === '/projects/eventpilot-ai' ||
        route === '/projects/dsseduai'
          ? 0.28
          : 0.94
      refreshScrollTrigger()
      return
    }

    const updateStops = () => {
      sceneStateRef.current.chapterStops = measureChapterStops()
    }

    updateStops()

    const trigger = ScrollTrigger.create({
      trigger: '#main-content',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        sceneStateRef.current.progress = self.progress
      },
      onRefresh: updateStops,
    })

    sceneStateRef.current.progress = trigger.progress

    const onResize = () => {
      updateStops()
      refreshScrollTrigger()
    }

    window.addEventListener('resize', onResize, { passive: true })

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        updateStops()
        refreshScrollTrigger()
      })
    }

    return () => {
      trigger.kill()
      window.removeEventListener('resize', onResize)
    }
  }, [isHomeRoute, route])

  // Keep calm auto-cycling of Hero particle formations while hero is active on '/'
  useEffect(() => {
    if (!isHomeRoute || !introComplete || reducedMotion) {
      return
    }

    const baseDelay =
      formationIndex === IDENTITY_INDEX ? IDENTITY_HOLD_MS : OTHER_HOLD_MS
    const delay =
      interactionNonce > 0 ? Math.max(baseDelay, INTERACTION_PAUSE_MS) : baseDelay

    const timer = window.setTimeout(() => {
      setInteractionNonce(0)
      setFormationIndex((prev) => (prev + 1) % FORMATION_LABELS.length)
    }, delay)

    return () => {
      window.clearTimeout(timer)
    }
  }, [formationIndex, interactionNonce, introComplete, isHomeRoute, reducedMotion])

  return (
    <>
      <a
        href="#main-content"
        className="sr-only fixed top-4 left-4 z-[60] rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold tracking-[0.12em] text-[#030504] uppercase focus:not-sr-only focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-accent"
      >
        Skip to main content
      </a>

      {/* Single persistent full-viewport WebGL Canvas shared across all routes */}
      <Suspense fallback={null}>
        <PortfolioCanvas
          sceneStateRef={sceneStateRef}
          ready={introComplete}
          formationIndex={formationIndex}
          burstNonce={burstNonce}
        />
      </Suspense>

      {isHomeRoute && (
        <LoadingScreen
          storageKey={SITE_CONFIG.introStorageKey}
          onComplete={handleIntroComplete}
        />
      )}

      <Navbar
        currentRoute={route}
        onOpenCommandCenter={handleOpenCommandCenter}
      />

      <CommandCenter
        isOpen={isCommandOpen}
        currentRoute={route}
        onClose={handleCloseCommandCenter}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex flex-1 flex-col bg-transparent outline-none"
      >
        <AnimatePresence
          mode="wait"
          onExitComplete={() => {
            if (typeof window !== 'undefined' && route === PORTFOLIO_ROUTES.home && window.location.hash) {
              scrollToSection(window.location.hash.slice(1))
            } else if (typeof window !== 'undefined') {
              window.scrollTo({ top: 0, behavior: 'auto' })
            }
            refreshScrollTrigger()
          }}
        >
          <PageTransition key={route} routeKey={route}>
            {(() => {
              const caseStudySlug = parseCaseStudySlug(route)
              if (caseStudySlug && isPublicCaseStudySlug(caseStudySlug)) {
                return <ProjectCaseStudyPage slug={caseStudySlug} />
              }
              if (route === PORTFOLIO_ROUTES.achievements) {
                return <AchievementsPage />
              }
              if (route === PORTFOLIO_ROUTES.hackathons) {
                return <HackathonsPage />
              }
              return (
                <>
                  <HeroSection
                    ready={introComplete}
                    sceneStateRef={sceneStateRef}
                    formationIndex={formationIndex}
                    onSelectFormation={handleSelectFormation}
                    onDisperseBurst={handleDisperseBurst}
                  />
                  <AboutSection />
                  <SkillsSection />
                  <ProjectsSection sceneStateRef={sceneStateRef} />
                  <EducationSection />
                  <ExploreLinksStrip />
                  <DeveloperTerminal />
                  <ContactSection />
                  <ClosingQuoteSection />
                </>
              )
            })()}
          </PageTransition>
        </AnimatePresence>
      </main>

      <footer className="relative z-10 bg-[#030504]/55 pb-10 backdrop-blur-sm sm:pb-12">
        <div className="layout-container border-t border-white/[0.08] pt-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <p className="font-display text-lg font-medium tracking-[-0.01em] text-fg">
                {CONTACT_CONTENT.closingLine}
              </p>
              <p className="font-mono text-[0.72rem] tracking-[0.06em] text-fg-muted">
                {CONTACT_CONTENT.copyright}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!isHomeRoute && (
                <a
                  href={PORTFOLIO_ROUTES.home}
                  onClick={handleBackToPortfolio}
                  className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/[0.05] px-4 py-2 font-mono text-[0.6875rem] tracking-[0.18em] text-accent uppercase transition-[border-color,color,background-color] duration-200 hover:border-accent hover:bg-accent hover:text-[#030504] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span>Back to Portfolio</span>
                </a>
              )}

              <a
                href={isHomeRoute ? '#home' : '#main-content'}
                onClick={handleBackToTop}
                className="group inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.02] px-4 py-2 font-mono text-[0.6875rem] tracking-[0.18em] text-fg-muted uppercase transition-[border-color,color,background-color] duration-200 hover:border-accent/45 hover:bg-accent/[0.05] hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>Back to Top</span>
                <ArrowUp
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
