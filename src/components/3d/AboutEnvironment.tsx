import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneState } from '../../lib/sceneState.ts'

export interface AboutEnvironmentProps {
  sceneStateRef: RefObject<SceneState>
  isMobile: boolean
  reducedMotion: boolean
}

const ABOUT_Z = -14
const ABOUT_CAM_Z = -8.2
const FADE_RANGE = 17.5

const PLANE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const PLANE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uSeed;

  varying vec2 vUv;

  void main() {
    // Crisp architectural hairline border
    vec2 edge = min(vUv, 1.0 - vUv);
    float borderX = 1.0 - smoothstep(0.0, 0.012, edge.x);
    float borderY = 1.0 - smoothstep(0.0, 0.009, edge.y);
    float border = max(borderX, borderY);

    // Subtle interior vertical meridian rules
    float meridians = 1.0 - smoothstep(0.0, 0.016, abs(fract(vUv.x * 4.0) - 0.5) - 0.484);
    float scanLine = exp(-pow((vUv.y - fract(uTime * 0.09 + uSeed)) * 11.0, 2.0)) * 0.34;

    // Luminous smoked-glass fill with crisp edge rim
    float sheen = smoothstep(0.0, 1.0, vUv.x * 0.55 + vUv.y * 0.45) * 0.14;
    float fillAlpha = 0.11 + sheen + scanLine * 0.22;

    vec3 col = mix(vec3(0.03, 0.08, 0.1), uColor, border * 0.95 + meridians * 0.36 + scanLine + sheen);
    float alpha = (fillAlpha + border * 0.78 + meridians * 0.18 + scanLine * 0.38) * uOpacity;

    gl_FragColor = vec4(col, alpha);
  }
