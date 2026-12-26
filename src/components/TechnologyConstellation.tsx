import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import {
  SKILLS_CONTENT,
  type SkillCategory,
  type SkillCategoryId,
} from '../data/skills.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { FRAMER_EASE, FRAMER_TRANSITION } from '../lib/motion.ts'

type ClusterAccent = 'emerald' | 'cyan' | 'violet'

interface AccentPalette {
  readonly hex: string
  readonly dimHex: string
  readonly textClass: string
}

const ACCENT_MAP: Readonly<Record<ClusterAccent, AccentPalette>> = {
  emerald: {
    hex: '#39FF14',
    dimHex: 'rgba(57, 255, 20, 0.24)',
    textClass: 'text-accent',
  },
  cyan: {
    hex: '#00D9FF',
    dimHex: 'rgba(0, 217, 255, 0.24)',
    textClass: 'text-[#00D9FF]',
  },
  violet: {
    hex: '#A855F7',
    dimHex: 'rgba(168, 85, 247, 0.26)',
    textClass: 'text-[#C084FC]',
  },
}

const CATEGORY_ACCENTS: Readonly<Record<SkillCategoryId, ClusterAccent>> = {
  languages: 'emerald',
  frontend: 'cyan',
  backend: 'cyan',
  databases: 'emerald',
  'ai-ml': 'violet',
  cybersecurity: 'emerald',
  'cloud-serverless': 'cyan',
  'tools-platforms': 'violet',
}

interface ClusterAnchor {
  readonly cx: number
  readonly cy: number
  readonly shortLabel: string
  readonly radiusX: number
  readonly radiusY: number
}

// Carefully spaced architectural cluster coordinates inside a 1000 × 600 field
// tuned so HTML node pills never overlap even at 1280px (xl) viewport width.
const CLUSTER_ANCHORS: Readonly<Record<SkillCategoryId, ClusterAnchor>> = {
  languages: { cx: 145, cy: 135, shortLabel: 'Languages', radiusX: 98, radiusY: 50 },
  frontend: { cx: 505, cy: 165, shortLabel: 'Frontend', radiusX: 168, radiusY: 90 },
  backend: { cx: 855, cy: 145, shortLabel: 'Backend', radiusX: 96, radiusY: 52 },
  'ai-ml': { cx: 150, cy: 350, shortLabel: 'AI & ML', radiusX: 84, radiusY: 46 },
  cybersecurity: { cx: 495, cy: 365, shortLabel: 'Cybersecurity', radiusX: 132, radiusY: 52 },
  databases: { cx: 845, cy: 350, shortLabel: 'Databases', radiusX: 92, radiusY: 48 },
  'cloud-serverless': { cx: 185, cy: 508, shortLabel: 'Cloud & Serverless', radiusX: 64, radiusY: 34 },
  'tools-platforms': { cx: 660, cy: 504, shortLabel: 'Tools & Platforms', radiusX: 165, radiusY: 48 },
}

const SHORT_NAMES: Readonly<Record<string, string>> = {
  'Vercel Serverless Functions': 'Vercel Fn',
  'Supabase (PostgreSQL)': 'Supabase',
  'Neon Serverless PostgreSQL': 'Neon PG',
  'Google Gemini API (@google/genai)': 'Gemini API',
  'Multi-Agent Workflows': 'Multi-Agent',
  'Attack & Defense Simulation Modeling': 'Attack Sim',
  'Cloudflare Workers': 'CF Workers',
  'React Three Fiber': 'R3F',
  'Framer Motion': 'Framer',
  'HTML & CSS': 'HTML/CSS',
  'Lucide React': 'Lucide',
}

interface ConstellationNode {
  readonly id: string
  readonly name: string
  readonly shortLabel: string
  readonly verifiedIn: string
  readonly category: SkillCategory
  readonly accent: ClusterAccent
  readonly x: number
  readonly y: number
  readonly projects: readonly string[]
}

interface ConstellationEdge {
  readonly id: string
  readonly source: string
  readonly target: string
  readonly sameCategory: boolean
}

function extractSharedScopes(verifiedIn: string): readonly string[] {
  const lower = verifiedIn.toLowerCase()
  const scopes: string[] = []
  if (lower.includes('cybershadow')) scopes.push('cybershadow')
  if (lower.includes('eventpilot')) scopes.push('eventpilot-ai')
  if (lower.includes('dsseduai')) scopes.push('dsseduai')
  if (lower.includes('project arise')) scopes.push('project-arise')
  if (lower.includes('portfolio')) scopes.push('portfolio')
  if (lower.includes('all public') || lower.includes('all web')) {
    scopes.push('cybershadow', 'eventpilot-ai', 'dsseduai')
  }
  return Array.from(new Set(scopes))
}

