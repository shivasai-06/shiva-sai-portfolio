import { useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  applyProjectShowcaseCamera,
  sampleCameraPose,
  type CameraPoseTarget,
  type SceneState,
} from '../../lib/sceneState.ts'

export interface ScrollCameraRigProps {
  sceneStateRef: RefObject<SceneState>
  isMobile: boolean
  reducedMotion: boolean
}

/**
 * Drives the single persistent WebGL camera smoothly through the 5-chapter
 * Z-corridor based on normalized scroll progress, with subtle pointer parallax
 * and responsive pullback on mobile viewports.
 */
export function ScrollCameraRig({
  sceneStateRef,
  isMobile,
  reducedMotion,
}: ScrollCameraRigProps) {
  const { invalidate } = useThree()
  const currentLookAtRef = useRef(new THREE.Vector3(0, 0, 0))
  const poseRef = useRef<CameraPoseTarget>({
    posX: 0,
    posY: 0,
    posZ: isMobile ? 6.4 : 5.45,
    lookX: 0,
    lookY: 0,
    lookZ: 0,
    fov: isMobile ? 48 : 45,
    bank: 0,
    chapterIndex: 0,
  })
  const currentBankRef = useRef(0)
  const initializedRef = useRef(false)

  // Under reduced motion (frameloop="demand"), invalidate one clean frame
  // when scrolling or jumping via Navbar so the active 3D chapter updates.
  useEffect(() => {
    if (!reducedMotion || typeof window === 'undefined') {
      return
    }
    const onScroll = () => {
      invalidate()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
    }
  }, [invalidate, reducedMotion])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const sceneState = sceneStateRef.current
    if (!sceneState) {
      return
    }

    const pose = poseRef.current
    sampleCameraPose(sceneState.progress, sceneState.chapterStops, isMobile, pose)
    applyProjectShowcaseCamera(
      sceneState.projectsProgress,
      sceneState.projectsFocus,
      isMobile,
      pose,
    )
    sceneState.activeChapter = pose.chapterIndex

    // Smooth dynamic FOV dolly choreography (wide establishing <-> intimate close-up)
    const cam = state.camera
    if (cam instanceof THREE.PerspectiveCamera) {
      const targetFov = pose.fov
      if (Math.abs(cam.fov - targetFov) > 0.04) {
        const fovDamp = reducedMotion || !initializedRef.current ? 1 : 1 - Math.exp(-5.5 * dt)
        cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, fovDamp)
        cam.updateProjectionMatrix()
      }
    }

    // Subtle pointer parallax (disabled under reduced motion and scaled down deeper in page)
    const heroWeight = Math.max(0, 1 - sceneState.progress * 3.2)
    const parallaxScale = reducedMotion ? 0 : 0.6 + heroWeight * 0.4
    const pointerOffsetX = sceneState.pointerX * 0.22 * parallaxScale * sceneState.pointerActive
    const pointerOffsetY = sceneState.pointerY * 0.14 * parallaxScale * sceneState.pointerActive

    const targetX = pose.posX + pointerOffsetX
    const targetY = pose.posY + pointerOffsetY
    const targetZ = pose.posZ

    if (!initializedRef.current || reducedMotion) {
      cam.position.set(targetX, targetY, targetZ)
      currentLookAtRef.current.set(pose.lookX, pose.lookY, pose.lookZ)
      currentBankRef.current = 0
      cam.lookAt(currentLookAtRef.current)
      initializedRef.current = true
      return
    }

    // Frame-rate-independent exponential damping along the 3D spline
    const damp = 1 - Math.exp(-6.2 * dt)
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, targetX, damp)
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, targetY, damp)
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetZ, damp)

    currentLookAtRef.current.x = THREE.MathUtils.lerp(
      currentLookAtRef.current.x,
      pose.lookX,
      damp,
    )
    currentLookAtRef.current.y = THREE.MathUtils.lerp(
      currentLookAtRef.current.y,
      pose.lookY,
      damp,
    )
    currentLookAtRef.current.z = THREE.MathUtils.lerp(
      currentLookAtRef.current.z,
      pose.lookZ,
      damp,
    )

    cam.lookAt(currentLookAtRef.current)

    // Delicate cinematic roll/banking along horizontal curves
    currentBankRef.current = THREE.MathUtils.lerp(
      currentBankRef.current,
      pose.bank,
      1 - Math.exp(-5.0 * dt),
    )
    cam.rotation.z += currentBankRef.current
  })

  return null
}

export default ScrollCameraRig