`

/**
 * About chapter 3D architecture (z = -14): three offset, translucent Cyan
 * (#00D9FF) architectural planes representing Full-Stack Development, AI, and
 * Cybersecurity, linked by a single crisp horizontal datum axis.
 */
export function AboutEnvironment({
  sceneStateRef,
  isMobile,
  reducedMotion,
}: AboutEnvironmentProps) {
  const rootRef = useRef<THREE.Group>(null)
  const clusterRef = useRef<THREE.Group>(null)
  const planeARef = useRef<THREE.Mesh>(null)
  const planeBRef = useRef<THREE.Mesh>(null)
  const planeCRef = useRef<THREE.Mesh>(null)
  const datumMatRef = useRef<THREE.LineBasicMaterial>(null)
  const nodeMatRef = useRef<THREE.PointsMaterial>(null)

  const matARef = useRef<THREE.ShaderMaterial>(null)
  const matBRef = useRef<THREE.ShaderMaterial>(null)
  const matCRef = useRef<THREE.ShaderMaterial>(null)

  const elapsedRef = useRef(0)
  const disposeTimerRef = useRef<number | null>(null)

  const uniformsA = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#00D9FF') },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uSeed: { value: 0.12 },
    }),
    [],
  )

  const uniformsB = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#00D9FF') },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uSeed: { value: 0.48 },
    }),
    [],
  )

  const uniformsC = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#39FF14') },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uSeed: { value: 0.78 },
    }),
    [],
  )

  // Single structural datum axis + three anchor intersection nodes
  const { datumGeo, nodesGeo } = useMemo(() => {
    const verts = isMobile
      ? [-3.0, -0.35, -1.6, 3.0, -0.35, -1.6]
      : [-5.2, -0.4, -1.6, 5.2, -0.4, -1.6]
    const dGeo = new THREE.BufferGeometry()
    dGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))

    const nVerts = isMobile
      ? [-1.6, -0.35, -0.8, 0.0, -0.35, -1.6, 1.6, -0.35, -2.4]
      : [-3.15, -0.4, -0.8, 0.05, -0.4, -1.6, 3.25, -0.4, -2.4]
    const nGeo = new THREE.BufferGeometry()
    nGeo.setAttribute('position', new THREE.Float32BufferAttribute(nVerts, 3))

    return { datumGeo: dGeo, nodesGeo: nGeo }
  }, [isMobile])

  useEffect(() => {
    if (disposeTimerRef.current !== null) {
      window.clearTimeout(disposeTimerRef.current)
      disposeTimerRef.current = null
    }

    return () => {
      disposeTimerRef.current = window.setTimeout(() => {
        datumGeo.dispose()
        nodesGeo.dispose()
        disposeTimerRef.current = null
      }, 0)
    }
  }, [datumGeo, nodesGeo])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const camZ = state.camera.position.z
    const raw = Math.min(Math.max(1 - Math.abs(camZ - ABOUT_CAM_Z) / FADE_RANGE, 0), 1)
    const fade = raw * raw * (3 - 2 * raw)

    if (rootRef.current) {
      rootRef.current.visible = fade > 0.005
    }
    if (fade <= 0.005) {
      return
    }

    if (!reducedMotion) {
      elapsedRef.current += dt
    }

    const t = elapsedRef.current
    const sceneState = sceneStateRef.current
    const px = reducedMotion ? 0 : (sceneState?.pointerX ?? 0) * (sceneState?.pointerActive ?? 0)
    const py = reducedMotion ? 0 : (sceneState?.pointerY ?? 0) * (sceneState?.pointerActive ?? 0)
    const localScroll = THREE.MathUtils.clamp((ABOUT_CAM_Z - camZ) / 14, -1, 1)

    const updatePlaneMat = (mat: THREE.ShaderMaterial | null, opacity: number) => {
      if (!mat) return
      ;(mat.uniforms.uOpacity as THREE.IUniform<number>).value = opacity
      ;(mat.uniforms.uTime as THREE.IUniform<number>).value = t
    }

    updatePlaneMat(matARef.current, fade * 0.92)
    updatePlaneMat(matBRef.current, fade * 0.95)
    updatePlaneMat(matCRef.current, fade * 0.78)

    if (datumMatRef.current) datumMatRef.current.opacity = fade * 0.48
    if (nodeMatRef.current) nodeMatRef.current.opacity = fade * 1.0

    if (clusterRef.current) {
      clusterRef.current.rotation.y = THREE.MathUtils.lerp(
        clusterRef.current.rotation.y,
        px * 0.09,
        0.04,
      )
      clusterRef.current.rotation.x = THREE.MathUtils.lerp(
        clusterRef.current.rotation.x,
        -py * 0.05,
        0.04,
      )
    }

    // Subtle depth-layered parallax across the three architectural planes
    if (planeARef.current) {
      planeARef.current.position.y = THREE.MathUtils.lerp(
        planeARef.current.position.y,
        (isMobile ? 0.55 : 0.45) + localScroll * 0.28 + py * 0.14,
        0.06,
      )
    }
    if (planeBRef.current) {
      planeBRef.current.position.y = THREE.MathUtils.lerp(
        planeBRef.current.position.y,
        0.05 - localScroll * 0.16 + py * 0.08,
        0.06,
      )
    }
    if (planeCRef.current) {
      planeCRef.current.position.y = THREE.MathUtils.lerp(
        planeCRef.current.position.y,
        (isMobile ? -0.45 : -0.35) + localScroll * 0.36 + py * 0.2,
        0.06,
      )
    }
  })

  return (
    <group ref={rootRef} position={[0, 0, ABOUT_Z]}>
      <group ref={clusterRef}>
        {/* Plane 01 — Full-Stack Architecture (Cyan, foreground left) */}
        <mesh
          ref={planeARef}
          position={isMobile ? [-1.55, 0.5, -0.2] : [-3.15, 0.42, -0.2]}
          rotation={[0, 0.26, 0]}
        >
          <planeGeometry args={isMobile ? [1.8, 2.65] : [2.55, 3.65]} />
          <shaderMaterial
            ref={matARef}
            vertexShader={PLANE_VERTEX}
            fragmentShader={PLANE_FRAGMENT}
            uniforms={uniformsA}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Plane 02 — AI Systems (Cyan, center-deep focal anchor) */}
        <mesh
          ref={planeBRef}
          position={[0.05, 0.05, -1.25]}
          rotation={[0, -0.06, 0]}
        >
          <planeGeometry args={isMobile ? [2.25, 3.2] : [3.45, 4.45]} />
          <shaderMaterial
            ref={matBRef}
            vertexShader={PLANE_VERTEX}
            fragmentShader={PLANE_FRAGMENT}
            uniforms={uniformsB}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Plane 03 — Cybersecurity Meridian (Subtle Emerald-Cyan echo, right) */}
        <mesh
          ref={planeCRef}
          position={isMobile ? [1.55, -0.45, -1.85] : [3.2, -0.35, -1.85]}
          rotation={[0, -0.28, 0]}
        >
          <planeGeometry args={isMobile ? [1.75, 2.55] : [2.5, 3.5]} />
          <shaderMaterial
            ref={matCRef}
            vertexShader={PLANE_VERTEX}
            fragmentShader={PLANE_FRAGMENT}
            uniforms={uniformsC}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Connecting structural datum axis & anchor nodes */}
        <lineSegments geometry={datumGeo}>
          <lineBasicMaterial
            ref={datumMatRef}
            color="#00D9FF"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
        <points geometry={nodesGeo}>
          <pointsMaterial
            ref={nodeMatRef}
            color="#F5F7FF"
            size={0.095}
            transparent
            opacity={0}
            depthWrite={false}
            sizeAttenuation
          />
        </points>
      </group>
    </group>
  )
}

export default AboutEnvironment
