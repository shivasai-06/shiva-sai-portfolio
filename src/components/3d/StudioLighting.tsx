import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { StudioEnvContext } from './studioEnv.ts'

export interface StudioLightingProps {
  children: ReactNode
}

/**
 * Shared dark-studio PMREM reflection environment + physical key/rim lighting.
 * Bakes once using pure Three.js (zero @react-three/drei dependency) so all
 * physical 3D product showcase assemblies share crisp brushed-glass reflections
 * with StrictMode-safe disposal.
 */
export function StudioLighting({ children }: StudioLightingProps) {
  const { gl } = useThree()
  const disposeTimerRef = useRef<number | null>(null)

  const envTarget = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    pmrem.compileEquirectangularShader()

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
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      })
      const mesh = new THREE.Mesh(geometry, mat)
      mesh.position.set(...position)
      mesh.rotation.set(...rotation)
      mesh.scale.set(...scale)
      envScene.add(mesh)
      disposables.push(geometry, mat)
    }

    // Crisp overhead white-navy studio softbox
    addPanel(
      new THREE.PlaneGeometry(1, 1),
      '#dce7ff',
      2.6,
      [0, 6, 3],
      [Math.PI / 2.6, 0, 0],
      [10, 4.5, 1],
    )
    // Cool cyan architectural rim strip (right)
    addPanel(
      new THREE.PlaneGeometry(1, 1),
      '#00D9FF',
      2.4,
      [6.5, 1.5, -1.5],
      [0, -Math.PI / 2.1, 0],
      [3.5, 9, 1],
    )
    // Subtle emerald studio bounce (left)
    addPanel(
      new THREE.PlaneGeometry(1, 1),
      '#39FF14',
      1.8,
      [-6.5, 0.8, 1.5],
      [0, Math.PI / 2.1, 0],
      [3, 8, 1],
    )
    // Warm amber subtle opposite fill (deep rear)
    addPanel(
      new THREE.PlaneGeometry(1, 1),
      '#FF8A3D',
      1.1,
      [3, -2.5, -6],
      [0, Math.PI, 0],
      [5, 4, 1],
    )
    // Deep midnight-navy studio floor bounce
    addPanel(
      new THREE.CircleGeometry(1, 32),
      '#0a1426',
      1.4,
      [0, -5, 0],
      [-Math.PI / 2, 0, 0],
      [12, 12, 1],
    )

    const target = pmrem.fromScene(envScene, 0.045)

    for (const item of disposables) {
      item.dispose()
    }
    pmrem.dispose()

    return target
  }, [gl])

  useEffect(() => {
    if (disposeTimerRef.current !== null) {
      window.clearTimeout(disposeTimerRef.current)
      disposeTimerRef.current = null
    }

    return () => {
      disposeTimerRef.current = window.setTimeout(() => {
        envTarget.dispose()
        disposeTimerRef.current = null
      }, 0)
    }
  }, [envTarget])

  return (
    <StudioEnvContext.Provider value={envTarget.texture}>
      <hemisphereLight args={['#1d3154', '#05080d', 0.65]} />
      <ambientLight intensity={0.22} color="#b8c9e0" />
      <directionalLight position={[5, 7, 6]} intensity={1.9} color="#eef3ff" />
      <directionalLight position={[-6, 2, -4]} intensity={0.95} color="#00D9FF" />
      <directionalLight position={[4, -3, 2]} intensity={0.55} color="#39FF14" />
      {children}
    </StudioEnvContext.Provider>
  )
}

export default StudioLighting
