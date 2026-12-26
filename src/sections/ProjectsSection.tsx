import { useCallback, useRef, useState, useSyncExternalStore, type MouseEvent, type RefObject } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ExternalLink, Lock } from 'lucide-react'
import { ProjectArtwork } from '../components/ProjectArtwork.tsx'
import { GitHubIcon } from '../components/SocialIcons.tsx'
import { isPublicCaseStudySlug } from '../data/caseStudies.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { useScrollAnimation } from '../hooks/useScrollAnimation.ts'
import { buildCaseStudyPath, navigateToPath } from '../lib/features/routing.ts'
import { gsap } from '../lib/gsap.ts'
import { FRAMER_EASE } from '../lib/motion.ts'
import type { SceneState } from '../lib/sceneState.ts'
import { PROJECTS_CONTENT, type ProjectId } from '../lib/site.ts'

export interface ProjectsSectionProps {
  /** Shared mutable scene state ref synchronized with the 4-act 3D product showcase. */
  sceneStateRef: RefObject<SceneState>
}

interface ProjectIdentityMeta {
  readonly accent: string
  readonly secondary: string
  readonly identityLabel: string
  readonly scrimLeft: string
  readonly scrimRight: string
}

const PROJECT_IDENTITY: Readonly<Record<ProjectId, ProjectIdentityMeta>> = {
  cybershadow: {
    accent: '#39FF14',
    secondary: '#1F8A0C',
    identityLabel: 'Cybersecurity Platform',
    scrimLeft:
      'radial-gradient(ellipse 56% 72% at 22% 52%, rgba(3,5,4,0.72) 0%, rgba(3,5,4,0.18) 65%, transparent 100%)',
    scrimRight:
      'radial-gradient(ellipse 56% 72% at 78% 52%, rgba(3,5,4,0.72) 0%, rgba(3,5,4,0.18) 65%, transparent 100%)',
  },
  'eventpilot-ai': {
    accent: '#00D9FF',
    secondary: '#04070D',
    identityLabel: 'AI-Powered Event Management',
    scrimLeft:
      'radial-gradient(ellipse 56% 72% at 22% 52%, rgba(4,7,13,0.74) 0%, rgba(4,7,13,0.2) 65%, transparent 100%)',
    scrimRight:
      'radial-gradient(ellipse 56% 72% at 78% 52%, rgba(4,7,13,0.74) 0%, rgba(4,7,13,0.2) 65%, transparent 100%)',
  },
  dsseduai: {
    accent: '#A855F7',
    secondary: '#FF4D9D',
    identityLabel: 'AI-Powered Education',
    scrimLeft:
      'radial-gradient(ellipse 56% 72% at 22% 52%, rgba(6,4,10,0.74) 0%, rgba(6,4,10,0.2) 65%, transparent 100%)',
    scrimRight:
      'radial-gradient(ellipse 56% 72% at 78% 52%, rgba(6,4,10,0.74) 0%, rgba(6,4,10,0.2) 65%, transparent 100%)',
  },
  'project-arise': {
    accent: '#FF8A3D',
    secondary: '#3A1D0D',
    identityLabel: 'Private AI Agent · Vision',
    scrimLeft:
      'radial-gradient(ellipse 56% 72% at 22% 52%, rgba(5,4,4,0.76) 0%, rgba(5,4,4,0.22) 65%, transparent 100%)',
    scrimRight:
      'radial-gradient(ellipse 56% 72% at 78% 52%, rgba(5,4,4,0.76) 0%, rgba(5,4,4,0.22) 65%, transparent 100%)',
  },
}

const DESKTOP_QUERY = '(min-width: 1024px)'

function subscribeDesktop(listener: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {}
  }
  const mq = window.matchMedia(DESKTOP_QUERY)
  mq.addEventListener('change', listener)
  return () => mq.removeEventListener('change', listener)
}

function getDesktopSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true
  }
  return window.matchMedia(DESKTOP_QUERY).matches
}

const getDesktopServerSnapshot = () => true

