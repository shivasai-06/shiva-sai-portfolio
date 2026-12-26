import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { Canvas } from '@react-three/fiber'
import type { WebGLRenderer } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import type { SceneState } from '../../lib/sceneState.ts'
import { StudioLighting } from './StudioLighting.tsx'
import { ScrollCameraRig } from './ScrollCameraRig.tsx'
import { UniverseCorridor } from './UniverseCorridor.tsx'
import { HeroParticleField } from './HeroParticleMorph.tsx'
import { AboutEnvironment } from './AboutEnvironment.tsx'
import { ProjectsShowcase3D } from './ProjectsShowcase3D.tsx'
import { ChapterEnvironments } from './ChapterEnvironments.tsx'

export interface PortfolioCanvasProps {
  /** Shared mutable state ref synchronized with GSAP ScrollTrigger & pointer input. */
  sceneStateRef: RefObject<SceneState>
  /** Triggers the initial Hero particle convergence once LoadingScreen finishes. */
  ready: boolean
  /** Current Hero formation index (0=Core, 1=Identity, 2=Helix). */
  formationIndex: number
  /** Incrementing pulse counter for click-to-disperse bursts. */
  burstNonce: number
}

interface ErrorBoundaryProps {
  fallback: ReactNode
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

class CanvasErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

function detectMobileViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(max-width: 1023px)').matches
}

function detectDocumentVisible(): boolean {
  if (typeof document === 'undefined') {
    return true
  }
  return document.visibilityState !== 'hidden'
}

function AmbientFallback() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none bg-[#030504]"
    >
      <div className="h-full w-full bg-[radial-gradient(circle_at_72%_44%,rgba(57,255,20,0.09)_0%,transparent_44%),radial-gradient(circle_at_84%_28%,rgba(0,217,255,0.06)_0%,transparent_40%),radial-gradient(circle_at_64%_72%,rgba(168,85,247,0.055)_0%,transparent_42%)]" />
    </div>
  )
}

/**
 * Single persistent, fixed full-viewport WebGL Canvas shared across all
 * portfolio chapters. Renders behind semantic HTML with pointer-events-none
 * so text selection, navigation, and form inputs are never obstructed.
 */
export function PortfolioCanvas({
  sceneStateRef,
  ready,
  formationIndex,
  burstNonce,
}: PortfolioCanvasProps) {
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => detectWebGLSupport())
  const [isMobile, setIsMobile] = useState<boolean>(() => detectMobileViewport())
  const [isTabVisible, setIsTabVisible] = useState<boolean>(() => detectDocumentVisible())

  const canvasCleanupRef = useRef<(() => void) | null>(null)
  const reducedMotion = useReducedMotion()

  // Adapt particle counts, DPR ceiling, and camera pullback on viewport changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const mq = window.matchMedia('(max-width: 1023px)')
    const onChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches)
    }
    mq.addEventListener('change', onChange)
    return () => {
      mq.removeEventListener('change', onChange)
    }
  }, [])

  // Pause continuous rendering when the browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') {
      return
    }
    const onVisibilityChange = () => {
      setIsTabVisible(document.visibilityState !== 'hidden')
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  // Single passive window pointer tracker feeding mutable SceneState (zero re-renders)
  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) {
      return
    }

    const onPointerMove = (event: PointerEvent) => {
      const state = sceneStateRef.current
      if (!state) return
      const w = Math.max(window.innerWidth, 1)
      const h = Math.max(window.innerHeight, 1)
      state.pointerX = (event.clientX / w) * 2 - 1
      state.pointerY = -((event.clientY / h) * 2 - 1)
      state.pointerActive = 1
    }

    const onPointerLeave = () => {
      const state = sceneStateRef.current
      if (!state) return
      state.pointerActive = 0
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('blur', onPointerLeave)
    document.addEventListener('pointerleave', onPointerLeave)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('blur', onPointerLeave)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [reducedMotion, sceneStateRef])

  const handleCreated = useCallback((state: { gl: WebGLRenderer }) => {
    const domElement = state.gl.domElement
    const onContextLost = (event: Event) => {
      event.preventDefault()
      setWebglAvailable(false)
    }

    domElement.addEventListener('webglcontextlost', onContextLost, false)
    canvasCleanupRef.current = () => {
      domElement.removeEventListener('webglcontextlost', onContextLost, false)
    }
  }, [])

  useEffect(() => {
    return () => {
      canvasCleanupRef.current?.()
      canvasCleanupRef.current = null
    }
  }, [])

  if (!webglAvailable) {
    return <AmbientFallback />
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-dvh w-full overflow-hidden bg-[#030504]"
    >
      <CanvasErrorBoundary fallback={<AmbientFallback />}>
        <Canvas
          frameloop={isTabVisible && !reducedMotion ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1.75] : [1, 2]}
          camera={{ position: [0, 0, isMobile ? 6.4 : 5.45], fov: isMobile ? 48 : 45, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          onCreated={handleCreated}
          style={{ background: 'transparent' }}
        >
          <fogExp2 attach="fog" args={['#030508', 0.0145]} />
          <StudioLighting>
            <ScrollCameraRig
              sceneStateRef={sceneStateRef}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
            <UniverseCorridor isMobile={isMobile} reducedMotion={reducedMotion} />
            <HeroParticleField
              sceneStateRef={sceneStateRef}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
              ready={ready}
              formationIndex={formationIndex}
              burstNonce={burstNonce}
            />
            <AboutEnvironment
              sceneStateRef={sceneStateRef}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
            <ProjectsShowcase3D
              sceneStateRef={sceneStateRef}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
            <ChapterEnvironments isMobile={isMobile} reducedMotion={reducedMotion} />
          </StudioLighting>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  )
}

export default PortfolioCanvas
