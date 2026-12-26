import { useMemo } from 'react'

export interface LetterFragmentSpec {
  readonly id: string
  readonly clipId: string
  readonly glyph: string
  readonly centerX: number
  readonly polygonPoints: string
  readonly fromX: number
  readonly fromY: number
  readonly fromRotate: number
  readonly fromScale: number
  readonly delay: number
}

interface GlyphSlot {
  readonly ch: string
  readonly x: number
  readonly w: number
}

// Carefully kerned display layout inside a 920 × 190 viewBox, centered at x = 460.
const GLYPH_SLOTS: readonly GlyphSlot[] = [
  { ch: 'S', x: 64, w: 96 },
  { ch: 'H', x: 168, w: 98 },
  { ch: 'I', x: 274, w: 46 },
  { ch: 'V', x: 328, w: 98 },
  { ch: 'A', x: 432, w: 98 },
  // Clean word gap between SHIVA and SAI
  { ch: 'S', x: 582, w: 96 },
  { ch: 'A', x: 686, w: 98 },
  { ch: 'I', x: 792, w: 46 },
]

// Exact vertical span covering full glyph cap-height + stroke inside 920 × 190
const GLYPH_TOP = 16
const GLYPH_BOT = 172

function seeded(seed: number): number {
  const v = Math.sin(seed * 91.7 + 47.3) * 43758.5453123
  return v - Math.floor(v)
}

/**
 * Generates deterministic SVG userSpaceOnUse <clipPath> fragments for the
 * cinematic Phase 1 "SHIVA SAI" letter-fragment assembly reveal.
 */
function buildShivaSaiFragments(): readonly LetterFragmentSpec[] {
  const out: LetterFragmentSpec[] = []

  GLYPH_SLOTS.forEach((slot, gIdx) => {
    const pad = 12
    const x0 = slot.x - pad
    const x1 = slot.x + slot.w + pad
    const cx = slot.x + slot.w / 2

    // 3 interlocking diagonal shard cuts per letter (zero gaps when assembled)
    const cutALeft = gIdx % 2 === 0 ? 78 : 66
    const cutARight = gIdx % 2 === 0 ? 64 : 78
    const cutBLeft = gIdx % 2 === 0 ? 114 : 124
    const cutBRight = gIdx % 2 === 0 ? 124 : 112

    const polygons = [
      `${x0},${GLYPH_TOP} ${x1},${GLYPH_TOP} ${x1},${cutARight} ${x0},${cutALeft}`,
      `${x0},${cutALeft} ${x1},${cutARight} ${x1},${cutBRight} ${x0},${cutBLeft}`,
      `${x0},${cutBLeft} ${x1},${cutBRight} ${x1},${GLYPH_BOT} ${x0},${GLYPH_BOT}`,
    ]

    polygons.forEach((polygonPoints, sIdx) => {
      const seed = gIdx * 17 + sIdx * 31 + 5
      const dirX = seeded(seed) * 2 - 1
      const spreadY = sIdx === 0 ? -1 : sIdx === 2 ? 1 : seeded(seed + 3) > 0.5 ? -0.45 : 0.45
      const fromX = Math.round((dirX * 82 + (gIdx - 3.5) * 18) * 10) / 10
      const fromY = Math.round((spreadY * (58 + seeded(seed + 7) * 46)) * 10) / 10
      const fromRotate = Math.round(((seeded(seed + 11) * 2 - 1) * 26) * 10) / 10
      const fromScale = Math.round((0.86 + seeded(seed + 13) * 0.22) * 100) / 100
      const delay = Math.round((gIdx * 0.05 + sIdx * 0.03) * 1000) / 1000

      out.push({
        id: `frag-${gIdx}-${sIdx}`,
        clipId: `ss-frag-clip-${gIdx}-${sIdx}`,
        glyph: slot.ch,
        centerX: cx,
        polygonPoints,
        fromX,
        fromY,
        fromRotate,
        fromScale,
        delay,
      })
    })
  })

  return out
}

export interface LetterFragmentStageProps {
  reducedMotion?: boolean
}

/**
 * Pure vector SVG geometric letter-fragment assembly composition for "SHIVA SAI".
 * Uses userSpaceOnUse <clipPath> slices for cross-browser precision at every DPR.
 * White/silver architectural gradients with restrained #39FF14 emerald rim glow.
 */