/**
 * Immersive 4-act Projects showcase built on the single persistent Canvas:
 * - Desktop: pinned scroll-driven presentation paired with 4 bespoke physical 3D
 *   product assemblies in PortfolioCanvas (alternating editorial compositions).
 * - Mobile & reduced-motion: distinctive vertical editorial presentations with
 *   color-matched domain SVG artwork and zero sticky scroll traps.
 */
export function ProjectsSection({ sceneStateRef }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const focusTweenRef = useRef<gsap.core.Tween | null>(null)
  const reducedMotion = useReducedMotion()
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  )

  const [activeIndex, setActiveIndex] = useState(0)
  const usePinnedShowcase = isDesktop && !reducedMotion

  // Drive Projects 3D showcase timeline + smooth camera focus blend on desktop
  useScrollAnimation(
    ({ ScrollTrigger }) => {
      if (!usePinnedShowcase || !sectionRef.current) {
        sceneStateRef.current.projectsFocus = 0
        sceneStateRef.current.projectsProgress = 0
        return
      }

      const tweenFocus = (target: number) => {
        focusTweenRef.current?.kill()
        focusTweenRef.current = gsap.to(sceneStateRef.current, {
          projectsFocus: target,
          duration: 0.42,
          ease: 'power2.out',
        })
      }

      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onEnter: () => tweenFocus(1),
        onEnterBack: () => tweenFocus(1),
        onLeave: () => tweenFocus(0),
        onLeaveBack: () => tweenFocus(0),
        onUpdate: (self) => {
          sceneStateRef.current.projectsProgress = self.progress
          const idx = Math.min(
            Math.floor(self.progress * PROJECTS_CONTENT.items.length),
            PROJECTS_CONTENT.items.length - 1,
          )
          sceneStateRef.current.activeProjectIndex = idx
          setActiveIndex((prev) => (prev === idx ? prev : idx))
        },
      })

      if (trigger.isActive) {
        sceneStateRef.current.projectsFocus = 1
        sceneStateRef.current.projectsProgress = trigger.progress
        const idx = Math.min(
          Math.floor(trigger.progress * PROJECTS_CONTENT.items.length),
          PROJECTS_CONTENT.items.length - 1,
        )
        setActiveIndex(idx)
      }

      return () => {
        focusTweenRef.current?.kill()
        trigger.kill()
        sceneStateRef.current.projectsFocus = 0
      }
    },
    { scope: sectionRef, dependencies: [usePinnedShowcase], revertOnUpdate: true },
  )

  const handleJumpToProject = useCallback((index: number) => {
    const el = sectionRef.current
    if (!el || typeof window === 'undefined') return
    const rect = el.getBoundingClientRect()
    const sectionTop = rect.top + window.scrollY
    const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1)
    const targetProgress = (index + 0.5) / PROJECTS_CONTENT.items.length
    window.scrollTo({
      top: sectionTop + scrollable * targetProgress,
      behavior: 'smooth',
    })
  }, [])

  const handleOpenCaseStudy = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, path: string) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return
      }
      event.preventDefault()
      navigateToPath(path)
    },
    [],
  )

  const activeProject = PROJECTS_CONTENT.items[activeIndex] ?? PROJECTS_CONTENT.items[0]!
  const activeMeta = PROJECT_IDENTITY[activeProject.id]
  const textOnLeft = activeIndex % 2 === 0

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className={`relative w-full scroll-mt-20 overflow-x-clip bg-transparent ${
        usePinnedShowcase ? 'h-[400vh]' : 'py-24 sm:py-28'
      }`}
    >
      {/* Top architectural hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/28 to-transparent"
      />

      {usePinnedShowcase ? (
        /* ---------- DESKTOP: Pinned Cinematic 4-Act Editorial Showcase ---------- */
        <div className="sticky top-0 flex h-dvh w-full flex-col justify-between overflow-hidden pt-24 pb-8">
          {/* Directional scrim behind active text side leaving 3D assembly clear */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              background: textOnLeft ? activeMeta.scrimLeft : activeMeta.scrimRight,
            }}
          />

          {/* Top editorial bar */}
          <div className="layout-container relative z-10 flex items-center justify-between border-b border-white/[0.09] pb-4">
            <div className="flex items-center gap-4">
              <span className="font-mono text-[0.6875rem] tracking-[0.26em] text-fg-muted uppercase">
                {PROJECTS_CONTENT.eyebrow}
              </span>
              <h2
                id="projects-heading"
                className="hidden font-display text-sm font-medium tracking-[-0.01em] text-fg/85 lg:block"
              >
                {PROJECTS_CONTENT.heading}
              </h2>
            </div>

            <div className="flex items-center gap-3 font-mono text-[0.72rem] tracking-[0.22em]">
              <span
                aria-hidden="true"
                className="hidden h-px w-6 sm:block"
                style={{ backgroundColor: activeMeta.accent }}
              />
              <span
                className="transition-colors duration-300"
                style={{ color: activeMeta.accent }}
              >
                {activeProject.index} / 0{PROJECTS_CONTENT.items.length}
              </span>
            </div>
          </div>

          {/* Alternating asymmetrical editorial showcase */}
          <div className="layout-container relative z-10 flex flex-1 items-center">
            <div className="grid w-full grid-cols-12 items-center gap-8">
              <div
                className={`col-span-6 lg:col-span-5 ${
                  textOnLeft ? 'col-start-1' : 'col-start-7 lg:col-start-8'
                }`}
              >
                <AnimatePresence mode="wait">
                  <motion.article
                    key={activeProject.id}
                    initial={{ opacity: 0, y: 18, filter: 'blur(3px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -14, filter: 'blur(2px)' }}
                    transition={{ duration: 0.38, ease: FRAMER_EASE.architectural }}
                    className="relative flex flex-col items-start pl-5 sm:pl-6"
                  >
                    {/* Crisp project-tinted vertical identity line */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1 bottom-1 left-0 w-[2px]"
                      style={{
                        background:
                          activeProject.id === 'dsseduai'
                            ? `linear-gradient(to bottom, ${activeMeta.accent}, ${activeMeta.secondary})`
                            : `linear-gradient(to bottom, ${activeMeta.accent}, transparent)`,
                      }}
                    />

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className="font-mono text-[0.7rem] font-medium tracking-[0.22em] uppercase"
                        style={{ color: activeMeta.accent }}
                      >
                        {activeProject.status ?? activeMeta.identityLabel}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-[clamp(2.4rem,4.6vw,4.15rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-fg">
                      {activeProject.name}
                    </h3>

                    <p className="mt-4 max-w-[32rem] font-display text-[1.0625rem] leading-[1.52] font-normal tracking-[-0.01em] text-fg/92 lg:text-[1.15rem]">
                      {activeProject.taglineLabel && (
                        <span
                          className="mr-2 align-middle font-mono text-[0.6875rem] font-medium tracking-[0.18em] uppercase"
                          style={{ color: activeMeta.accent }}
                        >
                          {activeProject.taglineLabel}
                        </span>
                      )}
                      {activeProject.tagline}
                    </p>

                    <p className="mt-4 max-w-[30rem] text-[0.94rem] leading-[1.72] text-fg-muted">
                      {activeProject.description}
                    </p>

                    {activeProject.techStack.length > 0 && (
                      <ul
                        aria-label={`${activeProject.name} technologies`}
                        className="mt-6 flex flex-wrap gap-x-3.5 gap-y-1.5 font-mono text-[0.72rem] tracking-[0.04em] text-fg-secondary"
                      >
                        {activeProject.techStack.map((tech) => (
                          <li key={tech} className="inline-flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="h-1 w-1 rounded-full"
                              style={{ backgroundColor: activeMeta.accent }}
                            />
                            <span>{tech}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
                      {activeProject.liveDemoUrl && activeProject.repoUrl ? (
                        <>
                          <a
                            href={activeProject.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${activeProject.name} live demo (opens in a new tab)`}
                            style={{ backgroundColor: activeMeta.accent }}
                            className="group inline-flex h-11 items-center gap-2.5 rounded-[2px] px-6 font-mono text-[0.72rem] font-semibold tracking-[0.14em] text-[#030504] uppercase transition-[opacity,transform] duration-200 hover:-translate-y-0.5 hover:opacity-92 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            <span>Live Demo</span>
                            <ExternalLink
                              aria-hidden="true"
                              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </a>

                          <a
                            href={activeProject.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${activeProject.name} repository on GitHub (opens in a new tab)`}
                            className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-white/22 bg-transparent px-5 font-mono text-[0.72rem] font-medium tracking-[0.14em] text-fg uppercase transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/55 hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            <GitHubIcon className="h-3.5 w-3.5" />
                            <span>GitHub</span>
                          </a>

                          {isPublicCaseStudySlug(activeProject.id) && (
                            <a
                              href={buildCaseStudyPath(activeProject.id)}
                              onClick={(event) =>
                                handleOpenCaseStudy(
                                  event,
                                  buildCaseStudyPath(activeProject.id),
                                )
                              }
                              aria-label={`Read ${activeProject.name} case study`}
                              style={{ color: activeMeta.accent }}
                              className="hf-focus-ring group inline-flex h-11 items-center gap-1.5 rounded-[2px] px-2 font-mono text-[0.7rem] font-medium tracking-[0.14em] uppercase transition-opacity hover:opacity-85"
                            >
                              <span>Case Study</span>
                              <ArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                              />
                            </a>
                          )}
                        </>
                      ) : (
                        <div className="flex flex-wrap items-center gap-5 border-t border-white/15 pt-4">
                          <span className="inline-flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.16em] text-fg-muted uppercase">
                            <Lock
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                              style={{ color: activeMeta.accent }}
                            />
                            <span>Private Repository</span>
                          </span>
                          <span
                            className="font-mono text-[0.72rem] font-medium tracking-[0.16em] uppercase"
                            style={{ color: activeMeta.accent }}
                          >
                            Currently Building
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Bottom minimal project jump rail */}
          <div className="layout-container relative z-10 flex items-center justify-between border-t border-white/[0.09] pt-4">
            <div
              role="group"
              aria-label="Jump to project showcase"
              className="flex flex-wrap items-center gap-5"
            >
              {PROJECTS_CONTENT.items.map((project, idx) => {
                const isActive = idx === activeIndex
                const meta = PROJECT_IDENTITY[project.id]
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => handleJumpToProject(idx)}
                    aria-pressed={isActive}
                    className={`hf-focus-ring group inline-flex cursor-pointer items-center gap-2 rounded-[2px] font-mono text-[0.6875rem] tracking-[0.16em] uppercase transition-colors ${
                      isActive ? 'text-fg' : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-px transition-all duration-300"
                      style={{
                        width: isActive ? '26px' : '10px',
                        backgroundColor: isActive ? meta.accent : 'rgba(245,247,255,0.24)',
                      }}
                    />
                    <span style={isActive ? { color: meta.accent } : undefined}>
                      {project.index}
                    </span>
                    <span className="hidden lg:inline">{project.name}</span>
                  </button>
                )
              })}
            </div>

            <span className="hidden font-mono text-[0.65rem] tracking-[0.2em] text-fg-muted uppercase sm:inline">
              Scroll to explore
            </span>
          </div>
        </div>
      ) : (
        /* ---------- MOBILE / REDUCED MOTION: Distinct Editorial Product Bands ---------- */
        <div className="layout-container relative z-10">
          <div className="max-w-[40rem]">
            <p className="hf-eyebrow text-accent">{PROJECTS_CONTENT.eyebrow}</p>
            <h2
              id="projects-heading"
              className="mt-4 font-display text-[clamp(2.1rem,6vw,3.25rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-fg"
            >
              {PROJECTS_CONTENT.heading}
              <span className="text-accent">.</span>
            </h2>
            <p className="mt-4 text-[0.975rem] leading-[1.72] text-fg-muted">
              {PROJECTS_CONTENT.description}
            </p>
          </div>

          <div className="mt-14 divide-y divide-white/[0.1] border-t border-b border-white/[0.1]">
            {PROJECTS_CONTENT.items.map((project, idx) => {
              const meta = PROJECT_IDENTITY[project.id]
              const isOffset = idx % 2 === 1

              return (
                <article
                  key={project.id}
                  className="py-10 first:pt-10 last:pb-10"
                >
                  <div
                    className={`mb-6 aspect-[16/8.2] w-full overflow-hidden rounded-[2px] border border-white/[0.1] bg-[#04070a] ${
                      isOffset ? 'sm:ml-auto sm:w-[92%]' : 'sm:w-[92%]'
                    }`}
                  >
                    <ProjectArtwork variant={project.id} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className="font-mono text-[0.6875rem] font-medium tracking-[0.2em] uppercase"
                      style={{ color: meta.accent }}
                    >
                      {project.index} · {project.status ?? meta.identityLabel}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-fg sm:text-3xl">
                    {project.name}
                  </h3>

                  <p className="mt-2.5 font-display text-[1.02rem] leading-[1.52] font-normal text-fg/92">
                    {project.taglineLabel && (
                      <span
                        className="mr-2 align-middle font-mono text-[0.65rem] font-medium tracking-[0.18em] uppercase"
                        style={{ color: meta.accent }}
                      >
                        {project.taglineLabel}
                      </span>
                    )}
                    {project.tagline}
                  </p>

                  <p className="mt-3 text-[0.94rem] leading-[1.7] text-fg-muted">
                    {project.description}
                  </p>

                  {project.techStack.length > 0 && (
                    <ul
                      aria-label={`${project.name} technologies`}
                      className="mt-4 flex flex-wrap gap-x-3.5 gap-y-1.5 font-mono text-[0.7rem] tracking-[0.04em] text-fg-secondary"
                    >
                      {project.techStack.map((tech) => (
                        <li key={tech} className="inline-flex items-center gap-1.5">
                          <span
                            aria-hidden="true"
                            className="h-1 w-1 rounded-full"
                            style={{ backgroundColor: meta.accent }}
                          />
                          <span>{tech}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-6">
                    {project.liveDemoUrl && project.repoUrl ? (
                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${project.name} live demo (opens in a new tab)`}
                          style={{ backgroundColor: meta.accent }}
                          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[2px] px-5 font-mono text-[0.72rem] font-semibold tracking-[0.12em] text-[#030504] uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-initial"
                        >
                          <span>Live Demo</span>
                          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                        </a>
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${project.name} repository on GitHub (opens in a new tab)`}
                          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[2px] border border-white/22 px-5 font-mono text-[0.72rem] font-medium tracking-[0.12em] text-fg uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-initial"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                          <span>GitHub</span>
                        </a>
                        {isPublicCaseStudySlug(project.id) && (
                          <a
                            href={buildCaseStudyPath(project.id)}
                            onClick={(event) =>
                              handleOpenCaseStudy(event, buildCaseStudyPath(project.id))
                            }
                            aria-label={`Read ${project.name} case study`}
                            style={{ color: meta.accent }}
                            className="hf-focus-ring inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-[2px] border border-white/[0.12] px-4 font-mono text-[0.7rem] font-medium tracking-[0.14em] uppercase sm:w-auto sm:border-transparent sm:px-2"
                          >
                            <span>Case Study</span>
                            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                        <span className="inline-flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.16em] text-fg-muted uppercase">
                          <Lock
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                            style={{ color: meta.accent }}
                          />
                          <span>Private Repository</span>
                        </span>
                        <span
                          className="font-mono text-[0.7rem] font-medium tracking-[0.14em] uppercase"
                          style={{ color: meta.accent }}
                        >
                          Currently Building
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}

export default ProjectsSection
