/**
 * Centralized TypeScript design tokens for the HYBRID FUTURE identity:
 * Cinematic Architecture × Sci-Fi Intelligence.
 *
 * Mirrors `src/styles/globals.css` so UI components, Canvas environments,
 * shaders, and animation timelines share one canonical set of values.
 */

export const HF_COLORS = {
  bg: {
    deep: '#030504',
    navy: '#04070D',
    elevated: '#070B0F',
    surface: '#0A0F14',
    fog: '#030508',
  },
  accent: {
    /** Primary identity, active markers, primary CTAs, milestone highlight. */
    emerald: '#39FF14',
    emeraldDim: '#1F8A0C',
    /** Secondary intelligence, technical systems, hackathons, About planes. */
    cyan: '#00D9FF',
    /** Secondary depth, skills cadence, leadership milestones. */
    violet: '#A855F7',
    /** Architectural white for eclipses, precision rules, primary ink. */
    archWhite: '#F5F7FF',
    /** Controlled supporting showcase cues (never dominant globally). */
    amber: '#FF8A3D',
    rose: '#FF4D9D',
  },
  ink: {
    primary: '#F5F7FF',
    secondary: '#CFD7D4',
    muted: '#8C9A90',
  },
  border: {
    subtle: 'rgba(245, 247, 255, 0.09)',
    strong: 'rgba(245, 247, 255, 0.20)',
    emerald: 'rgba(57, 255, 20, 0.18)',
  },
} as const

/**
 * Color-by-purpose map tying chapters & routes to one restrained lead hue.
 */
export const CHAPTER_ACCENTS = {
  home: HF_COLORS.accent.emerald,
  about: HF_COLORS.accent.cyan,
  skills: HF_COLORS.accent.violet,
  projects: HF_COLORS.accent.amber,
  education: HF_COLORS.accent.emerald,
  hackathons: HF_COLORS.accent.cyan,
  achievements: HF_COLORS.accent.emerald,
  contact: HF_COLORS.accent.archWhite,
} as const

export const HF_TYPOGRAPHY = {
  display: '"Space Grotesk", "Inter", ui-sans-serif, system-ui, sans-serif',
  body: '"Inter", ui-sans-serif, system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  scale: {
    hero: 'clamp(2.2rem, 5.4vw, 4.75rem)',
    section: 'clamp(2.1rem, 4.4vw, 3.6rem)',
    pageTitle: 'clamp(2.25rem, 4.8vw, 4rem)',
    eyebrow: '0.6875rem',
    meta: '0.72rem',
  },
  tracking: {
    display: '-0.03em',
    eyebrow: '0.26em',
    meta: '0.16em',
  },
} as const

export const HF_LAYOUT = {
  maxWidth: '90rem',
  gutter: 'clamp(1.25rem, 4vw, 4rem)',
  navHeightPx: {
    mobile: 72,
    desktop: 80,
  },
  radius: {
    architectural: '2px',
    control: '4px',
  },
} as const

export const HF_Z_INDEX = {
  canvas: 0,
  content: 10,
  navbar: 40,
  intro: 50,
  skipLink: 60,
} as const
