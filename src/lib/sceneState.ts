export type SceneChapterId =
  | 'home'
  | 'about'
  | 'skills'
  | 'projects'
  | 'contact'

export interface Vec3Tuple {
  readonly 0: number
  readonly 1: number
  readonly 2: number
}

export interface CameraWaypoint {
  readonly id: SceneChapterId
  readonly position: readonly [number, number, number]
  readonly lookAt: readonly [number, number, number]
  readonly fov: number
  readonly zChapter: number
}

export interface ChapterStop {
  readonly id: SceneChapterId
  readonly progress: number
}

export interface HeroAnchorMetrics {
  /** Center X in viewport pixels at scroll top (0..window.innerWidth). */
  centerX: number
  /** Center Y in viewport pixels at scroll top (0..window.innerHeight). */
  centerY: number
  /** Anchor width in viewport pixels. */
  width: number
  /** Anchor height in viewport pixels. */
  height: number
  /** Whether the anchor has been measured from the DOM. */
  measured: boolean
}

export interface SceneState {
  /** Normalized scroll progress across the document (0..1). */
  progress: number
  /** Active chapter index (0=Hero, 1=About, 2=Skills, 3=Projects, 4=Contact). */
  activeChapter: number
  /** Normalized scroll progress strictly inside the pinned Projects showcase (0..1). */
  projectsProgress: number
  /** Whether the user is currently inside the Projects showcase stage (0..1 blend). */
  projectsFocus: number
  /** Active project showcase index (0..3). */
  activeProjectIndex: number
  /** Measured DOM scroll stops for accurate chapter-to-camera mapping. */
  chapterStops: ChapterStop[]
  /** Normalized cursor coordinates (-1..1). */
  pointerX: number
  pointerY: number
  /** Smoothly decayed pointer presence (0..1). */
  pointerActive: number
  /** Active hero particle formation (0=Core, 1=Identity, 2=Helix). */
  formationIndex: number
  /** Incrementing pulse counter for click-to-disperse interactions. */
  burstNonce: number
  /** Measured hero slot rect for exact particle alignment inside the fixed Canvas. */
  heroAnchor: HeroAnchorMetrics
}

/**
 * Five-chapter camera corridor along the -Z axis aligned with the DOM order:
 * Hero (#home) -> About (#about) -> Skills (#skills) -> Projects (#projects)
 * -> [Education + Explore links transition] -> Contact (#contact).
 */
export const CHAPTER_WAYPOINTS: readonly CameraWaypoint[] = [
  {
    id: 'home',
    position: [0, 0, 5.45],
    lookAt: [0, 0, 0],
    fov: 45,
    zChapter: 0,
  },
  {
    id: 'about',
    position: [-0.6, 0.28, -8.2],
    lookAt: [0.35, -0.05, -14],
    fov: 46,
    zChapter: -14,
  },
  {
    id: 'skills',
    position: [0.85, -0.22, -22.5],
    lookAt: [-0.3, 0, -28],
    fov: 48,
    zChapter: -28,
  },
  {
    id: 'projects',
    position: [0, 0.05, -35.8],
    lookAt: [0, 0, -42],
    fov: 41,
    zChapter: -42,
  },
  {
    id: 'contact',
    position: [0, 0.08, -50.8],
    lookAt: [0, 0.05, -58],
    fov: 46,
    zChapter: -56,
  },
] as const

export const DEFAULT_CHAPTER_STOPS: readonly ChapterStop[] = [
  { id: 'home', progress: 0 },
  { id: 'about', progress: 0.14 },
  { id: 'skills', progress: 0.28 },
  { id: 'projects', progress: 0.42 },
  { id: 'contact', progress: 0.9 },
] as const

export function createInitialSceneState(): SceneState {
  return {
    progress: 0,
    activeChapter: 0,
    projectsProgress: 0,
    projectsFocus: 0,
    activeProjectIndex: 0,
    chapterStops: DEFAULT_CHAPTER_STOPS.map((stop) => ({ ...stop })),
    pointerX: 0,
    pointerY: 0,
    pointerActive: 0,
    formationIndex: 1, // Start directly on Identity ("SHIVA SAI")
    burstNonce: 0,
    heroAnchor: {
      centerX: 0,
      centerY: 0,
      width: 0,
      height: 0,
      measured: false,
    },
  }
}

