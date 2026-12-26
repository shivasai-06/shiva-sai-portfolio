import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { CornerDownLeft, RotateCcw, Terminal as TerminalIcon } from 'lucide-react'
import {
  EDUCATION_ENTRIES,
  PROFESSIONAL_PROFILE,
  getPublishedAchievements,
  getPublishedHackathons,
} from '../data/profile.ts'
import { SKILLS_CONTENT } from '../data/skills.ts'
import {
  PUBLIC_CASE_STUDIES,
  isPublicCaseStudySlug,
} from '../data/caseStudies.ts'
import {
  PORTFOLIO_ROUTES,
  buildCaseStudyPath,
  navigateToPath,
} from '../lib/features/routing.ts'
import type {
  TerminalCommand,
  TerminalExecutionContext,
  TerminalLine,
  TerminalLineKind,
} from '../lib/features/terminal.ts'
import { scrollToSection } from '../lib/scroll.ts'
import { PROJECTS_CONTENT, SITE_CONFIG } from '../lib/site.ts'

const PROMPT_LABEL = 'shiva@portfolio:~$'
const QUICK_COMMANDS = ['help', 'about', 'skills', 'projects', 'education', 'contact'] as const

let globalLineSeq = 0
function createTerminalLine(kind: TerminalLineKind, content: string): TerminalLine {
  globalLineSeq += 1
  return { id: `term-${globalLineSeq}`, kind, content }
}

const WELCOME_TEXT = [
  'Shiva Sai — Interactive Portfolio Shell (read-only)',
  'Type "help" to list available commands, or tap a shortcut below.',
  'Tip: Use Tab to autocomplete and ArrowUp / ArrowDown for history.',
].join('\n')

