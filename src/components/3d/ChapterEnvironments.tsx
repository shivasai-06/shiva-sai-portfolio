import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export interface ChapterEnvironmentsProps {
  isMobile: boolean
  reducedMotion: boolean
}

function smoothstep(t: number): number {
  const c = Math.min(Math.max(t, 0), 1)
  return c * c * (3 - 2 * c)
}

const ECLIPSE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const ECLIPSE_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5);
    float r = length(p) * 2.0;

    // Monumental crisp white eclipse ring around an obsidian aperture (restrained for text contrast)
    float innerEdge = smoothstep(0.52, 0.56, r);
    float outerFalloff = exp(-max(r - 0.56, 0.0) * 5.6);
    float ring = innerEdge * outerFalloff;

    // Delicate inner secondary hairline
    float innerRing = exp(-pow((r - 0.48) * 38.0, 2.0)) * 0.2;

    // Single crisp vertical emerald signal meridian rising along center axis
    float verticalSlit = exp(-pow(p.x * 56.0, 2.0)) * smoothstep(0.98, 0.12, abs(p.y * 2.0));
    float breath = 0.88 + 0.12 * sin(uTime * 0.7);

    vec3 whiteCol = vec3(0.72, 0.78, 0.82) * (ring * 0.34 + innerRing * 0.55);
    vec3 emeraldSignal = vec3(0.22, 1.0, 0.08) * verticalSlit * 0.32 * breath;

    float alpha = clamp((ring * 0.52 + innerRing * 0.45 + verticalSlit * 0.42) * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(whiteCol + emeraldSignal, alpha);
  }
`

/**
 * Remaining chapter architectural landmarks (Projects now lives inside the
 * dedicated physical product showcase ProjectsShowcase3D.tsx):
 * - Skills  (z = -28): Violet (#A855F7) architectural meridian cadence bars
 * - Contact (z = -56): Monumental crisp-white horizon eclipse with single Emerald signal
 */
export function ChapterEnvironments({
  isMobile,
  reducedMotion,
}: ChapterEnvironmentsProps) {
  const skillsRootRef = useRef<THREE.Group>(null)
  const skillsMatRef = useRef<THREE.LineBasicMaterial>(null)

  const contactRootRef = useRef<THREE.Group>(null)
  const eclipseMatRef = useRef<THREE.ShaderMaterial>(null)
  const contactHorizonMatRef = useRef<THREE.LineBasicMaterial>(null)

  const elapsedRef = useRef(0)
  const disposeTimerRef = useRef<number | null>(null)

  const skillsGeo = useMemo(() => {
    const verts: number[] = []
    const barCount = isMobile ? 9 : 15
    for (let i = 0; i < barCount; i += 1) {
      const t = i / (barCount - 1) - 0.5
      const x = t * (isMobile ? 5.6 : 9.8)
      const height = 1.4 + Math.cos(t * Math.PI) * 1.85
      verts.push(x, -height * 0.5, -Math.abs(t) * 2.2, x, height * 0.5, -Math.abs(t) * 2.2)
    }
    const hw = isMobile ? 3.5 : 5.8
    verts.push(-hw, 0, -0.4, hw, 0, -0.4)

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    return geo
  }, [isMobile])

  const contactHorizonGeo = useMemo(() => {
    const hw = isMobile ? 4.2 : 7.6
    const verts = [-hw, -1.55, -0.5, hw, -1.55, -0.5]
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    return geo
  }, [isMobile])

  const eclipseUniforms = useMemo(
    () => ({
      uOpacity: { value: 0 },
      uTime: { value: 0 },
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
        skillsGeo.dispose()
        contactHorizonGeo.dispose()
        disposeTimerRef.current = null
      }, 0)
    }
  }, [contactHorizonGeo, skillsGeo])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (!reducedMotion) {
      elapsedRef.current += dt
    }
    const t = elapsedRef.current
    const camZ = state.camera.position.z

    const skillsFade = smoothstep(1 - Math.abs(camZ - -22.5) / 18)
    if (skillsRootRef.current) skillsRootRef.current.visible = skillsFade > 0.005
    if (skillsFade > 0.005 && skillsMatRef.current) {
      skillsMatRef.current.opacity = 0.48 * skillsFade
    }

    const contactFade = smoothstep(1 - Math.abs(camZ - -50.8) / 19)
    if (contactRootRef.current) contactRootRef.current.visible = contactFade > 0.005
    if (contactFade > 0.005) {
      if (eclipseMatRef.current) {
        ;(eclipseMatRef.current.uniforms.uOpacity as THREE.IUniform<number>).value =
          contactFade * 0.64
        ;(eclipseMatRef.current.uniforms.uTime as THREE.IUniform<number>).value = t
      }
      if (contactHorizonMatRef.current) {
        contactHorizonMatRef.current.opacity = 0.28 * contactFade
      }
    }
  })

  return (
    <>
      <group ref={skillsRootRef} position={[0, 0, -28]}>
        <lineSegments geometry={skillsGeo}>
          <lineBasicMaterial
            ref={skillsMatRef}
            color="#A855F7"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
      </group>

      <group ref={contactRootRef} position={[0, 0, -56]}>
        <mesh position={[0, 0.12, -1.6]} scale={isMobile ? 6.6 : 9.4}>
          <planeGeometry args={[1, 1]} />
          <shaderMaterial
            ref={eclipseMatRef}
            vertexShader={ECLIPSE_VERTEX}
            fragmentShader={ECLIPSE_FRAGMENT}
            uniforms={eclipseUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <lineSegments geometry={contactHorizonGeo}>
          <lineBasicMaterial
            ref={contactHorizonMatRef}
            color="#F5F7FF"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </lineSegments>
      </group>
    </>
  )
}

export default ChapterEnvironments
