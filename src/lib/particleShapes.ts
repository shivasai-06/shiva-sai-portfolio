export interface ParticleAttributeSet {
  readonly core: Float32Array
  readonly typography: Float32Array
  readonly knot: Float32Array
  readonly scatter: Float32Array
  readonly sizes: Float32Array
  readonly phases: Float32Array
  readonly colorMix: Float32Array
}

export const FORMATION_LABELS = ['Core', 'Identity', 'Helix'] as const

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

/**
 * Generates an architectural Fibonacci emerald sphere with a dense inner core
 * and two delicate tilted orbital particle rings.
 */
function buildCoreSpherePositions(count: number): Float32Array {
  const out = new Float32Array(count * 3)
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))

  const outerCount = Math.floor(count * 0.62)
  const innerCount = Math.floor(count * 0.2)
  const ringACount = Math.floor(count * 0.1)

  for (let i = 0; i < count; i += 1) {
    let x: number
    let y: number
    let z: number

    if (i < outerCount) {
      // Main translucent-feeling shell
      const t = i / Math.max(outerCount, 1)
      const ny = 1 - t * 2
      const ringR = Math.sqrt(Math.max(0, 1 - ny * ny))
      const theta = goldenAngle * i
      const r = 1.38 + (seededRandom(i + 11) - 0.5) * 0.14
      x = Math.cos(theta) * ringR * r
      y = ny * r
      z = Math.sin(theta) * ringR * r
    } else if (i < outerCount + innerCount) {
      // Luminous inner core cluster
      const j = i - outerCount
      const t = j / Math.max(innerCount, 1)
      const ny = 1 - t * 2
      const ringR = Math.sqrt(Math.max(0, 1 - ny * ny))
      const theta = goldenAngle * (j + 17)
      const r = 0.35 + Math.pow(seededRandom(i + 53), 0.7) * 0.52
      x = Math.cos(theta) * ringR * r
      y = ny * r
      z = Math.sin(theta) * ringR * r
    } else if (i < outerCount + innerCount + ringACount) {
      // Tilted equatorial ring A
      const j = i - (outerCount + innerCount)
      const angle = (j / Math.max(ringACount, 1)) * Math.PI * 2
      const r = 1.82 + (seededRandom(i + 97) - 0.5) * 0.08
      const rx = Math.cos(angle) * r
      const ry = (seededRandom(i + 131) - 0.5) * 0.035
      const rz = Math.sin(angle) * r
      // Tilt around X and Z
      const cosX = Math.cos(0.42)
      const sinX = Math.sin(0.42)
      const y1 = ry * cosX - rz * sinX
      const z1 = ry * sinX + rz * cosX
      const cosZ = Math.cos(-0.28)
      const sinZ = Math.sin(-0.28)
      x = rx * cosZ - y1 * sinZ
      y = rx * sinZ + y1 * cosZ
      z = z1
    } else {
      // Counter-tilted outer orbital ring B
      const ringBCount = count - (outerCount + innerCount + ringACount)
      const j = i - (outerCount + innerCount + ringACount)
      const angle = (j / Math.max(ringBCount, 1)) * Math.PI * 2
      const r = 2.08 + (seededRandom(i + 173) - 0.5) * 0.12
      const rx = Math.cos(angle) * r
      const ry = (seededRandom(i + 197) - 0.5) * 0.04
      const rz = Math.sin(angle) * r
      const cosX = Math.cos(-0.32)
      const sinX = Math.sin(-0.32)
      const y1 = ry * cosX - rz * sinX
      const z1 = ry * sinX + rz * cosX
      const cosZ = Math.cos(0.55)
      const sinZ = Math.sin(0.55)
      x = rx * cosZ - y1 * sinZ
      y = rx * sinZ + y1 * cosZ
      z = z1
    }

    out[i * 3] = x
    out[i * 3 + 1] = y
    out[i * 3 + 2] = z
  }

  return out
}

/**
 * Fallback sculptural diamond lattice if offscreen 2D canvas is unavailable.
 */
function buildDiamondFallback(count: number): Float32Array {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    const u = seededRandom(i + 211) * 2 - 1
    const v = seededRandom(i + 223) * 2 - 1
    const w = seededRandom(i + 227) * 2 - 1
    const norm = Math.abs(u) + Math.abs(v) + Math.abs(w) || 1
    const scale = 1.45 + (seededRandom(i + 229) - 0.5) * 0.16
    out[i * 3] = (u / norm) * scale
    out[i * 3 + 1] = (v / norm) * scale * 1.15
    out[i * 3 + 2] = (w / norm) * scale * 0.72
  }
  return out
}

/**
 * Samples crisp stacked "SHIVA SAI" typography into 3D particle coordinates
 * using a high-resolution offscreen 2D canvas with deterministic selection.
 */
