import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Award,
  CornerDownLeft,
  FileText,
  FolderOpen,
  Hash,
  Mail,
  MessageCircle,
  Search,
  Trophy,
  X,
} from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from './SocialIcons.tsx'
import { PUBLIC_CASE_STUDIES, type PublicCaseStudySlug } from '../data/caseStudies.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import type {
  CommandCategory,
  CommandGroup,
  CommandItem,
} from '../lib/features/commandPalette.ts'
import {
  PORTFOLIO_ROUTES,
  buildCaseStudyPath,
  navigateToPath,
  type AppRoute,
} from '../lib/features/routing.ts'
import { FRAMER_EASE, FRAMER_TRANSITION } from '../lib/motion.ts'
import { scrollToSection } from '../lib/scroll.ts'
import { NAV_ITEMS, SITE_CONFIG } from '../lib/site.ts'

export interface CommandCenterProps {
  isOpen: boolean
  currentRoute: AppRoute
  onClose: () => void
}

interface RichCommandItem extends CommandItem {
  readonly icon: ComponentType<{ className?: string }>
  readonly accent?: 'emerald' | 'cyan'
}

interface RichCommandGroup extends Omit<CommandGroup, 'items'> {
  readonly items: readonly RichCommandItem[]
}

const SECTION_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  home: ['top', 'hero', 'intro', 'start', 'landing', 'shiva'],
  about: ['bio', 'profile', 'intro', 'mindset', 'focus', 'languages'],
  skills: ['tech', 'stack', 'technologies', 'neon', 'cloudflare', 'react', 'python', 'ai'],
  projects: ['work', 'cybershadow', 'eventpilot', 'dsseduai', 'arise', 'showcase'],
  education: ['jntuh', 'btech', 'college', 'degree', 'hyderabad', 'cybersecurity'],
  contact: ['hire', 'internship', 'freelance', 'message', 'form', 'connect'],
}

function openExternalSafe(url: string): void {
  if (typeof window === 'undefined') return
  window.open(url, '_blank', 'noopener,noreferrer')
}

function buildCommandGroups(currentRoute: AppRoute): readonly RichCommandGroup[] {
  const isHome = currentRoute === PORTFOLIO_ROUTES.home

  const navItems: RichCommandItem[] = NAV_ITEMS.map((item) => ({
    id: `nav-${item.id}`,
    label: item.label,
    description: `Scroll to ${item.label} section`,
    category: 'navigation',
    icon: Hash,
    keywords: ['section', 'scroll', 'go', ...(SECTION_KEYWORDS[item.id] ?? [])],
    execute: () => {
      if (isHome) {
        scrollToSection(item.id)
      } else {
        navigateToPath(`/#${item.id}`)
      }
    },
  }))

  const pageItems: RichCommandItem[] = [
    {
      id: 'page-achievements',
      label: 'Achievements',
      description: 'Milestones, certificates & CampusCrew Ambassador',
      category: 'pages',
      icon: Award,
      accent: 'emerald',
      keywords: [
        'achievements',
        'milestones',
        'certificates',
        '100k',
        'gemini',
        'quizoff',
        'top 100',
        'campuscrew',
        'ambassador',
        'jntuh',
        'adobe',
      ],
      execute: () => navigateToPath(PORTFOLIO_ROUTES.achievements),
    },
    {
      id: 'page-hackathons',
      label: 'Hackathons & Competitions',
      description: 'Verified participation across nine events',
      category: 'pages',
      icon: Trophy,
      accent: 'cyan',
      keywords: [
        'hackathons',
        'competitions',
        'adobe',
        'hackdevengers',
        'gemini',
        'quizoff',
        'global innovation',
        'agentic ai',
        'data analytics',
        'hacknowa',
        'prompt war',
        'syntax squad',
      ],
      execute: () => navigateToPath(PORTFOLIO_ROUTES.hackathons),
    },
  ]

  const quickLinkItems: RichCommandItem[] = [
    {
      id: 'link-resume',
      label: 'Download Resume',
      description: 'ATS-friendly 1-page PDF (Shiva-Sai-Resume.pdf)',
      category: 'social',
      icon: FileText,
      external: true,
      keywords: ['resume', 'cv', 'pdf', 'download', 'hire', 'internship'],
      execute: () => openExternalSafe(SITE_CONFIG.resumeUrl),
    },
    {
      id: 'link-github',
      label: 'GitHub',
      description: 'github.com/shivasai-06',
      category: 'social',
      icon: GitHubIcon,
      external: true,
      keywords: ['github', 'code', 'repos', 'repositories', 'source'],
      execute: () => openExternalSafe(SITE_CONFIG.githubUrl),
    },
    {
      id: 'link-linkedin',
      label: 'LinkedIn',
      description: 'Connect on LinkedIn',
      category: 'social',
      icon: LinkedInIcon,
      external: true,
      keywords: ['linkedin', 'network', 'profile', 'social', 'connect'],
      execute: () => openExternalSafe(SITE_CONFIG.linkedinUrl),
    },
    {
      id: 'link-email',
      label: 'Email',
      description: SITE_CONFIG.email,
      category: 'social',
      icon: Mail,
      keywords: ['email', 'mail', 'mailto', 'contact', 'message'],
      execute: () => {
        if (typeof window !== 'undefined') {
          window.location.href = SITE_CONFIG.emailHref
        }
      },
    },
    {
      id: 'link-whatsapp',
      label: 'WhatsApp',
      description: SITE_CONFIG.whatsapp,
      category: 'social',
      icon: MessageCircle,
      external: true,
      keywords: ['whatsapp', 'chat', 'phone', 'message', 'call'],
      execute: () => openExternalSafe(SITE_CONFIG.whatsappHref),
    },
  ]

  const caseStudyItems: RichCommandItem[] = PUBLIC_CASE_STUDIES.map((study) => ({
    id: `case-study-${study.slug}`,
    label: `${study.name} Case Study`,
    description: `${study.identityLabel} — architecture & features`,
    category: 'projects',
    icon: FolderOpen,
    accent: study.accent === 'cyan' ? 'cyan' : 'emerald',
    keywords: [
      'case study',
      'project',
      'architecture',
      study.name.toLowerCase(),
      ...study.technologies.map((tech) => tech.toLowerCase()),
    ],
    execute: () => navigateToPath(buildCaseStudyPath(study.slug as PublicCaseStudySlug)),
  }))

  return [
    { id: 'navigation', label: 'Navigation', items: navItems },
    { id: 'pages', label: 'Pages', items: pageItems },
    { id: 'projects', label: 'Case Studies', items: caseStudyItems },
    { id: 'social', label: 'Quick Links', items: quickLinkItems },
  ]
}

