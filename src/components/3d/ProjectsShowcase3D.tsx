import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneState } from '../../lib/sceneState.ts'
import { useStudioEnv } from './studioEnv.ts'

export interface ProjectsShowcase3DProps {
  sceneStateRef: RefObject<SceneState>
  isMobile: boolean
  reducedMotion: boolean
}

const PROJECTS_Z = -42

function smoothstep(t: number): number {
  const c = Math.min(Math.max(t, 0), 1)
  return c * c * (3 - 2 * c)
}

/**
 * Computes per-project visibility (0..1) and unfold factor (0..1) from the
 * continuous Projects showcase scroll timeline [0..1].
 */
function getActFactors(projectsProgress: number, index: number): {
  presence: number
  unfold: number
  localT: number
} {
  const start = index * 0.25
  const end = start + 0.25
  if (projectsProgress < start - 0.06 || projectsProgress > end + 0.06) {
    return { presence: 0, unfold: 0, localT: 0 }
  }
  const localT = (projectsProgress - start) / 0.25
  const enter = smoothstep((localT + 0.08) / 0.28)
  const exit = 1 - smoothstep((localT - 0.74) / 0.3)
  const presence = Math.min(Math.max(enter * exit, 0), 1)
  const unfold = smoothstep((localT - 0.06) / 0.32) * (1 - smoothstep((localT - 0.8) / 0.22) * 0.35)
  return { presence, unfold, localT }
}

function createShieldGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, 1.55)
  shape.lineTo(1.22, 0.96)
  shape.lineTo(1.06, -0.62)
  shape.lineTo(0, -1.55)
  shape.lineTo(-1.06, -0.62)
  shape.lineTo(-1.22, 0.96)
  shape.closePath()

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.055,
    bevelSegments: 3,
  })
  geo.center()
  return geo
}

function createRoundedSlabGeometry(
  w: number,
  h: number,
  d: number,
  r = 0.08,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  const hw = w / 2
  const hh = h / 2
  shape.moveTo(-hw + r, -hh)
  shape.lineTo(hw - r, -hh)
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r)
  shape.lineTo(hw, hh - r)
  shape.quadraticCurveTo(hw, hh, hw - r, hh)
  shape.lineTo(-hw + r, hh)
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r)
  shape.lineTo(-hw, -hh + r)
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
  })
  geo.center()
  return geo
}

/**
 * Four bespoke, physical-material 3D product showcase assemblies at z = -42:
 *  01 CyberShadow   — Layered beveled digital shield with emerald circuit core
 *  02 EventPilot AI — Three precision-stacked cyan architectural console layers
 *  03 DSSEduAI      — Five ascending rose-pink/violet roadmap tablets
 *  04 Project Arise — Partially sealed obsidian prototype with warm-orange aperture
 *
 * Uses shared PMREM studio reflections (zero extra bake cost), zero spinning
 * Platonic solids, and zero per-frame React state updates.
 */
