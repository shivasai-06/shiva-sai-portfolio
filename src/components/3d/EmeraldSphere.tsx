import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'

export interface EmeraldSphereProps {
  /** Optional className for sizing/positioning the container. */
  className?: string
  /** Optional scroll container/section ref used for smooth scroll-linked motion. */
  scrollTargetRef?: RefObject<HTMLElement | null>
}

interface SphereSceneProps {
  reducedMotion: boolean
  scrollTargetRef?: RefObject<HTMLElement | null>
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

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

const PARTICLE_COUNT = 44

const RIM_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`

const RIM_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.8);
    float pulse = 0.88 + 0.12 * sin(uTime * 1.15);
    float alpha = clamp(fresnel * uIntensity * pulse, 0.0, 0.92);
    gl_FragColor = vec4(uColor, alpha);
  }
`

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uCoreColor;
  uniform vec3 uDeepColor;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewPosition);
    float facing = max(dot(n, v), 0.0);
    float innerBand = smoothstep(0.1, 0.92, facing);
    float ripple = 0.5 + 0.5 * sin(n.y * 5.0 + uTime * 0.9 + n.x * 2.5);
    vec3 color = mix(uDeepColor, uCoreColor, innerBand * (0.48 + 0.24 * ripple));
    float alpha = 0.58 + 0.18 * (1.0 - facing);
    gl_FragColor = vec4(color, alpha);
  }
`

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vTwinkle;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.65 + aPhase) * 0.06;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (1.0 / max(-mvPosition.z, 0.5));
    vTwinkle = 0.45 + 0.55 * sin(uTime * 1.3 + aPhase * 2.1);
  }
`

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vTwinkle;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float softness = smoothstep(0.5, 0.04, dist);
    gl_FragColor = vec4(uColor, softness * 0.78 * vTwinkle);
  }