const GROUP_ACCENT_TEXT: Readonly<Partial<Record<CommandCategory, string>>> = {
  navigation: 'text-fg-muted',
  pages: 'text-accent',
  social: 'text-fg-muted',
}

/**
 * Futuristic Hybrid Future Ctrl+K / Cmd+K Command Center.
 * Reuses existing CommandItem/CommandGroup contracts, History API routing,
 * verified SITE_CONFIG details, and motion tokens with zero extra dependencies.
 */
export function CommandCenter({
  isOpen,
  currentRoute,
  onClose,
}: CommandCenterProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const reducedMotion = useReducedMotion()

  const allGroups = useMemo(() => buildCommandGroups(currentRoute), [currentRoute])

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      return allGroups
    }

    return allGroups
      .map((group) => {
        const groupMatches = group.label.toLowerCase().includes(q)
        const items = groupMatches
          ? group.items
          : group.items.filter((item) => {
              if (item.label.toLowerCase().includes(q)) return true
              if (item.description?.toLowerCase().includes(q)) return true
              return item.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false
            })
        return { ...group, items }
      })
      .filter((group) => group.items.length > 0)
  }, [allGroups, query])

  const flatItems = useMemo(
    () => filteredGroups.flatMap((group) => group.items),
    [filteredGroups],
  )

  const clampedIndex =
    flatItems.length === 0 ? -1 : Math.min(Math.max(activeIndex, 0), flatItems.length - 1)

  const activeItem = clampedIndex >= 0 ? flatItems[clampedIndex] : undefined

  const handleClose = useCallback(() => {
    setQuery('')
    setActiveIndex(0)
    onClose()
  }, [onClose])

  const executeItem = useCallback(
    (item: RichCommandItem) => {
      handleClose()
      // Execute after closing so focus restoration and route transitions stay smooth
      window.setTimeout(() => {
        item.execute()
      }, 0)
    },
    [handleClose],
  )

  // Save/restore focus and lock background scroll only while open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') {
      return
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 16)

    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = prevOverflow
      const toRestore = previousFocusRef.current
      previousFocusRef.current = null
      if (toRestore && toRestore.isConnected) {
        toRestore.focus()
      }
    }
  }, [isOpen])

  // Keep active keyboard selection scrolled into view inside the list
  useEffect(() => {
    if (!isOpen || !activeItem || !listRef.current) {
      return
    }
    const el = listRef.current.querySelector<HTMLElement>(
      `[data-command-id="${activeItem.id}"]`,
    )
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeItem, isOpen])

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      handleClose()
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (flatItems.length === 0) return
      setActiveIndex((prev) => (prev + 1) % flatItems.length)
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (flatItems.length === 0) return
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length)
      return
    }

    if (event.key === 'Enter') {
      if (activeItem) {
        event.preventDefault()
        executeItem(activeItem)
      }
    }
  }

  let runningIndex = -1

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command center"
          onKeyDown={handleKeyDown}
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh] pb-6 sm:px-6 sm:pt-[15vh]"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              reducedMotion
                ? FRAMER_TRANSITION.reduced
                : { duration: 0.22, ease: FRAMER_EASE.swift }
            }
            onClick={handleClose}
            className="fixed inset-0 bg-[#020404]/78 backdrop-blur-sm"
          />

          {/* Command panel */}
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -12, scale: 0.985 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.99 }
            }
            transition={
              reducedMotion
                ? FRAMER_TRANSITION.reduced
                : { duration: 0.28, ease: FRAMER_EASE.architectural }
            }
            className="relative z-10 w-full max-w-[38rem] overflow-hidden rounded-[2px] border border-white/[0.14] bg-[#050809]/96 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)]"
          >
            {/* Thin architectural top emerald line */}
            <div
              aria-hidden="true"
              className="hf-hairline-accent absolute inset-x-0 top-0"
            />

            {/* Search bar */}
            <div className="flex items-center gap-3 border-b border-white/[0.1] px-4 py-3.5 sm:px-5">
              <Search
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-accent/85"
              />
              <input
                ref={inputRef}
                data-command-input
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-center-listbox"
                aria-activedescendant={
                  activeItem ? `cmd-option-${activeItem.id}` : undefined
                }
                aria-autocomplete="list"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActiveIndex(0)
                }}
                placeholder="Type a command, page, or link..."
                className="w-full bg-transparent text-[0.95rem] text-fg placeholder:text-fg-muted/80 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close command center"
                className="hf-focus-ring inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-white/[0.12] text-fg-muted transition-colors hover:border-accent/50 hover:text-accent"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Filtered results */}
            <div
              ref={listRef}
              id="command-center-listbox"
              role="listbox"
              aria-label="Available commands"
              className="max-h-[min(56vh,24rem)] overflow-y-auto overscroll-contain py-2"
            >
              {filteredGroups.length > 0 ? (
                filteredGroups.map((group) => (
                  <div key={group.id} role="group" aria-label={group.label} className="py-1.5">
                    <p
                      className={`px-4 pb-1.5 font-mono text-[0.625rem] font-medium tracking-[0.22em] uppercase sm:px-5 ${
                        GROUP_ACCENT_TEXT[group.id] ?? 'text-fg-muted'
                      }`}
                    >
                      {group.label}
                    </p>

                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        runningIndex += 1
                        const itemIndex = runningIndex
                        const isSelected = itemIndex === clampedIndex
                        const Icon = item.icon
                        const isCyan = item.accent === 'cyan'

                        return (
                          <button
                            key={item.id}
                            id={`cmd-option-${item.id}`}
                            data-command-id={item.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => setActiveIndex(itemIndex)}
                            onClick={() => executeItem(item)}
                            className={`relative flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors sm:px-5 ${
                              isSelected
                                ? isCyan
                                  ? 'bg-[#00D9FF]/[0.08] text-fg'
                                  : 'bg-accent/[0.075] text-fg'
                                : 'text-fg-secondary hover:bg-white/[0.03]'
                            }`}
                          >
                            {/* Left razor active bar */}
                            <span
                              aria-hidden="true"
                              className={`absolute inset-y-1.5 left-0 w-0.5 transition-opacity ${
                                isSelected ? 'opacity-100' : 'opacity-0'
                              } ${isCyan ? 'bg-[#00D9FF]' : 'bg-accent'}`}
                            />

                            <span className="flex min-w-0 items-center gap-3">
                              <Icon
                                aria-hidden="true"
                                className={`h-4 w-4 shrink-0 ${
                                  isSelected
                                    ? isCyan
                                      ? 'text-[#00D9FF]'
                                      : 'text-accent'
                                    : 'text-fg-muted'
                                }`}
                              />
                              <span className="min-w-0">
                                <span className="block truncate font-display text-[0.95rem] font-medium tracking-[-0.01em] text-fg">
                                  {item.label}
                                </span>
                                {item.description && (
                                  <span className="block truncate text-[0.76rem] text-fg-muted">
                                    {item.description}
                                  </span>
                                )}
                              </span>
                            </span>

                            <span className="flex shrink-0 items-center gap-2 font-mono text-[0.625rem] tracking-[0.14em] text-fg-muted uppercase">
                              {item.external && (
                                <ArrowUpRight
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                />
                              )}
                              {isSelected && !item.external && (
                                <CornerDownLeft
                                  aria-hidden="true"
                                  className={`h-3.5 w-3.5 ${
                                    isCyan ? 'text-[#00D9FF]' : 'text-accent'
                                  }`}
                                />
                              )}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-5 py-12 text-center">
                  <p className="font-mono text-[0.72rem] tracking-[0.18em] text-fg-muted uppercase">
                    No matching commands
                  </p>
                  <p className="mt-2 text-sm text-fg-muted/80">
                    No entries found for &ldquo;{query.trim()}&rdquo;.
                  </p>
                </div>
              )}
            </div>

            {/* Minimal keyboard legend footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#030506] px-4 py-2.5 font-mono text-[0.625rem] tracking-[0.16em] text-fg-muted uppercase sm:px-5">
              <div className="flex items-center gap-4">
                <span>↑↓ Navigate</span>
                <span>↵ Select</span>
                <span>ESC Close</span>
              </div>
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <span className="hf-status-dot" aria-hidden="true" />
                <span>Command Center</span>
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default CommandCenter