function buildCommands(): readonly TerminalCommand[] {
  const makeLine = createTerminalLine
  const commands: TerminalCommand[] = []

  const helpCommand: TerminalCommand = {
    name: 'help',
    description: 'Display all available commands',
    run: (args) => {
      if (args.length > 0) {
        const target = args[0]!.toLowerCase()
        const found = commands.find((cmd) => cmd.name === target)
        if (!found) {
          return [makeLine('error', `help: unknown command "${args[0]}". Try "help".`)]
        }
        return [makeLine('output', `${found.name.padEnd(14)} ${found.description}`)]
      }

      const lines = commands.map((cmd) => `  ${cmd.name.padEnd(14)} ${cmd.description}`)
      return [
        makeLine('system', 'Available commands:'),
        makeLine('output', lines.join('\n')),
      ]
    },
  }

  commands.push(
    helpCommand,
    {
      name: 'about',
      description: 'Display verified introduction',
      run: () => [
        makeLine('system', `${PROFESSIONAL_PROFILE.name} — ${PROFESSIONAL_PROFILE.role}`),
        makeLine('output', PROFESSIONAL_PROFILE.summary),
        makeLine(
          'output',
          `Focus:     ${PROFESSIONAL_PROFILE.focusAreas.join(' · ')}\nLanguages: ${PROFESSIONAL_PROFILE.languages.join(', ')}`,
        ),
      ],
    },
    {
      name: 'skills',
      description: 'Display verified technologies by domain',
      run: () => {
        const formatted = SKILLS_CONTENT.categories.map((cat) => {
          const list = cat.items.map((item) => item.name).join(', ')
          return `${cat.index} ${cat.title}\n   ${list}`
        })
        return [
          makeLine('system', 'Verified Skills & Technologies:'),
          makeLine('output', formatted.join('\n\n')),
        ]
      },
    },
    {
      name: 'projects',
      description: 'Display projects (optional: projects <slug>)',
      run: (args, context) => {
        if (args.length > 0) {
          const slug = args[0]!.toLowerCase()
          if (slug === 'project-arise' || slug === 'arise') {
            return [
              makeLine(
                'system',
                'Project Arise is IN DEVELOPMENT (Private Repository). No public case study or source code is available.',
              ),
            ]
          }
          if (isPublicCaseStudySlug(slug)) {
            const path = buildCaseStudyPath(slug)
            context.navigateToRoute(path)
            return [makeLine('system', `Opening case study ${path}...`)]
          }
          return [
            makeLine(
              'error',
              `Unknown project slug "${args[0]}". Try: ${PUBLIC_CASE_STUDIES.map((s) => s.slug).join(', ')}`,
            ),
          ]
        }

        const formatted = PROJECTS_CONTENT.items.map((project) => {
          const status = project.isPrivate
            ? 'IN DEVELOPMENT · Private Repository'
            : 'LIVE'
          const lines = [
            `${project.index} ${project.name}  [${status}]`,
            `   ${project.tagline}`,
          ]
          if (!project.isPrivate && project.techStack.length > 0) {
            lines.push(`   Stack: ${project.techStack.join(', ')}`)
          }
          if (!project.isPrivate && project.liveDemoUrl) {
            lines.push(`   Demo:  ${project.liveDemoUrl}`)
          }
          if (!project.isPrivate && project.repoUrl) {
            lines.push(`   Repo:  ${project.repoUrl}`)
          }
          if (!project.isPrivate && isPublicCaseStudySlug(project.id)) {
            lines.push(`   Study: ${buildCaseStudyPath(project.id)}`)
          }
          return lines.join('\n')
        })
        return [
          makeLine('system', 'Portfolio Projects (4 entries):'),
          makeLine('output', formatted.join('\n\n')),
        ]
      },
    },
    {
      name: 'education',
      description: 'Display verified education details',
      run: () => {
        const entry = EDUCATION_ENTRIES[0]
        if (!entry) {
          return [makeLine('output', 'No education record configured.')]
        }
        return [
          makeLine('system', entry.institution ?? entry.degree),
          makeLine(
            'output',
            [
              `Degree:         ${entry.degree}`,
              `Specialization: ${entry.specialization ?? '—'}`,
              `Location:       ${entry.location ?? '—'}`,
              `Timeline:       ${entry.period ?? '—'}`,
              `Status:         ${entry.status}`,
            ].join('\n'),
          ),
        ]
      },
    },
    {
      name: 'achievements',
      description: 'Open the dedicated /achievements page',
      run: (_args, context) => {
        const count = getPublishedAchievements().length
        context.navigateToRoute(PORTFOLIO_ROUTES.achievements)
        return [
          makeLine(
            'system',
            `Navigating to /achievements (${count} verified milestones)...`,
          ),
        ]
      },
    },
    {
      name: 'hackathons',
      description: 'Open the dedicated /hackathons page',
      run: (_args, context) => {
        const count = getPublishedHackathons().length
        context.navigateToRoute(PORTFOLIO_ROUTES.hackathons)
        return [
          makeLine(
            'system',
            `Navigating to /hackathons (${count} participation records)...`,
          ),
        ]
      },
    },
    {
      name: 'contact',
      description: 'Display verified contact details',
      run: () => [
        makeLine('system', 'Contact & Availability:'),
        makeLine(
          'output',
          [
            `Email:        ${SITE_CONFIG.email}`,
            `WhatsApp:     ${SITE_CONFIG.whatsapp}`,
            `GitHub:       ${SITE_CONFIG.githubUrl}`,
            `LinkedIn:     ${SITE_CONFIG.linkedinUrl}`,
            'Availability: Open to internships and freelance projects.',
          ].join('\n'),
        ),
      ],
    },
    {
      name: 'github',
      description: 'Open GitHub profile in a new tab',
      run: (_args, context) => {
        context.openExternalUrl(SITE_CONFIG.githubUrl)
        return [makeLine('system', `Opening ${SITE_CONFIG.githubUrl}`)]
      },
    },
    {
      name: 'linkedin',
      description: 'Open LinkedIn profile in a new tab',
      run: (_args, context) => {
        context.openExternalUrl(SITE_CONFIG.linkedinUrl)
        return [makeLine('system', `Opening ${SITE_CONFIG.linkedinUrl}`)]
      },
    },
    {
      name: 'resume',
      description: 'Open downloadable PDF resume',
      run: (_args, context) => {
        context.openExternalUrl(SITE_CONFIG.resumeUrl)
        return [
          makeLine(
            'system',
            `Opening ${SITE_CONFIG.resumeUrl} (${SITE_CONFIG.resumeFileName})`,
          ),
        ]
      },
    },
    {
      name: 'clear',
      description: 'Clear terminal output history',
      run: (_args, context) => {
        context.clear()
        return []
      },
    },
    {
      name: 'whoami',
      description: 'Show verified portfolio identity',
      run: () => [
        makeLine(
          'output',
          `${SITE_CONFIG.name}\n${SITE_CONFIG.role}\nB.Tech CSE (Cybersecurity) · JNTUH College of Engineering Hyderabad`,
        ),
      ],
    },
    {
      name: 'ls',
      description: 'List available portfolio areas',
      run: () => [
        makeLine(
          'output',
          [
            'about/   skills/   projects/   education/   contact/',
            '/achievements   /hackathons',
            PUBLIC_CASE_STUDIES.map((s) => buildCaseStudyPath(s.slug as 'cybershadow' | 'eventpilot-ai' | 'dsseduai')).join('   '),
          ].join('\n'),
        ),
      ],
    },
    {
      name: 'date',
      description: 'Display current local date and time',
      run: () => [makeLine('output', new Date().toLocaleString())],
    },
  )

  return commands
}