function buildTypographyPositions(count: number): Float32Array {
  if (typeof document === 'undefined') {
    return buildDiamondFallback(count)
  }

  const width = 640
  const height = 300
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })

  if (!ctx) {
    return buildDiamondFallback(count)
  }

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Crisp bold geometric typography for unmistakable "SHIVA SAI" readability
  ctx.font = '800 124px "Space Grotesk", "Inter", system-ui, sans-serif'
  ctx.fillText('SHIVA', width / 2, height * 0.31)

  ctx.font = '800 124px "Space Grotesk", "Inter", system-ui, sans-serif'
  ctx.fillText('SAI', width / 2, height * 0.7)

  // Refined thin underline accent beneath the wordmark
  ctx.fillRect(width * 0.29, height * 0.915, width * 0.42, 4)

  const image = ctx.getImageData(0, 0, width, height).data
  const candidates: Array<[number, number]> = []
  const step = 2

  for (let py = 0; py < height; py += step) {
    for (let px = 0; px < width; px += step) {
      const alpha = image[(py * width + px) * 4 + 3]
      if (alpha !== undefined && alpha > 120) {
        candidates.push([px, py])
      }
    }
  }

  if (candidates.length === 0) {
    return buildDiamondFallback(count)
  }

  const out = new Float32Array(count * 3)
  const worldWidth = 3.72
  const worldHeight = worldWidth * (height / width)

  // Dedicate 96% of particles to sharp, legible letterforms; 4% ambient depth halo.
  const textParticleCount = Math.floor(count * 0.96)

  for (let i = 0; i < count; i += 1) {
    if (i < textParticleCount) {
      const idx = Math.floor(seededRandom(i * 3 + 17) * candidates.length)
      const point = candidates[idx] ?? [width / 2, height / 2]
      const jitterX = (seededRandom(i + 307) - 0.5) * 0.011
      const jitterY = (seededRandom(i + 313) - 0.5) * 0.011
      const nx = (point[0] / width - 0.5) * worldWidth + jitterX
      const ny = -(point[1] / height - 0.5) * worldHeight + jitterY

      // Tight multi-plane extrusion keeps letters razor sharp head-on while
      // revealing subtle volumetric thickness when tilted.
      const layer = seededRandom(i + 331)
      const nz = layer > 0.72 ? (layer - 0.72) * 0.55 - 0.06 : (layer - 0.36) * 0.16

      out[i * 3] = nx
      out[i * 3 + 1] = ny
      out[i * 3 + 2] = nz
    } else {
      const j = i - textParticleCount
      const angle = (j / Math.max(count - textParticleCount, 1)) * Math.PI * 2
      const rx = 2.06 + (seededRandom(i + 349) - 0.5) * 0.34
      const ry = 1.2 + (seededRandom(i + 353) - 0.5) * 0.28
      out[i * 3] = Math.cos(angle) * rx
      out[i * 3 + 1] = Math.sin(angle) * ry
      out[i * 3 + 2] = (seededRandom(i + 359) - 0.5) * 0.85
    }
  }

  return out
}

/**
 * Generates a sculptural (p=2, q=3) torus knot particle ribbon for organic
 * futuristic energy flow.
 */
function buildTorusKnotPositions(count: number): Float32Array {
  const out = new Float32Array(count * 3)
  const p = 2
  const q = 3
  const majorR = 1.18
  const minorR = 0.44

  for (let i = 0; i < count; i += 1) {
    const t = (i / count) * Math.PI * 2 * p + seededRandom(i + 401) * 0.06
    const cosQt = Math.cos((q * t) / p)
    const sinQt = Math.sin((q * t) / p)
    const cosT = Math.cos(t)
    const sinT = Math.sin(t)

    const r = majorR + minorR * cosQt
    const cx = r * cosT
    const cy = r * sinT
    const cz = minorR * sinQt * 1.45

    // Volumetric tube scatter around the knot curve
    const tubeAngle = seededRandom(i + 419) * Math.PI * 2
    const tubeRadius = 0.04 + Math.pow(seededRandom(i + 431), 0.7) * 0.22
    const ox = Math.cos(tubeAngle) * tubeRadius
    const oy = Math.sin(tubeAngle) * tubeRadius
    const oz = (seededRandom(i + 443) - 0.5) * 0.2

    // Gentle tilt for dramatic 3D silhouette
    const tiltX = 0.52
    const px = cx + ox
    const py = cy + oy
    const pz = cz + oz

    out[i * 3] = px
    out[i * 3 + 1] = py * Math.cos(tiltX) - pz * Math.sin(tiltX)
    out[i * 3 + 2] = py * Math.sin(tiltX) + pz * Math.cos(tiltX)
  }

  return out
}

function buildScatterOffsets(count: number): Float32Array {
  const out = new Float32Array(count * 3)
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))

  for (let i = 0; i < count; i += 1) {
    const t = i / Math.max(count, 1)
    const y = 1 - t * 2
    const ringR = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = goldenAngle * i + seededRandom(i + 503) * 0.8
    const mag = 1.4 + seededRandom(i + 521) * 2.1

    out[i * 3] = Math.cos(theta) * ringR * mag
    out[i * 3 + 1] = y * mag * 0.85
    out[i * 3 + 2] = Math.sin(theta) * ringR * mag
  }

  return out
}

export function buildParticleAttributes(count: number): ParticleAttributeSet {
  const core = buildCoreSpherePositions(count)
  const typography = buildTypographyPositions(count)
  const knot = buildTorusKnotPositions(count)
  const scatter = buildScatterOffsets(count)

  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const colorMix = new Float32Array(count)

  for (let i = 0; i < count; i += 1) {
    const r = seededRandom(i + 601)
    // Mostly delicate fine particles with occasional brighter focal sparks
    sizes[i] = r > 0.93 ? 28 + seededRandom(i + 613) * 18 : 10 + seededRandom(i + 617) * 14
    phases[i] = seededRandom(i + 631) * Math.PI * 2
    colorMix[i] = seededRandom(i + 641)
  }

  return { core, typography, knot, scatter, sizes, phases, colorMix }
}