/**
 * Measures real DOM section offsets into normalized scroll progress stops.
 * Gracefully interpolates any chapter not yet mounted (such as #skills).
 */
export function measureChapterStops(): ChapterStop[] {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return DEFAULT_CHAPTER_STOPS.map((stop) => ({ ...stop }))
  }

  const maxScroll = Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    1,
  )

  const raw: Array<number | null> = CHAPTER_WAYPOINTS.map((wp) => {
    const el = document.getElementById(wp.id)
    if (!el) return null
    const rect = el.getBoundingClientRect()
    const top = rect.top + window.scrollY
    return Math.min(Math.max(top / maxScroll, 0), 1)
  })

  // Ensure endpoints exist
  if (raw[0] === null) raw[0] = 0
  if (raw[raw.length - 1] === null) raw[raw.length - 1] = 1

  // Fill any unmounted chapter stop (e.g. #skills) by interpolating neighbors
  for (let i = 1; i < raw.length - 1; i += 1) {
    if (raw[i] !== null) continue
    let prevIdx = i - 1
    while (prevIdx > 0 && raw[prevIdx] === null) prevIdx -= 1
    let nextIdx = i + 1
    while (nextIdx < raw.length - 1 && raw[nextIdx] === null) nextIdx += 1
    const prevVal = raw[prevIdx] ?? 0
    const nextVal = raw[nextIdx] ?? 1
    const t = (i - prevIdx) / Math.max(nextIdx - prevIdx, 1)
    raw[i] = prevVal + (nextVal - prevVal) * t
  }

  return CHAPTER_WAYPOINTS.map((wp, idx) => ({
    id: wp.id,
    progress: raw[idx] ?? DEFAULT_CHAPTER_STOPS[idx]?.progress ?? 0,
  }))
}

export interface CameraPoseTarget {
  posX: number
  posY: number
  posZ: number
  lookX: number
  lookY: number
  lookZ: number
  fov: number
  bank: number
  chapterIndex: number
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t
  const t3 = t2 * t
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  )
}

function getWaypoint(index: number): CameraWaypoint {
  const clamped = Math.min(Math.max(index, 0), CHAPTER_WAYPOINTS.length - 1)
  return CHAPTER_WAYPOINTS[clamped] ?? CHAPTER_WAYPOINTS[0]!
}

/**
 * Computes a smooth, continuous Catmull-Rom 3D spline camera position,
 * lookAt target, and subtle cinematic banking angle without per-frame allocations.
 */