const LINE_STYLE_MAP: Readonly<Record<TerminalLineKind, string>> = {
  input: 'text-fg',
  system: 'text-[#00D9FF]',
  output: 'text-fg-secondary',
  error: 'text-[#FF8A3D]',
}

/**
 * Safe, read-only interactive developer terminal powered strictly by verified
 * portfolio data modules. Never runs eval, Function, or shell commands.
 */
export function DeveloperTerminal() {
  const [lines, setLines] = useState<readonly TerminalLine[]>(() => [
    { id: 'welcome-0', kind: 'system', content: WELCOME_TEXT },
  ])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<readonly string[]>([])
  const [historyCursor, setHistoryCursor] = useState<number | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const commands = useMemo(() => buildCommands(), [])

  const context = useMemo<TerminalExecutionContext>(
    () => ({
      navigateToSection: (sectionId) => scrollToSection(sectionId),
      navigateToRoute: (path) => navigateToPath(path),
      openExternalUrl: (url) => {
        if (typeof window !== 'undefined') {
          window.open(url, '_blank', 'noopener,noreferrer')
        }
      },
      clear: () => {
        setLines([])
      },
    }),
    [],
  )

  // Auto-scroll internal terminal viewport to latest output (never moves page scroll).
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [lines])

  const executeRawCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim()
      if (!trimmed) {
        return
      }

      const [cmdToken = '', ...args] = trimmed.split(/\s+/)
      const cmdName = cmdToken.toLowerCase()

      setHistory((prev) => (prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed]))
      setHistoryCursor(null)

      const matched = commands.find((cmd) => cmd.name === cmdName)
      if (!matched) {
        setLines((prev) => [
          ...prev,
          createTerminalLine('input', `${PROMPT_LABEL} ${trimmed}`),
          createTerminalLine(
            'error',
            `Command not found: "${cmdToken}". Type "help" to view available commands.`,
          ),
        ])
        return
      }

      if (matched.name === 'clear') {
        matched.run(args, context)
        return
      }

      const result = matched.run(args, context)
      const append = (outputLines: readonly TerminalLine[]) => {
        setLines((prev) => [
          ...prev,
          createTerminalLine('input', `${PROMPT_LABEL} ${trimmed}`),
          ...outputLines,
        ])
      }

      if (result instanceof Promise) {
        void result.then(append)
      } else {
        append(result)
      }
    },
    [commands, context],
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const current = input
    setInput('')
    executeRawCommand(current)
  }

  const handleClearClick = () => {
    setLines([])
    setInput('')
    setHistoryCursor(null)
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    // Allow global Ctrl+K / Cmd+K to stay untouched and predictable
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      return
    }

    if (event.key === 'ArrowUp') {
      if (history.length === 0) return
      event.preventDefault()
      const nextCursor =
        historyCursor === null ? history.length - 1 : Math.max(historyCursor - 1, 0)
      setHistoryCursor(nextCursor)
      setInput(history[nextCursor] ?? '')
      return
    }

    if (event.key === 'ArrowDown') {
      if (historyCursor === null) return
      event.preventDefault()
      const nextCursor = historyCursor + 1
      if (nextCursor >= history.length) {
        setHistoryCursor(null)
        setInput('')
      } else {
        setHistoryCursor(nextCursor)
        setInput(history[nextCursor] ?? '')
      }
      return
    }

    if (event.key === 'Tab') {
      event.preventDefault()
      const token = input.trim().toLowerCase()
      if (!token) return
      const matches = commands
        .map((cmd) => cmd.name)
        .filter((name) => name.startsWith(token))

      if (matches.length === 1) {
        setInput(matches[0]!)
      } else if (matches.length > 1) {
        setLines((prev) => [
          ...prev,
          createTerminalLine('input', `${PROMPT_LABEL} ${input}`),
          createTerminalLine('system', `Suggestions: ${matches.join('   ')}`),
        ])
      }
    }
  }

  const handleSurfaceClick = () => {
    const selection = typeof window !== 'undefined' ? window.getSelection() : null
    if (selection && selection.toString().length > 0) {
      return
    }
    inputRef.current?.focus()
  }

  return (
    <section
      id="terminal"
      aria-labelledby="terminal-heading"
      className="relative w-full scroll-mt-20 overflow-x-clip bg-transparent py-20 sm:py-24 lg:py-28"
    >
      <div aria-hidden="true" className="hf-hairline absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_70%_at_50%_48%,rgba(3,5,8,0.74)_0%,rgba(3,5,8,0.44)_66%,transparent_100%)]"
      />

      <div className="layout-container relative z-10">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="hf-eyebrow text-accent">Interactive Console</p>
            <h2
              id="terminal-heading"
              className="mt-4 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-fg"
            >
              Developer Terminal<span className="text-accent">.</span>
            </h2>
          </div>

          <p className="max-w-[28rem] text-[0.925rem] leading-[1.65] text-fg-muted">
            Query verified portfolio details using familiar commands. Read-only
            browser shell—no arbitrary code or server execution.
          </p>
        </div>

        {/* Architectural terminal shell */}
        <div className="overflow-hidden rounded-[2px] border border-white/[0.12] bg-[#040708]/92 shadow-[0_24px_64px_-28px_rgba(0,0,0,0.8)]">
          {/* Header chrome */}
          <div className="flex flex-nowrap items-center justify-between gap-2.5 border-b border-white/[0.09] bg-[#060a0d] px-3.5 py-3 sm:gap-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-2 font-mono text-[0.65rem] tracking-[0.12em] text-fg-secondary uppercase sm:gap-2.5 sm:text-[0.6875rem] sm:tracking-[0.16em]">
              <TerminalIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span className="truncate">shiva@portfolio</span>
              <span aria-hidden="true" className="hidden text-white/25 sm:inline">/</span>
              <span className="hidden text-[#00D9FF] sm:inline">shell</span>
              <span className="hf-status-dot ml-0.5 sm:ml-1" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={handleClearClick}
              aria-label="Clear terminal output"
              className="hf-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] border border-white/[0.12] px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.14em] text-fg-muted uppercase transition-colors hover:border-accent/50 hover:text-accent sm:tracking-[0.16em]"
            >
              <RotateCcw aria-hidden="true" className="h-3 w-3" />
              <span>Clear</span>
            </button>
          </div>

          {/* Scrollable output viewport */}
          <div
            ref={scrollRef}
            onClick={handleSurfaceClick}
            role="log"
            aria-live="polite"
            aria-label="Terminal output"
            className="h-[19rem] overflow-y-auto overscroll-contain px-4 py-4 font-mono text-[0.78rem] leading-[1.68] sm:h-[22rem] sm:px-5 sm:text-[0.82rem]"
          >
            {lines.length === 0 ? (
              <p className="text-fg-muted/75">
                Terminal cleared. Type &ldquo;help&rdquo; to list commands.
              </p>
            ) : (
              <div className="space-y-2.5">
                {lines.map((line) => (
                  <pre
                    key={line.id}
                    className={`whitespace-pre-wrap break-words font-mono ${LINE_STYLE_MAP[line.kind]}`}
                  >
                    {line.content}
                  </pre>
                ))}
              </div>
            )}
          </div>

          {/* Prompt input form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2.5 border-t border-white/[0.09] bg-[#030506] px-4 py-3 sm:px-5"
          >
            <label
              htmlFor="developer-terminal-input"
              className="shrink-0 font-mono text-[0.75rem] font-medium text-accent sm:text-[0.8125rem]"
            >
              <span className="hidden sm:inline">{PROMPT_LABEL}</span>
              <span className="sm:hidden">$</span>
            </label>

            <input
              ref={inputRef}
              id="developer-terminal-input"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='type "help" and press Enter'
              className="min-w-0 flex-1 bg-transparent font-mono text-[0.875rem] text-fg placeholder:text-fg-muted/70 focus:outline-none sm:text-[0.82rem]"
            />

            <button
              type="submit"
              aria-label="Execute command"
              className="hf-focus-ring inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-[2px] border border-accent/35 bg-accent/[0.06] px-2.5 font-mono text-[0.625rem] tracking-[0.14em] text-accent uppercase transition-colors hover:border-accent hover:bg-accent hover:text-[#030504]"
            >
              <CornerDownLeft aria-hidden="true" className="h-3 w-3" />
              <span className="hidden sm:inline">Run</span>
            </button>
          </form>

          {/* Touch-friendly quick command chips */}
          <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] bg-[#040708] px-4 py-2.5 sm:px-5">
            <span className="mr-1 font-mono text-[0.625rem] tracking-[0.16em] text-fg-muted/75 uppercase">
              Quick:
            </span>
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => executeRawCommand(cmd)}
                className="hf-focus-ring cursor-pointer rounded-[2px] border border-white/[0.1] px-2.5 py-1 font-mono text-[0.65rem] tracking-[0.1em] text-fg-secondary transition-colors hover:border-accent/55 hover:text-accent"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default DeveloperTerminal