function computeNodePosition(
  anchor: ClusterAnchor,
  index: number,
  total: number,
): { x: number; y: number } {
  if (total === 1) {
    return { x: anchor.cx, y: anchor.cy }
  }
  if (total === 2) {
    return {
      x: anchor.cx + (index === 0 ? -anchor.radiusX * 0.72 : anchor.radiusX * 0.72),
      y: anchor.cy + (index === 0 ? -24 : 26),
    }
  }
  if (total === 3) {
    const offsets: readonly [number, number][] = [
      [-anchor.radiusX * 0.78, -20],
      [anchor.radiusX * 0.78, -16],
      [0, anchor.radiusY * 0.8],
    ]
    const [dx, dy] = offsets[index] ?? [0, 0]
    return { x: anchor.cx + dx, y: anchor.cy + dy }
  }
  if (total === 4) {
    // Clean 2×2 architectural grid (e.g. Cybersecurity cluster)
    const col = index % 2
    const row = Math.floor(index / 2)
    return {
      x: anchor.cx + (col === 0 ? -98 : 98),
      y: anchor.cy + (row === 0 ? -30 : 30),
    }
  }
  if (total === 6) {
    // Clean 2×3 staggered architectural row for Tools & Platforms
    const col = index % 3
    const row = Math.floor(index / 3)
    return {
      x: anchor.cx + (col - 1) * (anchor.radiusX * 0.84),
      y: anchor.cy + (row === 0 ? -24 : 26) + (col === 1 ? -4 : 4),
    }
  }
  // 9-node balanced 3×3 constellation lattice for Frontend Development
  const col = index % 3
  const row = Math.floor(index / 3)
  return {
    x: anchor.cx + (col - 1) * 134 + (row === 1 ? 6 : -4),
    y: anchor.cy + (row - 1) * 60,
  }
}