export function ProjectsShowcase3D({
  sceneStateRef,
  isMobile,
  reducedMotion,
}: ProjectsShowcase3DProps) {
  const envTexture = useStudioEnv()
  const rootRef = useRef<THREE.Group>(null)

  // Act 01 — CyberShadow refs
  const csGroupRef = useRef<THREE.Group>(null)
  const csFrontRef = useRef<THREE.Mesh>(null)
  const csBackRef = useRef<THREE.Mesh>(null)
  const csCoreRef = useRef<THREE.Group>(null)

  // Act 02 — EventPilot AI refs
  const epGroupRef = useRef<THREE.Group>(null)
  const epLayerRefs = useRef<Array<THREE.Group | null>>([])
  const epBridgeRef = useRef<THREE.LineSegments>(null)

  // Act 03 — DSSEduAI refs
  const deGroupRef = useRef<THREE.Group>(null)
  const deStepRefs = useRef<Array<THREE.Group | null>>([])

  // Act 04 — Project Arise refs
  const paGroupRef = useRef<THREE.Group>(null)
  const paLeftDoorRef = useRef<THREE.Mesh>(null)
  const paRightDoorRef = useRef<THREE.Mesh>(null)
  const paApertureMatRef = useRef<THREE.MeshBasicMaterial>(null)

  const elapsedRef = useRef(0)
  const disposeTimerRef = useRef<number | null>(null)

  const geometries = useMemo(() => {
    const shieldPlate = createShieldGeometry()
    const shieldEdges = new THREE.EdgesGeometry(shieldPlate, 22)

    // CyberShadow internal circuit trace geometry
    const circuitVerts = [
      0, 1.05, 0, 0, -1.05, 0,
      -0.78, 0.52, 0, -0.25, 0.52, 0, -0.25, 0.52, 0, 0, 0.25, 0,
      0.78, 0.52, 0, 0.25, 0.52, 0, 0.25, 0.52, 0, 0, 0.25, 0,
      -0.68, -0.15, 0, -0.22, -0.15, 0, -0.22, -0.15, 0, 0, -0.45, 0,
      0.68, -0.15, 0, 0.22, -0.15, 0, 0.22, -0.15, 0, 0, -0.45, 0,
      -0.45, -0.68, 0, 0.45, -0.68, 0,
    ]
    const circuitGeo = new THREE.BufferGeometry()
    circuitGeo.setAttribute('position', new THREE.Float32BufferAttribute(circuitVerts, 3))

    const circuitNodeVerts = [
      0, 1.05, 0, 0, -1.05, 0, 0, 0.25, 0, 0, -0.45, 0,
      -0.78, 0.52, 0, 0.78, 0.52, 0, -0.68, -0.15, 0, 0.68, -0.15, 0,
      -0.45, -0.68, 0, 0.45, -0.68, 0,
    ]
    const circuitNodesGeo = new THREE.BufferGeometry()
    circuitNodesGeo.setAttribute('position', new THREE.Float32BufferAttribute(circuitNodeVerts, 3))

    // EventPilot AI stacked beveled console slabs
    const epSlab = createRoundedSlabGeometry(2.7, 0.34, 1.45, 0.08)
    const epEdges = new THREE.EdgesGeometry(epSlab, 24)
    const epBridgeVerts = [
      -1.05, -0.95, 0.45, -1.05, 0.95, 0.45,
      1.05, -0.95, 0.45, 1.05, 0.95, 0.45,
      -1.05, -0.95, -0.45, -1.05, 0.95, -0.45,
      1.05, -0.95, -0.45, 1.05, 0.95, -0.45,
    ]
    const epBridgeGeo = new THREE.BufferGeometry()
    epBridgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(epBridgeVerts, 3))

    // DSSEduAI five ascending roadmap tablets
    const deTablet = createRoundedSlabGeometry(0.56, 1.55, 0.16, 0.06)
    const deEdges = new THREE.EdgesGeometry(deTablet, 22)
    const deCurvePoints: THREE.Vector3[] = []
    for (let i = 0; i < 5; i += 1) {
      deCurvePoints.push(new THREE.Vector3(-1.35 + i * 0.68, -0.82 + i * 0.42, 0.32 - i * 0.16))
    }
    const deCurveGeo = new THREE.BufferGeometry().setFromPoints(deCurvePoints)
    const deCurveMat = new THREE.LineBasicMaterial({
      color: '#FF4D9D',
      transparent: true,
      opacity: 0.78,
    })
    const deCurveLine = new THREE.Line(deCurveGeo, deCurveMat)

    // Project Arise obsidian prototype casing doors & back frame
    const paDoor = createRoundedSlabGeometry(1.18, 2.95, 0.24, 0.07)
    const paDoorEdges = new THREE.EdgesGeometry(paDoor, 22)
    const paBack = createRoundedSlabGeometry(2.58, 3.15, 0.18, 0.08)

    return {
      shieldPlate,
      shieldEdges,
      circuitGeo,
      circuitNodesGeo,
      epSlab,
      epEdges,
      epBridgeGeo,
      deTablet,
      deEdges,
      deCurveGeo,
      deCurveMat,
      deCurveLine,
      paDoor,
      paDoorEdges,
      paBack,
    }
  }, [])

  useEffect(() => {
    if (disposeTimerRef.current !== null) {
      window.clearTimeout(disposeTimerRef.current)
      disposeTimerRef.current = null
    }

    return () => {
      disposeTimerRef.current = window.setTimeout(() => {
        geometries.shieldPlate.dispose()
        geometries.shieldEdges.dispose()
        geometries.circuitGeo.dispose()
        geometries.circuitNodesGeo.dispose()
        geometries.epSlab.dispose()
        geometries.epEdges.dispose()
        geometries.epBridgeGeo.dispose()
        geometries.deTablet.dispose()
        geometries.deEdges.dispose()
        geometries.deCurveGeo.dispose()
        geometries.deCurveMat.dispose()
        geometries.paDoor.dispose()
        geometries.paDoorEdges.dispose()
        geometries.paBack.dispose()
        disposeTimerRef.current = null
      }, 0)
    }
  }, [geometries])

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05)
    const sceneState = sceneStateRef.current
    if (!sceneState) return

    if (!reducedMotion) {
      elapsedRef.current += dt
    }

    const t = elapsedRef.current
    const focus = isMobile ? 0 : sceneState.projectsFocus
    const progress = sceneState.projectsProgress

    if (rootRef.current) {
      rootRef.current.visible = !isMobile && focus > 0.01
    }
    if (isMobile || focus <= 0.01) {
      return
    }

    const px = reducedMotion ? 0 : sceneState.pointerX * sceneState.pointerActive
    const py = reducedMotion ? 0 : sceneState.pointerY * sceneState.pointerActive

    // --- 01 CyberShadow (object on RIGHT, text LEFT) ---
    const cs = getActFactors(progress, 0)
    if (csGroupRef.current) {
      const vis = cs.presence * focus
      csGroupRef.current.visible = vis > 0.01
      if (vis > 0.01) {
        const s = 0.72 + 0.34 * vis
        csGroupRef.current.scale.setScalar(s)
        csGroupRef.current.position.set(1.85, 0.04 + Math.sin(t * 0.6) * 0.05, 0.8 - (1 - vis) * 2.4)
        csGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          csGroupRef.current.rotation.y,
          -0.38 + px * 0.24 + (cs.localT - 0.5) * 0.28,
          0.08,
        )
        csGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          csGroupRef.current.rotation.x,
          0.08 - py * 0.14,
          0.08,
        )
        if (csFrontRef.current) csFrontRef.current.position.z = 0.14 + cs.unfold * 0.58
        if (csBackRef.current) csBackRef.current.position.z = -0.14 - cs.unfold * 0.58
        if (csCoreRef.current) {
          const coreScale = 0.88 + cs.unfold * 0.18
          csCoreRef.current.scale.setScalar(coreScale)
        }
      }
    }

    // --- 02 EventPilot AI (object on LEFT, text RIGHT) ---
    const ep = getActFactors(progress, 1)
    if (epGroupRef.current) {
      const vis = ep.presence * focus
      epGroupRef.current.visible = vis > 0.01
      if (vis > 0.01) {
        epGroupRef.current.scale.setScalar(0.7 + 0.34 * vis)
        epGroupRef.current.position.set(-1.85, 0.02 + Math.cos(t * 0.55) * 0.05, 0.8 - (1 - vis) * 2.4)
        epGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          epGroupRef.current.rotation.y,
          0.42 + px * 0.24 + (ep.localT - 0.5) * 0.26,
          0.08,
        )
        epGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          epGroupRef.current.rotation.x,
          0.32 - py * 0.14,
          0.08,
        )
        const spread = 0.32 + ep.unfold * 0.62
        for (let i = 0; i < 3; i += 1) {
          const layer = epLayerRefs.current[i]
          if (!layer) continue
          const offset = (i - 1) * spread
          layer.position.y = offset
          layer.position.z = (i - 1) * ep.unfold * 0.26
        }
        if (epBridgeRef.current) {
          epBridgeRef.current.scale.y = 0.35 + ep.unfold * 0.82
        }
      }
    }

    // --- 03 DSSEduAI (object on RIGHT, text LEFT) ---
    const de = getActFactors(progress, 2)
    if (deGroupRef.current) {
      const vis = de.presence * focus
      deGroupRef.current.visible = vis > 0.01
      if (vis > 0.01) {
        deGroupRef.current.scale.setScalar(0.7 + 0.34 * vis)
        deGroupRef.current.position.set(1.85, 0.0 + Math.sin(t * 0.58 + 1) * 0.05, 0.8 - (1 - vis) * 2.4)
        deGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          deGroupRef.current.rotation.y,
          -0.36 + px * 0.24 + (de.localT - 0.5) * 0.24,
          0.08,
        )
        deGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          deGroupRef.current.rotation.x,
          0.1 - py * 0.12,
          0.08,
        )
        for (let i = 0; i < 5; i += 1) {
          const stepEl = deStepRefs.current[i]
          if (!stepEl) continue
          const stagger = smoothstep((de.unfold * 1.4 - i * 0.1))
          stepEl.position.y = (-0.82 + i * 0.42) * (0.35 + 0.65 * stagger)
          stepEl.position.z = (0.32 - i * 0.16) * (0.2 + 0.8 * stagger)
        }
      }
    }

    // --- 04 Project Arise (object on LEFT, text RIGHT) ---
    const pa = getActFactors(progress, 3)
    if (paGroupRef.current) {
      const vis = pa.presence * focus
      paGroupRef.current.visible = vis > 0.01
      if (vis > 0.01) {
        paGroupRef.current.scale.setScalar(0.72 + 0.34 * vis)
        paGroupRef.current.position.set(-1.85, 0.0 + Math.sin(t * 0.5 + 2) * 0.04, 0.8 - (1 - vis) * 2.4)
        paGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          paGroupRef.current.rotation.y,
          0.34 + px * 0.2 + (pa.localT - 0.5) * 0.2,
          0.08,
        )
        paGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          paGroupRef.current.rotation.x,
          0.06 - py * 0.12,
          0.08,
        )
        // Partially parted obsidian shutters (honestly signaling IN DEVELOPMENT)
        const doorGap = 0.61 + pa.unfold * 0.34
        if (paLeftDoorRef.current) paLeftDoorRef.current.position.x = -doorGap
        if (paRightDoorRef.current) paRightDoorRef.current.position.x = doorGap
        if (paApertureMatRef.current) {
          const pulse = reducedMotion ? 0.85 : 0.68 + 0.3 * Math.sin(t * 1.4)
          paApertureMatRef.current.opacity = pulse * vis
        }
      }
    }
  })

  const stepColors = ['#7c3aed', '#9b42d6', '#c646b9', '#e8499f', '#FF4D9D'] as const

  return (
    <group ref={rootRef} position={[0, 0, PROJECTS_Z]}>
      {/* 01 CyberShadow — Emerald & Deep Navy Layered Digital Shield */}
      <group ref={csGroupRef} visible={false}>
        <mesh ref={csFrontRef} geometry={geometries.shieldPlate} position={[0, 0, 0.55]}>
          <meshPhysicalMaterial
            color="#0a1f16"
            envMap={envTexture}
            envMapIntensity={1.6}
            metalness={0.68}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.08}
            transparent
            opacity={0.78}
          />
          <lineSegments geometry={geometries.shieldEdges}>
            <lineBasicMaterial color="#39FF14" transparent opacity={0.85} />
          </lineSegments>
        </mesh>

        {/* Internal illuminated emerald circuit core */}
        <group ref={csCoreRef}>
          <mesh>
            <planeGeometry args={[1.65, 2.25]} />
            <meshBasicMaterial
              color="#39FF14"
              transparent
              opacity={0.09}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <lineSegments geometry={geometries.circuitGeo}>
            <lineBasicMaterial color="#39FF14" transparent opacity={0.95} />
          </lineSegments>
          <points geometry={geometries.circuitNodesGeo}>
            <pointsMaterial
              color="#e6ffe0"
              size={0.11}
              transparent
              opacity={0.95}
              sizeAttenuation
            />
          </points>
        </group>

        <mesh ref={csBackRef} geometry={geometries.shieldPlate} position={[0, 0, -0.55]}>
          <meshPhysicalMaterial
            color="#071321"
            envMap={envTexture}
            envMapIntensity={1.4}
            metalness={0.8}
            roughness={0.22}
            clearcoat={0.9}
          />
          <lineSegments geometry={geometries.shieldEdges}>
            <lineBasicMaterial color="#39FF14" transparent opacity={0.48} />
          </lineSegments>
        </mesh>
      </group>

      {/* 02 EventPilot AI — Cyan & Slate Three-Tier Stacked Console */}
      <group ref={epGroupRef} visible={false}>
        {[0, 1, 2].map((i) => (
          <group
            key={i}
            ref={(el) => {
              epLayerRefs.current[i] = el
            }}
            position={[0, (i - 1) * 0.65, 0]}
          >
            <mesh geometry={geometries.epSlab}>
              <meshPhysicalMaterial
                color={i === 1 ? '#0c2333' : '#091522'}
                envMap={envTexture}
                envMapIntensity={1.6}
                metalness={0.72}
                roughness={0.16}
                clearcoat={1}
                clearcoatRoughness={0.08}
                transparent
                opacity={0.88}
              />
              <lineSegments geometry={geometries.epEdges}>
                <lineBasicMaterial
                  color={i === 1 ? '#e2f9ff' : '#00D9FF'}
                  transparent
                  opacity={i === 1 ? 0.9 : 0.72}
                />
              </lineSegments>
            </mesh>
          </group>
        ))}
        <lineSegments ref={epBridgeRef} geometry={geometries.epBridgeGeo}>
          <lineBasicMaterial
            color="#00D9FF"
            transparent
            opacity={0.62}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
      </group>

      {/* 03 DSSEduAI — Rose-Pink & Violet Five Ascending Roadmap Tablets */}
      <group ref={deGroupRef} visible={false}>
        {stepColors.map((col, i) => (
          <group
            key={col}
            ref={(el) => {
              deStepRefs.current[i] = el
            }}
            position={[-1.35 + i * 0.68, -0.82 + i * 0.42, 0.32 - i * 0.16]}
          >
            <mesh geometry={geometries.deTablet}>
              <meshPhysicalMaterial
                color="#140d24"
                envMap={envTexture}
                envMapIntensity={1.65}
                metalness={0.66}
                roughness={0.16}
                clearcoat={1}
                clearcoatRoughness={0.08}
                emissive={col}
                emissiveIntensity={0.16}
              />
              <lineSegments geometry={geometries.deEdges}>
                <lineBasicMaterial color={col} transparent opacity={0.9} />
              </lineSegments>
            </mesh>
          </group>
        ))}
        <primitive object={geometries.deCurveLine} />
      </group>

      {/* 04 Project Arise — Warm Orange & Obsidian Partially Sealed Prototype */}
      <group ref={paGroupRef} visible={false}>
        {/* Deep obsidian backing shell */}
        <mesh geometry={geometries.paBack} position={[0, 0, -0.35]}>
          <meshPhysicalMaterial
            color="#07080a"
            envMap={envTexture}
            envMapIntensity={1.2}
            metalness={0.85}
            roughness={0.26}
          />
        </mesh>

        {/* Warm orange internal aperture glow */}
        <mesh position={[0, 0, -0.18]}>
          <planeGeometry args={[0.92, 2.55]} />
          <meshBasicMaterial
            ref={paApertureMatRef}
            color="#FF8A3D"
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </mesh>

        {/* Crisp white-amber central seam */}
        <mesh position={[0, 0, -0.15]}>
          <planeGeometry args={[0.06, 2.35]} />
          <meshBasicMaterial color="#fff3e6" transparent opacity={0.9} />
        </mesh>

        {/* Left sliding obsidian shutter */}
        <mesh ref={paLeftDoorRef} geometry={geometries.paDoor} position={[-0.86, 0, 0.14]}>
          <meshPhysicalMaterial
            color="#0c0e12"
            envMap={envTexture}
            envMapIntensity={1.55}
            metalness={0.78}
            roughness={0.2}
            clearcoat={0.9}
          />
          <lineSegments geometry={geometries.paDoorEdges}>
            <lineBasicMaterial color="#FF8A3D" transparent opacity={0.72} />
          </lineSegments>
        </mesh>

        {/* Right sliding obsidian shutter */}
        <mesh ref={paRightDoorRef} geometry={geometries.paDoor} position={[0.86, 0, 0.14]}>
          <meshPhysicalMaterial
            color="#0c0e12"
            envMap={envTexture}
            envMapIntensity={1.55}
            metalness={0.78}
            roughness={0.2}
            clearcoat={0.9}
          />
          <lineSegments geometry={geometries.paDoorEdges}>
            <lineBasicMaterial color="#FF8A3D" transparent opacity={0.72} />
          </lineSegments>
        </mesh>
      </group>
    </group>
  )
}

export default ProjectsShowcase3D
