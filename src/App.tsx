import { useCallback, useState, type MouseEvent } from 'react'
import { ArrowUp } from 'lucide-react'
import { LoadingScreen } from './components/animations/LoadingScreen.tsx'
import { Navbar } from './components/Navbar.tsx'
import { HeroSection } from './sections/HeroSection.tsx'
import { AboutSection } from './sections/AboutSection.tsx'
import { ProjectsSection } from './sections/ProjectsSection.tsx'
import { ContactSection } from './sections/ContactSection.tsx'
import { scrollToSection } from './lib/scroll.ts'
import { CONTACT_CONTENT, SITE_CONFIG } from './lib/site.ts'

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

function App() {
  const [introComplete, setIntroComplete] = useState<boolean>(() =>
    isIntroAlreadySeen(),
  )

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true)
  }, [])

  const handleBackToTop = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    scrollToSection('home')
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only fixed top-4 left-4 z-[60] rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold tracking-[0.12em] text-[#030504] uppercase focus:not-sr-only focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-accent"
      >
        Skip to main content
      </a>

      <LoadingScreen
        storageKey={SITE_CONFIG.introStorageKey}
        onComplete={handleIntroComplete}
      />

      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col bg-bg outline-none">
        <HeroSection ready={introComplete} />
        <AboutSection />
        <ProjectsSection />
        <ContactSection />
      </main>

      <footer className="bg-bg pb-10 sm:pb-12">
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

            <a
              href="#home"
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
      </footer>
    </>
  )
}

export default App