`

function EmeraldSphereScene({ reducedMotion, scrollTargetRef }: SphereSceneProps) {
  const { gl } = useThree()
  const rootRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const rimRef = useRef<THREE.Mesh>(null)
  const auraRef = useRef<THREE.Mesh>(null)
  const latticeRef = useRef<THREE.Mesh>(null)
  const ringARef = useRef<THREE.Mesh>(null)
  const ringBRef = useRef<THREE.Mesh>(null)
  const particlesRef = useRef<THREE.Points>(null)

  const scrollProgressRef = useRef(0)
  const elapsedRef = useRef(0)
  const disposeTimerRef = useRef<number | null>(null)

  const rimMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: RIM_VERTEX_SHADER,
        fragmentShader: RIM_FRAGMENT_SHADER,
        uniforms: {
          uColor: { value: new THREE.Color('#39FF14') },
          uTime: { value: 0 },
          uIntensity: { value: 1.05 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  const outerAuraMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: RIM_VERTEX_SHADER,
        fragmentShader: RIM_FRAGMENT_SHADER,
        uniforms: {
          uColor: { value: new THREE.Color('#27c710') },
          uTime: { value: 0 },
          uIntensity: { value: 0.34 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  const coreMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: RIM_VERTEX_SHADER,
        fragmentShader: CORE_FRAGMENT_SHADER,
        uniforms: {
          uCoreColor: { value: new THREE.Color('#39FF14') },
          uDeepColor: { value: new THREE.Color('#041106') },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: true,
      }),
    [],
  )

  const { particleGeometry, particleMaterial } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const sizes = new Float32Array(PARTICLE_COUNT)
    const phases = new Float32Array(PARTICLE_COUNT)
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))

    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const t = i / PARTICLE_COUNT
      const y = 1 - t * 2
      const ringRadius = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i + pseudoRandom(i + 1) * 0.45
      const distance = 1.92 + pseudoRandom(i + 47) * 0.88

      positions[i * 3] = Math.cos(theta) * ringRadius * distance
      positions[i * 3 + 1] = y * distance * 0.92
      positions[i * 3 + 2] = Math.sin(theta) * ringRadius * distance

      sizes[i] = 16 + pseudoRandom(i + 91) * 18
      phases[i] = pseudoRandom(i + 137) * Math.PI * 2
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))

    const material = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uColor: { value: new THREE.Color('#68ff4d') },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    return { particleGeometry: geometry, particleMaterial: material }
  }, [])

  // Bake a lightweight procedural studio envMap directly via Three.js
  // PMREMGenerator (avoids importing heavy @react-three/drei loaders/stdlib).
  const envTarget = useMemo(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl)
    pmremGenerator.compileEquirectangularShader()

    const envScene = new THREE.Scene()
    const disposables: Array<{ dispose: () => void }> = []

    const addPanel = (
      geometry: THREE.BufferGeometry,
      color: string,
      intensity: number,
      position: [number, number, number],
      rotation: [number, number, number],
      scale: [number, number, number],
    ) => {
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      })
      const mesh = new THREE.Mesh(geometry, material)
      mesh.position.set(...position)
      mesh.rotation.set(...rotation)
      mesh.scale.set(...scale)
      envScene.add(mesh)
      disposables.push(geometry, material)
    }

    addPanel(
      new THREE.RingGeometry(0.65, 1, 32),
      '#b8ffab',
      2.4,
      [0, 4, 3],
      [Math.PI / 3, 0, 0],
      [6, 6, 1],
    )
    addPanel(
      new THREE.PlaneGeometry(1, 1),
      '#39FF14',
      3.2,
      [5, 1, -2],
      [0, -Math.PI / 2, 0],
      [3, 8, 1],
    )
    addPanel(
      new THREE.PlaneGeometry(1, 1),
      '#e4ffe0',
      1.6,
      [-5, 3, 4],
      [0, Math.PI / 3, 0],
      [4, 4, 1],
    )
    addPanel(
      new THREE.CircleGeometry(1, 24),
      '#0e5410',
      1.1,
      [0, -4, 0],
      [-Math.PI / 2, 0, 0],
      [8, 8, 1],
    )

    const target = pmremGenerator.fromScene(envScene, 0.04)

    for (const item of disposables) {
      item.dispose()
    }
    pmremGenerator.dispose()

    return target
  }, [gl])

  // Clean up GPU resources explicitly on unmount.
  // Deferring disposal by one macrotask prevents React 19 StrictMode's
  // dev-only mount -> cleanup -> remount cycle from destroying memoized
  // WebGL textures (like the baked PMREM envMap) that are still in use.
  useEffect(() => {
    if (disposeTimerRef.current !== null) {
      window.clearTimeout(disposeTimerRef.current)
      disposeTimerRef.current = null
    }

    return () => {
      disposeTimerRef.current = window.setTimeout(() => {
        envTarget.dispose()
        rimMaterial.dispose()
        outerAuraMaterial.dispose()
        coreMaterial.dispose()
        particleGeometry.dispose()
        particleMaterial.dispose()
        disposeTimerRef.current = null
      }, 0)
    }
  }, [coreMaterial, envTarget, outerAuraMaterial, particleGeometry, particleMaterial, rimMaterial])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)

    // Compute smooth scroll progress against the hero section when provided.
    let targetScroll = 0
    if (typeof window !== 'undefined') {
      if (scrollTargetRef?.current) {
        const rect = scrollTargetRef.current.getBoundingClientRect()
        const total = Math.max(rect.height, 1)
        targetScroll = THREE.MathUtils.clamp(-rect.top / total, 0, 1)
      } else {
        targetScroll = THREE.MathUtils.clamp(
          window.scrollY / Math.max(window.innerHeight, 1),
          0,
          1,
        )
      }
    }

    scrollProgressRef.current = THREE.MathUtils.lerp(
      scrollProgressRef.current,
      reducedMotion ? 0 : targetScroll,
      reducedMotion ? 1 : 0.08,
    )

    if (!reducedMotion) {
      elapsedRef.current += dt
    }

    const t = elapsedRef.current
    const scroll = scrollProgressRef.current

    const updateTimeUniform = (material: THREE.Material | THREE.Material[] | undefined) => {
      if (material instanceof THREE.ShaderMaterial && material.uniforms.uTime) {
        ;(material.uniforms.uTime as THREE.IUniform<number>).value = t
      }
    }

    updateTimeUniform(rimRef.current?.material)
    updateTimeUniform(auraRef.current?.material)
    updateTimeUniform(coreRef.current?.material)

    const pMat = particlesRef.current?.material
    if (pMat instanceof THREE.ShaderMaterial) {
      if (pMat.uniforms.uTime) {
        ;(pMat.uniforms.uTime as THREE.IUniform<number>).value = t
      }
      if (pMat.uniforms.uPixelRatio) {
        ;(pMat.uniforms.uPixelRatio as THREE.IUniform<number>).value = Math.min(
          gl.getPixelRatio(),
          2,
        )
      }
    }

    if (rootRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.12
      const scrollY = scroll * 0.55
      const targetScale = 1 - scroll * 0.08
      const pointerX = reducedMotion ? 0 : state.pointer.x * 0.14
      const pointerY = reducedMotion ? 0 : state.pointer.y * 0.1

      rootRef.current.position.y = floatY + scrollY
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, 0.1),
      )
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        pointerX + scroll * 0.55,
        0.06,
      )
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -pointerY + scroll * 0.18,
        0.06,
      )
    }

    if (coreRef.current && !reducedMotion) {
      coreRef.current.rotation.y += dt * 0.16
      coreRef.current.rotation.x += dt * 0.05
    }

    if (latticeRef.current && !reducedMotion) {
      latticeRef.current.rotation.y -= dt * 0.11
      latticeRef.current.rotation.z += dt * 0.07
    }

    if (ringARef.current && !reducedMotion) {
      ringARef.current.rotation.z += dt * 0.09
    }

    if (ringBRef.current && !reducedMotion) {
      ringBRef.current.rotation.z -= dt * 0.06
    }

    if (particlesRef.current && !reducedMotion) {
      particlesRef.current.rotation.y += dt * 0.055
    }
  })

  return (
    <>
      <ambientLight intensity={0.28} color="#9ad694" />
      <directionalLight position={[4, 5, 4]} intensity={1.8} color="#d6ffd0" />
      <pointLight position={[-3.5, 1.5, 2.5]} intensity={10} distance={9} color="#39FF14" />
      <pointLight position={[3, -2.5, -2]} intensity={6} distance={8} color="#1ea80d" />

      <group ref={rootRef}>
        {/* Inner glowing emerald energy core */}
        <mesh ref={coreRef} material={coreMaterial}>
          <sphereGeometry args={[0.92, 48, 48]} />
        </mesh>

        {/* Subtle inner geometric wireframe lattice */}
        <mesh ref={latticeRef}>
          <icosahedronGeometry args={[1.18, 1]} />
          <meshBasicMaterial
            color="#39FF14"
            wireframe
            transparent
            opacity={0.13}
            depthWrite={false}
          />
        </mesh>

        {/* Translucent emerald glass shell */}
        <mesh>
          <sphereGeometry args={[1.52, 64, 64]} />
          <meshPhysicalMaterial
            color="#0c3a12"
            envMap={envTarget.texture}
            transparent
            opacity={0.34}
            roughness={0.07}
            metalness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.05}
            reflectivity={1}
            ior={1.52}
            envMapIntensity={1.85}
            depthWrite={false}
          />
        </mesh>

        {/* Crisp electric-green Fresnel rim light */}
        <mesh ref={rimRef} material={rimMaterial}>
          <sphereGeometry args={[1.535, 64, 64]} />
        </mesh>

        {/* Soft outer atmospheric halo */}
        <mesh ref={auraRef} material={outerAuraMaterial}>
          <sphereGeometry args={[1.72, 48, 48]} />
        </mesh>

        {/* Delicate orbital hairline rings */}
        <mesh ref={ringARef} rotation={[1.18, 0.34, 0.1]}>
          <torusGeometry args={[1.92, 0.0055, 8, 128]} />
          <meshBasicMaterial color="#39FF14" transparent opacity={0.28} depthWrite={false} />
        </mesh>
        <mesh ref={ringBRef} rotation={[1.42, -0.58, 0.4]}>
          <torusGeometry args={[2.18, 0.004, 8, 128]} />
          <meshBasicMaterial color="#9eff8a" transparent opacity={0.14} depthWrite={false} />
        </mesh>

        {/* Subtle floating particles */}
        <points ref={particlesRef} geometry={particleGeometry} material={particleMaterial} />
      </group>
    </>
  )
}

function EmeraldSphereFallback() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center"
    >
      <div className="relative h-56 w-56 sm:h-72 sm:w-72 lg:h-80 lg:w-80">
        <div className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(57,255,20,0.18)_0%,rgba(57,255,20,0.04)_48%,transparent_72%)] blur-2xl" />
        <div className="absolute -inset-3 rounded-full border border-accent/20 [transform:rotateX(70deg)_rotateZ(18deg)]" />
        <div className="absolute -inset-8 rounded-full border border-accent/10 [transform:rotateX(72deg)_rotateZ(-24deg)]" />
        <div className="relative h-full w-full rounded-full border border-accent/45 bg-[radial-gradient(circle_at_34%_28%,rgba(216,255,210,0.28)_0%,rgba(57,255,20,0.18)_24%,rgba(10,42,14,0.8)_62%,rgba(3,5,4,0.96)_100%)] shadow-[inset_0_0_52px_rgba(57,255,20,0.26),0_0_64px_rgba(57,255,20,0.14)]" />
      </div>
    </div>
  )
}

export function EmeraldSphere({ className = '', scrollTargetRef }: EmeraldSphereProps) {
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => detectWebGLSupport())
  const [isInView, setIsInView] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const canvasCleanupRef = useRef<(() => void) | null>(null)

  // Pause continuous rendering when scrolled out of view to save GPU/battery.
  useEffect(() => {
    const node = containerRef.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) {
          setIsInView(entry.isIntersecting)
        }
      },
      { threshold: 0.02 },
    )

    observer.observe(node)
    return () => {
      observer.disconnect()
    }
  }, [])

  const handleCreated = useCallback((state: { gl: THREE.WebGLRenderer }) => {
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

  const fallback = <EmeraldSphereFallback />

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative h-full w-full select-none ${className}`}
    >
      {/* Subtle radial stage glow behind the sphere */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(57,255,20,0.12)_0%,rgba(57,255,20,0.03)_38%,transparent_68%)]" />

      {webglAvailable ? (
        <CanvasErrorBoundary fallback={fallback}>
          <Canvas
            frameloop={isInView && !reducedMotion ? 'always' : 'demand'}
            dpr={[1, 2]}
            camera={{ position: [0, 0, 5.4], fov: 42, near: 0.1, far: 30 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            onCreated={handleCreated}
            style={{ background: 'transparent' }}
          >
            <EmeraldSphereScene
              reducedMotion={reducedMotion}
              scrollTargetRef={scrollTargetRef}
            />
          </Canvas>
        </CanvasErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  )
}

export default EmeraldSphere