export function sampleCameraPose(
  progress: number,
  stops: readonly ChapterStop[],
  isMobile: boolean,
  out: CameraPoseTarget,
): void {
  const clamped = Math.min(Math.max(progress, 0), 1)
  const count = CHAPTER_WAYPOINTS.length

  let segmentIndex = 0
  for (let i = 0; i < count - 1; i += 1) {
    const endStop = stops[i + 1]?.progress ?? 1
    if (clamped <= endStop || i === count - 2) {
      segmentIndex = i
      break
    }
  }

  const startStop = stops[segmentIndex]?.progress ?? 0
  const endStop = stops[segmentIndex + 1]?.progress ?? 1
  const span = Math.max(endStop - startStop, 0.0001)
  const localT = Math.min(Math.max((clamped - startStop) / span, 0), 1)

  const p0 = getWaypoint(segmentIndex - 1)
  const p1 = getWaypoint(segmentIndex)
  const p2 = getWaypoint(segmentIndex + 1)
  const p3 = getWaypoint(segmentIndex + 2)

  const mobileZPullback = isMobile ? 0.95 : 0

  out.posX = catmullRom(p0.position[0], p1.position[0], p2.position[0], p3.position[0], localT)
  out.posY = catmullRom(p0.position[1], p1.position[1], p2.position[1], p3.position[1], localT)
  out.posZ =
    catmullRom(p0.position[2], p1.position[2], p2.position[2], p3.position[2], localT) +
    mobileZPullback

  out.lookX = catmullRom(p0.lookAt[0], p1.lookAt[0], p2.lookAt[0], p3.lookAt[0], localT)
  out.lookY = catmullRom(p0.lookAt[1], p1.lookAt[1], p2.lookAt[1], p3.lookAt[1], localT)
  out.lookZ = catmullRom(p0.lookAt[2], p1.lookAt[2], p2.lookAt[2], p3.lookAt[2], localT)

  const baseFov = catmullRom(p0.fov, p1.fov, p2.fov, p3.fov, localT)
  out.fov = Math.min(Math.max(baseFov, 36), 54) + (isMobile ? 3 : 0)

  // Subtle lateral banking proportional to curve heading change (never dizzying)
  const lateralDelta = p2.position[0] - p1.position[0]
  const bankCurve = Math.sin(localT * Math.PI)
  out.bank = -Math.max(Math.min(lateralDelta * 0.022 * bankCurve, 0.036), -0.036)

  out.chapterIndex = localT >= 0.5 ? Math.min(segmentIndex + 1, count - 1) : segmentIndex
}

/**
 * Computes per-project cinematic dolly-in, close-up hold, and pullback camera
 * choreography across the 4 sequential project showcase acts (localT 0..1 each).
 * Alternating lateral staging leaves generous open space for editorial typography.
 */
export function applyProjectShowcaseCamera(
  projectsProgress: number,
  focusBlend: number,
  isMobile: boolean,
  out: CameraPoseTarget,
): void {
  if (focusBlend <= 0.001 || isMobile) {
    return
  }

  const clamped = Math.min(Math.max(projectsProgress, 0), 0.9999)
  const scaled = clamped * 4
  const idx = Math.min(Math.floor(scaled), 3)
  const localT = scaled - idx

  // Act beats:
  // 0.00–0.24 approach (wide -> dolly-in)
  // 0.24–0.76 product showcase hold (intimate offset framing)
  // 0.76–1.00 pullback & lateral transition to next project
  const approach = Math.min(Math.max(localT / 0.24, 0), 1)
  const approachEase = 1 - Math.pow(1 - approach, 3)
  const pullback = Math.min(Math.max((localT - 0.76) / 0.24, 0), 1)
  const pullbackEase = pullback * pullback * (3 - 2 * pullback)
  const holdPresence = approachEase * (1 - pullbackEase)

  // Alternating framing: even projects place 3D object on RIGHT (text LEFT);
  // odd projects place 3D object on LEFT (text RIGHT).
  const dir = idx % 2 === 0 ? -1 : 1

  const wideZ = -34.2
  const closeZ = -36.55
  const shotZ = wideZ + (closeZ - wideZ) * holdPresence
  const shotX = dir * (0.45 * (1 - holdPresence) + 0.92 * holdPresence)
  const shotY = 0.28 * (1 - holdPresence) + 0.04 * holdPresence
  const lookX = -dir * 0.22 * holdPresence
  const lookY = 0.02
  const lookZ = -42.0
  const shotFov = 48 - 7.5 * holdPresence // wide 48 -> intimate 40.5 close-up

  const b = Math.min(Math.max(focusBlend, 0), 1)
  out.posX = out.posX + (shotX - out.posX) * b
  out.posY = out.posY + (shotY - out.posY) * b
  out.posZ = out.posZ + (shotZ - out.posZ) * b
  out.lookX = out.lookX + (lookX - out.lookX) * b
  out.lookY = out.lookY + (lookY - out.lookY) * b
  out.lookZ = out.lookZ + (lookZ - out.lookZ) * b
  out.fov = out.fov + (shotFov - out.fov) * b
  out.bank = out.bank * (1 - b * 0.8) + (dir * 0.012 * Math.sin(localT * Math.PI)) * b
}
