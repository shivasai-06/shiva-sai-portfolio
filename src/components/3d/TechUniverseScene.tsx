import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export interface TechUniverseSceneProps {
  reducedMotion: boolean
  isMobile: boolean
  scrollProgressRef: { current: number }
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

const BACKLIGHT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const BACKLIGHT_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    float halo = pow(clamp(1.0 - d, 0.0, 1.0), 3.1);
    vec3 col = mix(vec3(0.22, 1.0, 0.08), vec3(0.92, 0.98, 0.94), smoothstep(0.65, 1.0, 1.0 - d));
    gl_FragColor = vec4(col, halo * 0.11);
  }
`

const DUST_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.34 + aPhase) * 0.05;
    pos.x += cos(uTime * 0.28 + aPhase * 1.1) * 0.03;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uPixelRatio * (1.0 / max(-mvPosition.z, 1.0)), 1.0, 6.5);
    vAlpha = 0.22 + 0.3 * (0.5 + 0.5 * sin(uTime * 0.95 + aPhase * 1.7));
  }
`

const DUST_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.0, dist), 2.0);
    gl_FragColor = vec4(vec3(0.94, 0.97, 0.95), glow * vAlpha);
  }
`

/**
 * Refined Hero architectural horizon & meridian framing the SHIVA SAI particle
 * identity. Replaces fake code windows and spinning polyhedra with one calm,
 * sculptural meridian arc, datum graduation ticks, and restrained backlight.
 */
export function TechUniverseScene({
  reducedMotion,
  isMobile,
  scrollProgressRef,
}: TechUniverseSceneProps) {
  const frameRef = useRef<THREE.Group>(null)
  const dustMatRef = useRef<THREE.ShaderMaterial>(null)
  const disposeTimerRef = useRef<number | null>(null)
  const elapsedRef = useRef(0)

  const dustCount = isMobile ? 48 : 96

  // Single architectural horizon datum + meridian arc with fine degree ticks
  const meridianData = useMemo(() => {
    const verts: number[] = []
    const colors: number[] = []

    const emerald = new THREE.Color('#39FF14')
    const white = new THREE.Color('#F5F7FF')
    const tmp = new THREE.Color()

    const pushSeg = (
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number,
      c1: THREE.Color,
      c2: THREE.Color,
    ) => {
      verts.push(x1, y1, z1, x2, y2, z2)
      colors.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b)
    }

    // Primary circular meridian ring behind SHIVA SAI (compact on narrow portrait screens)
    const radius = isMobile ? 1.88 : 2.15
    const segs = 128
    for (let i = 0; i < segs; i += 1) {
      const a0 = (i / segs) * Math.PI * 2
      const a1 = ((i + 1) / segs) * Math.PI * 2
      const mix0 = 0.5 + 0.5 * Math.sin(a0)
      const mix1 = 0.5 + 0.5 * Math.sin(a1)
      tmp.copy(emerald).lerp(white, mix0 * 0.45)
      const c0 = tmp.clone()
      tmp.copy(emerald).lerp(white, mix1 * 0.45)
      const c1 = tmp.clone()
      pushSeg(
        Math.cos(a0) * radius,
        Math.sin(a0) * radius,
        -0.95,
        Math.cos(a1) * radius,
        Math.sin(a1) * radius,
        -0.95,
        c0,
        c1,
      )
    }

    // Fine architectural degree tick graduations at cardinal & 30-degree intervals
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2
      const isMajor = i % 6 === 0
      const inner = radius - (isMajor ? 0.14 : 0.06)
      const outer = radius + (isMajor ? 0.14 : 0.05)
      const tickCol = isMajor ? emerald : white
      pushSeg(
        Math.cos(a) * inner,
        Math.sin(a) * inner,
        -0.95,
        Math.cos(a) * outer,
        Math.sin(a) * outer,
        -0.95,
        tickCol,
        tickCol,
      )
    }

    // Sweeping wide equatorial horizon line
    const hLen = isMobile ? 2.05 : 3.6
    pushSeg(-hLen, -0.96, -1.05, hLen, -0.96, -1.05, white, emerald)

    // Subtle secondary tilted meridian arc
    const arcSegs = 64
    for (let i = 0; i < arcSegs; i += 1) {
      const t0 = -0.35 * Math.PI + (i / arcSegs) * 0.7 * Math.PI
      const t1 = -0.35 * Math.PI + ((i + 1) / arcSegs) * 0.7 * Math.PI
      const r2 = isMobile ? 2.12 : 2.48
      pushSeg(
        Math.cos(t0) * r2,
        Math.sin(t0) * r2 * 0.42 - 0.15,
        -1.35 + Math.sin(t0) * 0.4,
        Math.cos(t1) * r2,
        Math.sin(t1) * r2 * 0.42 - 0.15,
        -1.35 + Math.sin(t1) * 0.4,
        emerald,
        emerald,
      )
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    return geo
  }, [isMobile])

  // Sparse neutral ambient depth dust around the identity monument
  const dustGeo = useMemo(() => {
    const positions = new Float32Array(dustCount * 3)
    const sizes = new Float32Array(dustCount)
    const phases = new Float32Array(dustCount)

    for (let i = 0; i < dustCount; i += 1) {
      const angle = seededRandom(i + 19) * Math.PI * 2
      const r = 1.65 + seededRandom(i + 37) * 1.9
      positions[i * 3] = Math.cos(angle) * r
      positions[i * 3 + 1] = Math.sin(angle) * r * 0.72
      positions[i * 3 + 2] = -1.9 + seededRandom(i + 61) * 2.2
      sizes[i] = 6 + seededRandom(i + 79) * 10
      phases[i] = seededRandom(i + 97) * Math.PI * 2
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    return geo
  }, [dustCount])

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    }),
    [],
  )

  useEffect(() => {
    if (disposeTimerRef.current !== null) {
      window.clearTimeout(disposeTimerRef.current)
      disposeTimerRef.current = null
    }

    return () => {
      disposeTimerRef.current = window.setTimeout(() => {
        meridianData.dispose()
        dustGeo.dispose()
        disposeTimerRef.current = null
      }, 0)
    }
  }, [dustGeo, meridianData])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (!reducedMotion) {
      elapsedRef.current += dt
    }

    const t = elapsedRef.current
    const scroll = scrollProgressRef.current

    if (dustMatRef.current) {
      ;(dustMatRef.current.uniforms.uTime as THREE.IUniform<number>).value = t
      ;(dustMatRef.current.uniforms.uPixelRatio as THREE.IUniform<number>).value =
        Math.min(state.gl.getPixelRatio(), 2)
    }

    if (frameRef.current) {
      const targetRotY = reducedMotion ? 0 : state.pointer.x * 0.06 + Math.sin(t * 0.22) * 0.04
      const targetRotX = reducedMotion ? 0 : -state.pointer.y * 0.04
      frameRef.current.rotation.y = THREE.MathUtils.lerp(
        frameRef.current.rotation.y,
        targetRotY,
        0.04,
      )
      frameRef.current.rotation.x = THREE.MathUtils.lerp(
        frameRef.current.rotation.x,
        targetRotX,
        0.04,
      )
      frameRef.current.position.y = scroll * 0.28
    }
  })

  return (
    <group ref={frameRef}>
      {/* Soft restrained silhouette backlight behind SHIVA SAI */}
      <mesh position={[0, 0, -1.6]} scale={5.8}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          vertexShader={BACKLIGHT_VERTEX}
          fragmentShader={BACKLIGHT_FRAGMENT}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Architectural horizon & meridian framing */}
      <lineSegments geometry={meridianData}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.22}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Sparse neutral depth dust */}
      <points geometry={dustGeo}>
        <shaderMaterial
          ref={dustMatRef}
          vertexShader={DUST_VERTEX}
          fragmentShader={DUST_FRAGMENT}
          uniforms={dustUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}

export default TechUniverseScene