function buildGraph(): {
  nodes: readonly ConstellationNode[]
  edges: readonly ConstellationEdge[]
} {
  const nodes: ConstellationNode[] = []

  for (const category of SKILLS_CONTENT.categories) {
    const anchor = CLUSTER_ANCHORS[category.id]
    const accent = CATEGORY_ACCENTS[category.id]

    category.items.forEach((skill, idx) => {
      const pos = computeNodePosition(anchor, idx, category.items.length)
      const slug = `${category.id}-${skill.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
      nodes.push({
        id: slug,
        name: skill.name,
        shortLabel: SHORT_NAMES[skill.name] ?? skill.name,
        verifiedIn: skill.verifiedIn,
        category,
        accent,
        x: pos.x,
        y: pos.y,
        projects: extractSharedScopes(skill.verifiedIn),
      })
    })
  }

  const edges: ConstellationEdge[] = []
  const seen = new Set<string>()
  const addEdge = (a: string, b: string, sameCategory: boolean) => {
    const key = a < b ? `${a}::${b}` : `${b}::${a}`
    if (seen.has(key) || a === b) return
    seen.add(key)
    edges.push({ id: key, source: a, target: b, sameCategory })
  }

  // Intra-cluster chain links (subtle constellation backbone)
  for (const category of SKILLS_CONTENT.categories) {
    const groupNodes = nodes.filter((n) => n.category.id === category.id)
    for (let i = 0; i < groupNodes.length - 1; i += 1) {
      addEdge(groupNodes[i]!.id, groupNodes[i + 1]!.id, true)
    }
  }

  // Cross-cluster relationship links derived strictly from shared verified provenance
  const crossPairs: readonly [string, string][] = [
    ['TypeScript', 'React'],
    ['JavaScript', 'React'],
    ['Python', 'FastAPI'],
    ['FastAPI', 'Pydantic'],
    ['FastAPI', 'Supabase (PostgreSQL)'],
    ['FastAPI', 'Google Gemini API (@google/genai)'],
    ['Google Gemini API (@google/genai)', 'Multi-Agent Workflows'],
    ['Google Gemini API (@google/genai)', 'Attack & Defense Simulation Modeling'],
    ['React', 'Vercel'],
    ['FastAPI', 'Render'],
    ['Vercel Serverless Functions', 'Vercel'],
    ['Neon Serverless PostgreSQL', 'Cloudflare Workers'],
    ['Three.js', 'React Three Fiber'],
    ['Git', 'GitHub'],
    ['React', 'Vite'],
  ]

  for (const [nameA, nameB] of crossPairs) {
    const nodeA = nodes.find((n) => n.name === nameA)
    const nodeB = nodes.find((n) => n.name === nameB)
    if (nodeA && nodeB) {
      addEdge(nodeA.id, nodeB.id, nodeA.category.id === nodeB.category.id)
    }
  }

  return { nodes, edges }
}

/**
 * Interactive Hybrid Future Technology Constellation.
 * Refined SVG + semantic DOM architecture layered over the persistent Violet
 * 3D chapter environment — zero nested Canvas, zero proficiency bars, zero
 * invented technologies.
 */
export function TechnologyConstellation() {
  const reducedMotion = useReducedMotion()
  const { nodes, edges } = useMemo(() => buildGraph(), [])

  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryId | 'all'>('all')
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)

  const nodeMap = useMemo(
    () => new Map(nodes.map((node) => [node.id, node])),
    [nodes],
  )

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null

  const relatedNodeIds = useMemo(() => {
    if (!selectedNode) return new Set<string>()
    const set = new Set<string>()
    for (const edge of edges) {
      if (edge.source === selectedNode.id) set.add(edge.target)
      if (edge.target === selectedNode.id) set.add(edge.source)
    }
    return set
  }, [edges, selectedNode])

  const relatedNodes = useMemo(
    () =>
      Array.from(relatedNodeIds)
        .map((id) => nodeMap.get(id))
        .filter((n): n is ConstellationNode => Boolean(n)),
    [nodeMap, relatedNodeIds],
  )

  const handleSelectCategory = (categoryId: SkillCategoryId | 'all') => {
    setSelectedCategory(categoryId)
    if (categoryId !== 'all' && selectedNode && selectedNode.category.id !== categoryId) {
      setSelectedNodeId(null)
    }
  }

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId((prev) => (prev === nodeId ? null : nodeId))
  }

  const handleReset = () => {
    setSelectedCategory('all')
    setSelectedNodeId(null)
  }

  const hasActiveFilter = selectedCategory !== 'all' || selectedNodeId !== null

  const isNodeEmphasized = (node: ConstellationNode): boolean => {
    if (selectedNode) {
      return node.id === selectedNode.id || relatedNodeIds.has(node.id)
    }
    if (selectedCategory !== 'all') {
      return node.category.id === selectedCategory
    }
    return true
  }

  const mobileVisibleNodes = useMemo(
    () =>
      selectedCategory === 'all'
        ? nodes
        : nodes.filter((node) => node.category.id === selectedCategory),
    [nodes, selectedCategory],
  )

  return (
    <div className="mt-12 sm:mt-14">
      {/* Category cluster filter rail + reset control */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-b border-white/[0.1] py-4">
        <div
          role="group"
          aria-label="Filter technology constellation by category"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => handleSelectCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`hf-focus-ring cursor-pointer rounded-[2px] border px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.14em] uppercase transition-colors ${
              selectedCategory === 'all'
                ? 'border-accent bg-accent/12 text-accent'
                : 'border-white/[0.12] text-fg-muted hover:border-white/35 hover:text-fg'
            }`}
          >
            All ({nodes.length})
          </button>

          {SKILLS_CONTENT.categories.map((category) => {
            const isActive = selectedCategory === category.id
            const palette = ACCENT_MAP[CATEGORY_ACCENTS[category.id]]
            const shortLabel = CLUSTER_ANCHORS[category.id].shortLabel

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleSelectCategory(category.id)}
                aria-pressed={isActive}
                style={
                  isActive
                    ? {
                        borderColor: palette.hex,
                        color: palette.hex,
                        backgroundColor: `${palette.hex}18`,
                      }
                    : undefined
                }
                className={`hf-focus-ring cursor-pointer rounded-[2px] border px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.12em] uppercase transition-colors ${
                  isActive
                    ? ''
                    : 'border-white/[0.12] text-fg-muted hover:border-white/35 hover:text-fg'
                }`}
              >
                {shortLabel}
              </button>
            )
          })}
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={handleReset}
            className="hf-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-white/[0.16] px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.14em] text-fg-secondary uppercase transition-colors hover:border-accent/60 hover:text-accent"
          >
            <RotateCcw aria-hidden="true" className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Main layout: Interactive constellation + Inspector */}
      <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-12 xl:items-start">
        {/* DESKTOP (xl+): Spatial SVG Constellation + accessible node buttons */}
        <div className="relative hidden overflow-hidden rounded-[2px] border border-white/[0.1] bg-[#04070a]/72 xl:col-span-8 xl:block">
          <div aria-hidden="true" className="hf-grid-overlay absolute inset-0 opacity-45" />

          <div className="relative aspect-[1000/600] w-full">
            {/* SVG architectural connections & subtle cluster rings */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 600"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {/* Restrained cluster reference halos */}
              {SKILLS_CONTENT.categories.map((cat) => {
                const anchor = CLUSTER_ANCHORS[cat.id]
                const palette = ACCENT_MAP[CATEGORY_ACCENTS[cat.id]]
                const active = selectedCategory === 'all' || selectedCategory === cat.id

                return (
                  <g
                    key={cat.id}
                    opacity={active ? (selectedNode ? 0.35 : 0.65) : 0.14}
                    style={{ transition: 'opacity 280ms ease' }}
                  >
                    <ellipse
                      cx={anchor.cx}
                      cy={anchor.cy}
                      rx={anchor.radiusX + 26}
                      ry={anchor.radiusY + 20}
                      fill="none"
                      stroke={palette.dimHex}
                      strokeWidth="1"
                      strokeDasharray="3 5"
                    />
                    <text
                      x={anchor.cx}
                      y={anchor.cy - anchor.radiusY - 28}
                      textAnchor="middle"
                      fill={palette.hex}
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                      letterSpacing="2"
                      opacity="0.78"
                    >
                      {`${cat.index} · ${anchor.shortLabel.toUpperCase()}`}
                    </text>
                  </g>
                )
              })}

              {/* Relationship lines */}
              {edges.map((edge) => {
                const a = nodeMap.get(edge.source)
                const b = nodeMap.get(edge.target)
                if (!a || !b) return null

                const connectedToSelected =
                  selectedNode &&
                  (edge.source === selectedNode.id || edge.target === selectedNode.id)
                const inSelectedCategory =
                  selectedCategory !== 'all' &&
                  a.category.id === selectedCategory &&
                  b.category.id === selectedCategory

                let stroke = 'rgba(245, 247, 255, 0.1)'
                let strokeWidth = edge.sameCategory ? 1 : 0.75
                let opacity = selectedNode || selectedCategory !== 'all' ? 0.14 : 0.55

                if (connectedToSelected) {
                  stroke = ACCENT_MAP[selectedNode.accent].hex
                  strokeWidth = 1.6
                  opacity = 0.92
                } else if (inSelectedCategory) {
                  stroke = ACCENT_MAP[a.accent].hex
                  strokeWidth = 1.25
                  opacity = 0.65
                }

                return (
                  <line
                    key={edge.id}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={connectedToSelected && !reducedMotion ? '5 4' : undefined}
                    opacity={opacity}
                    style={{ transition: 'opacity 260ms ease, stroke 260ms ease' }}
                  />
                )
              })}
            </svg>

            {/* Accessible interactive HTML node buttons positioned over exact SVG coordinates */}
            {nodes.map((node) => {
              const isSelected = selectedNode?.id === node.id
              const isRelated = relatedNodeIds.has(node.id)
              const emphasized = isNodeEmphasized(node)
              const palette = ACCENT_MAP[node.accent]

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectNode(node.id)}
                  aria-pressed={isSelected}
                  aria-label={`${node.name}, ${node.category.title}`}
                  style={{
                    left: `${(node.x / 1000) * 100}%`,
                    top: `${(node.y / 600) * 100}%`,
                    transform: 'translate(-50%, -50%)',
                    borderColor: isSelected
                      ? palette.hex
                      : isRelated
                        ? palette.hex
                        : 'rgba(245, 247, 255, 0.2)',
                    backgroundColor: isSelected
                      ? `${palette.hex}22`
                      : isRelated
                        ? `${palette.hex}12`
                        : 'rgba(5, 9, 11, 0.9)',
                    opacity: emphasized ? 1 : 0.24,
                  }}
                  className="hf-focus-ring absolute inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[0.6rem] whitespace-nowrap text-fg transition-[opacity,border-color,background-color] duration-250 hover:border-white/60 2xl:px-2.5 2xl:py-1 2xl:text-[0.64rem]"
                >
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: isSelected || isRelated ? palette.hex : `${palette.hex}b5`,
                      boxShadow: isSelected ? `0 0 8px ${palette.hex}` : undefined,
                    }}
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                  />
                  <span>{node.shortLabel}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* MOBILE, TABLET & COMPACT LAPTOP (< xl): Touch-friendly cluster node list */}
        <div className="space-y-4 xl:hidden">
          <ul
            aria-label="Selectable technology nodes"
            className="flex flex-wrap gap-2"
          >
            {mobileVisibleNodes.map((node) => {
              const isSelected = selectedNode?.id === node.id
              const isRelated = relatedNodeIds.has(node.id)
              const palette = ACCENT_MAP[node.accent]

              return (
                <li key={node.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectNode(node.id)}
                    aria-pressed={isSelected}
                    style={{
                      borderColor:
                        isSelected || isRelated
                          ? palette.hex
                          : 'rgba(245, 247, 255, 0.16)',
                      backgroundColor: isSelected
                        ? `${palette.hex}20`
                        : isRelated
                          ? `${palette.hex}10`
                          : 'rgba(6, 10, 14, 0.85)',
                    }}
                    className="hf-focus-ring inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[2px] border px-3 py-2 font-mono text-[0.72rem] text-fg transition-colors"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: palette.hex }}
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                    />
                    <span>{node.name}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Selected technology Inspector Panel */}
        <aside
          aria-live="polite"
          aria-label="Selected technology details"
          className="rounded-[2px] border border-white/[0.12] bg-[#05090b]/84 p-6 xl:col-span-4 xl:sticky xl:top-28"
        >
          <AnimatePresence mode="wait">
            {selectedNode ? (
              <motion.div
                key={selectedNode.id}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={
                  reducedMotion ? FRAMER_TRANSITION.reduced : FRAMER_TRANSITION.hover
                }
              >
                <p
                  className={`font-mono text-[0.65rem] font-medium tracking-[0.22em] uppercase ${
                    ACCENT_MAP[selectedNode.accent].textClass
                  }`}
                >
                  {selectedNode.category.index} · {selectedNode.category.title}
                </p>

                <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-fg">
                  {selectedNode.name}
                </h3>

                <p className="mt-3 text-[0.9rem] leading-[1.65] text-fg-muted">
                  {selectedNode.category.summary}
                </p>

                <div className="mt-5 border-t border-white/[0.08] pt-4">
                  <p className="font-mono text-[0.625rem] tracking-[0.2em] text-fg-muted uppercase">
                    Verified In
                  </p>
                  <p className="mt-1.5 font-mono text-[0.78rem] leading-[1.6] text-fg/92">
                    {selectedNode.verifiedIn}
                  </p>
                </div>

                {relatedNodes.length > 0 && (
                  <div className="mt-5 border-t border-white/[0.08] pt-4">
                    <p className="mb-2.5 font-mono text-[0.625rem] tracking-[0.2em] text-fg-muted uppercase">
                      Connected Technologies
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {relatedNodes.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => setSelectedNodeId(rel.id)}
                          className="hf-focus-ring cursor-pointer rounded-[2px] border border-white/[0.12] px-2.5 py-1 font-mono text-[0.65rem] text-fg-secondary transition-colors hover:border-accent/55 hover:text-accent"
                        >
                          {rel.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
                  className="hf-focus-ring mt-6 inline-flex cursor-pointer items-center gap-1.5 font-mono text-[0.65rem] tracking-[0.16em] text-fg-muted uppercase transition-colors hover:text-fg"
                >
                  <RotateCcw aria-hidden="true" className="h-3 w-3" />
                  <span>Clear Selection</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="empty-inspector"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={
                  reducedMotion
                    ? FRAMER_TRANSITION.reduced
                    : { duration: 0.24, ease: FRAMER_EASE.architectural }
                }
              >
                <p className="font-mono text-[0.65rem] tracking-[0.22em] text-[#C084FC] uppercase">
                  Constellation Inspector
                </p>
                <h3 className="mt-3 font-display text-xl font-medium tracking-[-0.018em] text-fg">
                  Select a technology node
                </h3>
                <p className="mt-2.5 text-[0.9rem] leading-[1.68] text-fg-muted">
                  Choose any verified node to inspect its category, provenance,
                  and connected technologies across my stack.
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-5 font-mono text-[0.72rem]">
                  <div>
                    <dt className="text-[0.625rem] tracking-[0.16em] text-fg-muted uppercase">
                      Domains
                    </dt>
                    <dd className="mt-1 text-lg font-medium text-fg">
                      {String(SKILLS_CONTENT.categories.length).padStart(2, '0')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.625rem] tracking-[0.16em] text-fg-muted uppercase">
                      Verified Nodes
                    </dt>
                    <dd className="mt-1 text-lg font-medium text-accent">
                      {String(nodes.length).padStart(2, '0')}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/[0.08] pt-4 font-mono text-[0.625rem] tracking-[0.12em] text-fg-muted uppercase">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    Core &amp; Data
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" aria-hidden="true" />
                    UI &amp; Runtime
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#A855F7]" aria-hidden="true" />
                    AI &amp; Ecosystem
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  )
}

export default TechnologyConstellation
