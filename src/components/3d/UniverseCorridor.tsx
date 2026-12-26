import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export interface UniverseCorridorProps {
  isMobile: boolean
  reducedMotion: boolean
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

// Per-chapter color identity stops along camera Z:
// Hero (Emerald) -> About (Cyan) -> Skills (Violet) -> Projects (Warm Orange) -> Contact (White/Emerald)
const CHAPTER_COLOR_STOPS: ReadonlyArray<{ z: number; color: THREE.Color }> = [
  { z: 5.45, color: new THREE.Color('#39FF14') },
  { z: -8.2, color: new THREE.Color('#00D9FF') },
  { z: -22.5, color: new THREE.Color('#A855F7') },
  { z: -36.5, color: new THREE.Color('#FF8A3D') },
  { z: -50.2, color: new THREE.Color('#C8F5DD') },
]

const TERRAIN_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uInvert;

  varying float vElevation;
  varying float vDepth;
  varying vec2 vWorldXZ;

  // Smooth procedural architectural ridge field
  float ridgeHeight(vec2 p, float t) {
    float valley = smoothstep(1.2, 8.8, abs(p.x));
    float w1 = sin(p.x * 0.24 + t * 0.16) * cos(p.y * 0.14 - t * 0.11);
    float w2 = sin(p.x * 0.42 - p.y * 0.2 + t * 0.09) * 0.42;
    float w3 = cos(p.y * 0.075 + t * 0.05) * 0.6;
    return (w1 * 0.95 + w2 + w3) * (0.28 + valley * 1.15);
  }

  void main() {
    vec3 pos = position;
    vec4 worldBase = modelMatrix * vec4(pos, 1.0);
    float h = ridgeHeight(worldBase.xz, uTime);
    pos.y += h * uInvert;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vElevation = h;
    vDepth = -mvPosition.z;
    vWorldXZ = worldBase.xz;
  }
`

const TERRAIN_FRAGMENT = /* glsl */ `
  uniform vec3 uChapterColor;
  uniform float uOpacityScale;

  varying float vElevation;
  varying float vDepth;
  varying vec2 vWorldXZ;

  void main() {
    // Crisp anti-aliased topographic elevation contour lines
    float contourStep = vElevation * 2.8;
    float contourDist = abs(fract(contourStep - 0.5) - 0.5);
    float contourWidth = max(fwidth(contourStep) * 1.15, 0.02);
    float contour = 1.0 - smoothstep(0.0, contourWidth, contourDist);

    // Subtle longitudinal architectural grid lines
    vec2 gridUv = vWorldXZ * 0.42;
    vec2 gridDist = abs(fract(gridUv - 0.5) - 0.5);
    vec2 gridW = max(fwidth(gridUv) * 1.1, vec2(0.015));
    float grid = max(
      1.0 - smoothstep(0.0, gridW.x, gridDist.x),
      1.0 - smoothstep(0.0, gridW.y, gridDist.y)
    );

    float ridgeBoost = smoothstep(-0.35, 1.55, vElevation);
    float nearFade = smoothstep(0.5, 4.2, vDepth);
    float farFade = smoothstep(66.0, 14.0, vDepth);
    float sideFade = smoothstep(24.0, 6.2, abs(vWorldXZ.x));

    float lineAlpha = (contour * 0.92 + grid * 0.34) * (0.58 + 0.62 * ridgeBoost);
    float alpha = lineAlpha * nearFade * farFade * sideFade * uOpacityScale;

    if (alpha < 0.008) discard;

    // Crisp luminous contour ridges fading gracefully toward chapter accent
    vec3 col = mix(uChapterColor * 0.92, vec3(0.95, 0.97, 1.0), contour * ridgeBoost * 0.48);
    gl_FragColor = vec4(col, alpha);
  }
`

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.2 + aPhase) * 0.08;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = max(-mvPosition.z, 0.8);
    gl_PointSize = clamp(aSize * uPixelRatio * (1.0 / depth), 1.0, 8.0);

    float twinkle = 0.65 + 0.35 * sin(uTime * 0.85 + aPhase * 2.0);
    float nearFade = smoothstep(0.7, 3.2, depth);
    float farFade = smoothstep(62.0, 15.0, depth);
    vAlpha = twinkle * nearFade * farFade * 0.72;
  }
`

const STAR_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uChapterColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.0, dist), 2.1);
    vec3 col = mix(vec3(0.94, 0.96, 1.0), uChapterColor, 0.18);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`

/**
 * Continuous procedural topographic terrain/ribbon spine spanning the full
 * portfolio journey (z = +10 to -68). Smoothly shifts its single dominant
 * contour color per scroll chapter while sparse monochrome depth particles
 * provide scale and perspective.
 */
export function UniverseCorridor({ isMobile, reducedMotion }: UniverseCorridorProps) {
  const floorMatRef = useRef<THREE.ShaderMaterial>(null)
  const ceilingMatRef = useRef<THREE.ShaderMaterial>(null)
  const starMatRef = useRef<THREE.ShaderMaterial>(null)
  const finsMatRef = useRef<THREE.LineBasicMaterial>(null)

  const elapsedRef = useRef(0)
  const activeColorRef = useRef(new THREE.Color('#39FF14'))
  const targetColorRef = useRef(new THREE.Color('#39FF14'))
  const disposeTimerRef = useRef<number | null>(null)

  const starCount = isMobile ? 240 : 520

  // Single subdivided terrain geometry reused for floor & subtle inverted ceiling
  const terrainGeo = useMemo(() => {
    const segX = isMobile ? 60 : 112
    const segZ = isMobile ? 84 : 156
    const geo = new THREE.PlaneGeometry(48, 82, segX, segZ)
    geo.rotateX(-Math.PI / 2)
    return geo
  }, [isMobile])

  const floorUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uInvert: { value: 1 },
      uChapterColor: { value: new THREE.Color('#39FF14') },
      uOpacityScale: { value: 0.78 },
    }),
    [],
  )

  const ceilingUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uInvert: { value: -0.75 },
      uChapterColor: { value: new THREE.Color('#39FF14') },
      uOpacityScale: { value: 0.28 },
    }),
    [],
  )

  // Subtle near-camera architectural datum ribs flanking the travel corridor
  // so foreground perspective visibly sweeps past both sides of the lens.
  const finsGeo = useMemo(() => {
    const verts: number[] = []
    const xOffset = isMobile ? 3.45 : 5.15
    for (let z = 0; z >= -58; z -= 6.5) {
      const topY = 2.65
      const botY = -2.15
      // Left slim vertical rib + tiny horizontal foot tick
      verts.push(-xOffset, botY, z, -xOffset, topY, z)
      verts.push(-xOffset, botY, z, -xOffset + 0.42, botY, z)
      // Right slim vertical rib + tiny horizontal foot tick
      verts.push(xOffset, botY, z, xOffset, topY, z)
      verts.push(xOffset, botY, z, xOffset - 0.42, botY, z)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    return geo
  }, [isMobile])

  // Sparse, restrained monochrome depth particles spanning the corridor
  const starGeo = useMemo(() => {
    const positions = new Float32Array(starCount * 3)
    const sizes = new Float32Array(starCount)
    const phases = new Float32Array(starCount)

    for (let i = 0; i < starCount; i += 1) {
      const angle = seededRandom(i * 3 + 11) * Math.PI * 2
      const radial = 2.4 + Math.pow(seededRandom(i * 3 + 17), 0.78) * 12.5
      const z = 8 - seededRandom(i * 3 + 23) * 76

      positions[i * 3] = Math.cos(angle) * radial
      positions[i * 3 + 1] = Math.sin(angle) * radial * 0.62
      positions[i * 3 + 2] = z

      sizes[i] = seededRandom(i + 41) > 0.92 ? 20 : 8 + seededRandom(i + 59) * 8
      phases[i] = seededRandom(i + 67) * Math.PI * 2
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    return geo
  }, [starCount])

  const starUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uChapterColor: { value: new THREE.Color('#39FF14') },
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
        terrainGeo.dispose()
        starGeo.dispose()
        finsGeo.dispose()
        disposeTimerRef.current = null
      }, 0)
    }
  }, [finsGeo, starGeo, terrainGeo])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (!reducedMotion) {
      elapsedRef.current += dt
    }

    const t = elapsedRef.current
    const camZ = state.camera.position.z

    // Synchronize the corridor's single dominant color with the current chapter stop
    const first = CHAPTER_COLOR_STOPS[0]!
    const last = CHAPTER_COLOR_STOPS[CHAPTER_COLOR_STOPS.length - 1]!
    if (camZ >= first.z) {
      targetColorRef.current.copy(first.color)
    } else if (camZ <= last.z) {
      targetColorRef.current.copy(last.color)
    } else {
      for (let i = 0; i < CHAPTER_COLOR_STOPS.length - 1; i += 1) {
        const a = CHAPTER_COLOR_STOPS[i]!
        const b = CHAPTER_COLOR_STOPS[i + 1]!
        if (camZ <= a.z && camZ >= b.z) {
          const span = Math.max(a.z - b.z, 0.001)
          const mixT = (a.z - camZ) / span
          targetColorRef.current.copy(a.color).lerp(b.color, mixT)
          break
        }
      }
    }

    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-3.8 * dt)
    activeColorRef.current.lerp(targetColorRef.current, lerpRate)

    if (floorMatRef.current) {
      ;(floorMatRef.current.uniforms.uTime as THREE.IUniform<number>).value = t
      ;(floorMatRef.current.uniforms.uOpacityScale as THREE.IUniform<number>).value = isMobile
        ? 0.54
        : 0.78
      ;(floorMatRef.current.uniforms.uChapterColor as THREE.IUniform<THREE.Color>).value.copy(
        activeColorRef.current,
      )
    }

    if (ceilingMatRef.current) {
      ;(ceilingMatRef.current.uniforms.uTime as THREE.IUniform<number>).value = t
      ;(ceilingMatRef.current.uniforms.uChapterColor as THREE.IUniform<THREE.Color>).value.copy(
        activeColorRef.current,
      )
    }

    if (starMatRef.current) {
      ;(starMatRef.current.uniforms.uTime as THREE.IUniform<number>).value = t
      ;(starMatRef.current.uniforms.uPixelRatio as THREE.IUniform<number>).value =
        Math.min(state.gl.getPixelRatio(), 2)
      ;(starMatRef.current.uniforms.uChapterColor as THREE.IUniform<THREE.Color>).value.copy(
        activeColorRef.current,
      )
    }

    if (finsMatRef.current) {
      finsMatRef.current.color.copy(activeColorRef.current)
    }
  })

  return (
    <group>
      {/* Sculpted GLSL topographic contour floor */}
      <mesh geometry={terrainGeo} position={[0, isMobile ? -2.52 : -2.15, -28]}>
        <shaderMaterial
          ref={floorMatRef}
          vertexShader={TERRAIN_VERTEX}
          fragmentShader={TERRAIN_FRAGMENT}
          uniforms={floorUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Whisper-soft inverted ceiling ribbon for architectural enclosure */}
      <mesh geometry={terrainGeo} position={[0, 3.65, -28]}>
        <shaderMaterial
          ref={ceilingMatRef}
          vertexShader={TERRAIN_VERTEX}
          fragmentShader={TERRAIN_FRAGMENT}
          uniforms={ceilingUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Peripheral architectural vertical fins passing beside the camera */}
      <lineSegments geometry={finsGeo}>
        <lineBasicMaterial
          ref={finsMatRef}
          color="#39FF14"
          transparent
          opacity={0.22}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Sparse restrained monochrome depth particles */}
      <points geometry={starGeo}>
        <shaderMaterial
          ref={starMatRef}
          vertexShader={STAR_VERTEX_SHADER}
          fragmentShader={STAR_FRAGMENT_SHADER}
          uniforms={starUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}

export default UniverseCorridor