export function LetterFragmentStage({
  reducedMotion = false,
}: LetterFragmentStageProps) {
  const fragments = useMemo(() => buildShivaSaiFragments(), [])

  return (
    <div
      data-reveal-stage
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 opacity-0 sm:px-8"
    >
      {/* Subtle centered emerald ambient illumination */}
      <div
        data-reveal-glow
        className="pointer-events-none absolute h-[clamp(14rem,32vw,26rem)] w-[clamp(18rem,58vw,50rem)] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(57,255,20,0.16)_0%,rgba(57,255,20,0.045)_46%,transparent_76%)] blur-2xl"
      />

      {/* Precision architectural horizontal hairline frame */}
      <div className="relative flex w-full max-w-[min(92vw,58rem)] flex-col items-center">
        <div
          data-reveal-rule-top
          className="mb-5 h-px w-full origin-center bg-gradient-to-r from-transparent via-accent/45 to-transparent sm:mb-7"
        />

        {/* Vector fragment canvas */}
        <svg
          viewBox="0 0 920 190"
          className="h-auto w-full overflow-visible drop-shadow-[0_0_24px_rgba(57,255,20,0.18)]"
          fill="none"
        >
          <defs>
            <linearGradient id="ss-silver-ink" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFF" />
              <stop offset="48%" stopColor="#DCE4E8" />
              <stop offset="100%" stopColor="#92A3AA" />
            </linearGradient>

            <linearGradient id="ss-emerald-edge" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0.92" />
              <stop offset="50%" stopColor="#D7FFD0" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#39FF14" stopOpacity="0.16" />
            </linearGradient>

            <linearGradient id="ss-reveal-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#39FF14" stopOpacity="0" />
              <stop offset="44%" stopColor="#E6FFE0" stopOpacity="0.6" />
              <stop offset="54%" stopColor="#39FF14" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#39FF14" stopOpacity="0" />
            </linearGradient>

            {/* Cross-browser userSpaceOnUse clipPath per geometric letter fragment */}
            {!reducedMotion &&
              fragments.map((frag) => (
                <clipPath key={frag.clipId} id={frag.clipId} clipPathUnits="userSpaceOnUse">
                  <polygon points={frag.polygonPoints} />
                </clipPath>
              ))}

            {/* Full wordmark clipPath for final subtle emerald sheen sweep */}
            <clipPath id="ss-wordmark-clip">
              {GLYPH_SLOTS.map((slot, idx) => (
                <text
                  key={`cp-${idx}`}
                  x={slot.x + slot.w / 2}
                  y="142"
                  textAnchor="middle"
                  fontFamily="'Space Grotesk', 'Inter', system-ui, sans-serif"
                  fontSize="138"
                  fontWeight="700"
                >
                  {slot.ch}
                </text>
              ))}
            </clipPath>
          </defs>

          {/* Animated interlocking letter fragments */}
          {!reducedMotion &&
            fragments.map((frag) => (
              <g
                key={frag.id}
                data-reveal-frag
                data-from-x={frag.fromX}
                data-from-y={frag.fromY}
                data-from-rot={frag.fromRotate}
                data-from-scale={frag.fromScale}
                data-delay={frag.delay}
                data-origin-x={frag.centerX}
                data-origin-y="95"
              >
                <g clipPath={`url(#${frag.clipId})`}>
                  <text
                    x={frag.centerX}
                    y="142"
                    textAnchor="middle"
                    fontFamily="'Space Grotesk', 'Inter', system-ui, sans-serif"
                    fontSize="138"
                    fontWeight="700"
                    fill="url(#ss-silver-ink)"
                    stroke="url(#ss-emerald-edge)"
                    strokeWidth="0.95"
                  >
                    {frag.glyph}
                  </text>
                </g>
              </g>
            ))}

          {/* Solid crisp assembled lockup fading seamlessly over fragments
              (zero micro-seams once aligned; sole visible lockup under reducedMotion) */}
          <g data-reveal-solid opacity={reducedMotion ? 1 : 0}>
            {GLYPH_SLOTS.map((slot, idx) => (
              <text
                key={`solid-${idx}`}
                x={slot.x + slot.w / 2}
                y="142"
                textAnchor="middle"
                fontFamily="'Space Grotesk', 'Inter', system-ui, sans-serif"
                fontSize="138"
                fontWeight="700"
                fill="url(#ss-silver-ink)"
                stroke="rgba(57,255,20,0.34)"
                strokeWidth="0.8"
              >
                {slot.ch}
              </text>
            ))}
          </g>

          {/* Restrained single emerald light sweep across the assembled name */}
          {!reducedMotion && (
            <g clipPath="url(#ss-wordmark-clip)">
              <rect
                data-reveal-sheen
                x="-260"
                y="0"
                width="220"
                height="190"
                fill="url(#ss-reveal-sheen)"
                opacity="0"
                transform="skewX(-18)"
              />
            </g>
          )}
        </svg>

        <div
          data-reveal-rule-bottom
          className="mt-5 h-px w-full origin-center bg-gradient-to-r from-transparent via-accent/45 to-transparent sm:mt-7"
        />

        <p
          data-reveal-subtitle
          className="mt-4 font-mono text-[0.625rem] tracking-[0.26em] text-fg-muted uppercase sm:text-[0.6875rem] sm:tracking-[0.34em]"
        >
          Full-Stack <span className="text-accent">·</span> AI <span className="text-accent">·</span> Cybersecurity
        </p>
      </div>
    </div>
  )
}

export default LetterFragmentStage
