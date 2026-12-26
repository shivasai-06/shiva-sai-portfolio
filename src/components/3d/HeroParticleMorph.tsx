import { useCallback, useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap } from '../../lib/gsap.ts'
import { buildParticleAttributes } from '../../lib/particleShapes.ts'
import type { SceneState } from '../../lib/sceneState.ts'
import { TechUniverseScene } from './TechUniverseScene.tsx'

export interface HeroParticleFieldProps {
  /** Shared mutable state ref driven by GSAP ScrollTrigger & window pointer input. */
  sceneStateRef: RefObject<SceneState>
  reducedMotion: boolean
  isMobile: boolean
  /** Triggers the initial convergence into "SHIVA SAI" after LoadingScreen finishes. */
  ready: boolean
  /** Current formation index (0=Core, 1=Identity, 2=Helix). */
  formationIndex: number
  /** Incrementing pulse counter for click-to-disperse bursts. */
  burstNonce: number
}

const DESKTOP_PARTICLE_COUNT = 5600
const MOBILE_PARTICLE_COUNT = 2600
const IDENTITY_INDEX = 1

interface FormationPalette {
  deep: string
  accent: string
  highlight: string
  rim: string
}

// Cohesive jewel-toned palettes per formation (anchored on #030504 & #39FF14)
const FORMATION_PALETTES: readonly FormationPalette[] = [
  // Core: Cyan + Emerald + Violet
  { deep: '#144c8a', accent: '#00D9FF', highlight: '#F5F7FF', rim: '#39FF14' },
  // Identity ("SHIVA SAI"): Emerald + Cyan + White highlights
  { deep: '#0e6b22', accent: '#39FF14', highlight: '#F5F7FF', rim: '#00D9FF' },
  // Helix: Violet + Pink + Orange warm-cool energy
  { deep: '#6d28d9', accent: '#FF4D9D', highlight: '#FF8A3D', rim: '#A855F7' },
] as const

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aPosTo;
  attribute vec3 aScatter;
  attribute float aSize;
  attribute float aPhase;
  attribute float aColorMix;

  uniform float uTime;
  uniform float uMorph;
  uniform float uDisperse;
  uniform float uReveal;
  uniform float uPixelRatio;
  uniform float uMobileBoost;
  uniform vec2 uPointer;
  uniform float uPointerActive;

  varying float vColorMix;
  varying float vGlow;
  varying float vAlpha;
  varying float vShimmer;

  void main() {
    // Smooth GPU-side morph interpolation between formations
    float easedMorph = uMorph * uMorph * (3.0 - 2.0 * uMorph);
    vec3 basePos = mix(position, aPosTo, easedMorph);

    // Subtle organic idle breathing & depth motion
    float breath = 1.0 + 0.014 * sin(uTime * 0.9);
    basePos.xy *= breath;
    float driftAmp = 0.024;
    basePos.x += sin(uTime * 0.62 + aPhase) * driftAmp;
    basePos.y += cos(uTime * 0.55 + aPhase * 1.17) * driftAmp;
    basePos.z += sin(uTime * 0.48 + aPhase * 0.83) * (driftAmp * 1.35);

    // Restrained swirl dispersion during intro, click burst, or formation morph
    float disperseAmount = clamp(uDisperse, 0.0, 1.6);
    float swirlAngle = disperseAmount * 1.45 * (0.45 + aColorMix);
    float s = sin(swirlAngle);
    float c = cos(swirlAngle);
    vec3 scatterVec = vec3(
      aScatter.x * c - aScatter.z * s,
      aScatter.y,
      aScatter.x * s + aScatter.z * c
    );
    vec3 pos = basePos + scatterVec * disperseAmount * 0.88;

    // Gentle local pointer repulsion + subtle emerald flare
    vec2 toParticle = pos.xy - uPointer;
    float pointerDist = length(toParticle);
    float pointerInfluence = smoothstep(1.05, 0.0, pointerDist) * uPointerActive;
    vec2 pushDir = pointerDist > 0.001 ? toParticle / pointerDist : vec2(0.0, 1.0);
    pos.xy += pushDir * pointerInfluence * 0.22;
    pos.z += pointerInfluence * 0.28;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = 1.0 / max(-mvPosition.z, 0.8);
    float sizePulse = 0.9 + 0.1 * sin(uTime * 1.25 + aPhase * 1.7);
    gl_PointSize = clamp(
      aSize * uPixelRatio * uMobileBoost * depthScale * (sizePulse + pointerInfluence * 0.5),
      1.5,
      20.0
    );

    // Soft sweeping light-wave shimmer across the formation
    float sweepPos = mod(uTime * 0.55, 6.2) - 3.1;
    vShimmer = smoothstep(1.0, 0.0, abs(basePos.x - sweepPos)) * 0.55;

    vColorMix = aColorMix;
    vGlow = pointerInfluence;
    float depthFade = smoothstep(-9.5, -2.6, mvPosition.z);
    vAlpha = clamp(
      (0.6 + 0.36 * sizePulse + pointerInfluence * 0.34 + vShimmer * 0.16) * depthFade * uReveal * (uMobileBoost > 1.01 ? 1.18 : 1.0),
      0.0,
      1.0
    );
  }
`

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorDeep;
  uniform vec3 uColorAccent;
  uniform vec3 uColorHighlight;
  uniform vec3 uColorRim;

  varying float vColorMix;
  varying float vGlow;
  varying float vAlpha;
  varying float vShimmer;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    // Crisp luminous core + soft atmospheric halo
    float core = smoothstep(0.25, 0.0, dist);
    float halo = pow(smoothstep(0.5, 0.0, dist), 2.05);

    // Sophisticated multi-color blend across depth/particles (never harsh neon rainbow)
    vec3 baseColor = mix(uColorDeep, uColorAccent, smoothstep(0.08, 0.62, vColorMix));
    baseColor = mix(baseColor, uColorRim, smoothstep(0.58, 0.9, vColorMix) * 0.55 + vShimmer * 0.25);
    baseColor = mix(
      baseColor,
      uColorHighlight,
      smoothstep(0.84, 1.0, vColorMix) * 0.55 + core * 0.44 + vGlow * 0.52
    );

    float alpha = (halo * 0.8 + core * 0.54) * vAlpha;
    gl_FragColor = vec4(baseColor, alpha);
  }
`

function getFormationArray(
  attributes: ReturnType<typeof buildParticleAttributes>,
  index: number,
): Float32Array {
  const wrapped = ((index % 3) + 3) % 3
  if (wrapped === 1) return attributes.typography
  if (wrapped === 2) return attributes.knot
  return attributes.core
}

/**
 * Hero chapter 3D scene rendered inside the single persistent PortfolioCanvas.
 * Aligns dynamically to the Hero right-column anchor slot on desktop and
 * mobile while preserving all SHIVA SAI particle identity shaders & interactions.
 */
export function HeroParticleField({
  sceneStateRef,
  reducedMotion,
  isMobile,
  ready,
  formationIndex,
  burstNonce,
}: HeroParticleFieldProps) {
  const { gl, size, invalidate } = useThree()
  const chapterRootRef = useRef<THREE.Group>(null)
  const groupRef = useRef<THREE.Group>(null)
  const pointsRef = useRef<THREE.Points>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const elapsedRef = useRef(0)
  const scrollProgressRef = useRef(0)
  const pointerLocalRef = useRef(new THREE.Vector2(0, 0))
  const pointerActiveRef = useRef(0)
  const currentFormationRef = useRef(formationIndex)
  const lastBurstRef = useRef(burstNonce)
  const disposeTimerRef = useRef<number | null>(null)
  const morphTweenRef = useRef<gsap.core.Timeline | null>(null)
  const burstTweenRef = useRef<gsap.core.Timeline | null>(null)
  const revealTweenRef = useRef<gsap.core.Timeline | null>(null)

  const particleCount = isMobile ? MOBILE_PARTICLE_COUNT : DESKTOP_PARTICLE_COUNT

  const targetColorsRef = useRef({
    deep: new THREE.Color(FORMATION_PALETTES[IDENTITY_INDEX]?.deep ?? '#0e6b22'),
    accent: new THREE.Color(FORMATION_PALETTES[IDENTITY_INDEX]?.accent ?? '#39FF14'),
    highlight: new THREE.Color(FORMATION_PALETTES[IDENTITY_INDEX]?.highlight ?? '#F5F7FF'),
    rim: new THREE.Color(FORMATION_PALETTES[IDENTITY_INDEX]?.rim ?? '#00D9FF'),
  })

  const animStateRef = useRef({
    morph: 0,
    disperse: reducedMotion ? 0 : 1.18,
    reveal: reducedMotion ? 1 : 0.42,
  })

  const attributes = useMemo(
    () => buildParticleAttributes(particleCount),
    [particleCount],
  )

  // Start directly on Identity ("SHIVA SAI") so it is the unmistakable centerpiece.
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(attributes.typography.slice(), 3),
    )
    geo.setAttribute(
      'aPosTo',
      new THREE.BufferAttribute(attributes.typography.slice(), 3),
    )
    geo.setAttribute('aScatter', new THREE.BufferAttribute(attributes.scatter, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(attributes.sizes, 1))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(attributes.phases, 1))
    geo.setAttribute('aColorMix', new THREE.BufferAttribute(attributes.colorMix, 1))
    return geo
  }, [attributes])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uDisperse: { value: 1.18 },
      uReveal: { value: 0.42 },
      uPixelRatio: { value: 1 },
      uMobileBoost: { value: 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerActive: { value: 0 },
      uColorDeep: { value: new THREE.Color('#0e6b22') },
      uColorAccent: { value: new THREE.Color('#39FF14') },
      uColorHighlight: { value: new THREE.Color('#F5F7FF') },
      uColorRim: { value: new THREE.Color('#00D9FF') },
    }),
    [],
  )

  const triggerMorph = useCallback(
    (targetIndex?: number) => {
      const next =
        targetIndex !== undefined
          ? ((targetIndex % 3) + 3) % 3
          : (currentFormationRef.current + 1) % 3

      if (next === currentFormationRef.current && morphTweenRef.current) {
        return
      }

      const geo = pointsRef.current?.geometry
      if (!geo) {
        return
      }

      const posAttr = geo.getAttribute('position') as THREE.BufferAttribute | undefined
      const toAttr = geo.getAttribute('aPosTo') as THREE.BufferAttribute | undefined
      if (!posAttr || !toAttr) {
        return
      }

      const state = animStateRef.current
      morphTweenRef.current?.kill()

      if (reducedMotion) {
        const nextArr = getFormationArray(attributes, next)
        ;(posAttr.array as Float32Array).set(nextArr)
        posAttr.needsUpdate = true
        ;(toAttr.array as Float32Array).set(nextArr)
        toAttr.needsUpdate = true
        state.morph = 0
        state.disperse = 0
        currentFormationRef.current = next
        invalidate()
        return
      }

      // Bake current visible interpolated formation into `position` so interrupted morphs stay seamless.
      const t = state.morph
      const eased = t * t * (3 - 2 * t)
      const posArr = posAttr.array as Float32Array
      const toArr = toAttr.array as Float32Array
      for (let i = 0; i < posArr.length; i += 1) {
        const fromV = posArr[i] ?? 0
        const toV = toArr[i] ?? 0
        posArr[i] = fromV + (toV - fromV) * eased
      }
      posAttr.needsUpdate = true

      const targetArr = getFormationArray(attributes, next)
      toArr.set(targetArr)
      toAttr.needsUpdate = true

      state.morph = 0
      currentFormationRef.current = next

      const tl = gsap.timeline({
        onComplete: () => {
          morphTweenRef.current = null
        },
      })

      // Subtle dissolve -> smooth morph -> crisp reassembly
      tl.to(
        state,
        {
          disperse: 0.56,
          duration: 0.5,
          ease: 'power2.out',
        },
        0,
      )
        .to(
          state,
          {
            morph: 1,
            duration: 1.4,
            ease: 'power3.inOut',
          },
          0.12,
        )
        .to(
          state,
          {
            disperse: 0,
            duration: 1.0,
            ease: 'expo.out',
          },
          0.55,
        )

      morphTweenRef.current = tl
    },
    [attributes, invalidate, reducedMotion],
  )

  // Disperse current formation into thousands of swirling particles, then smoothly reform.
  const triggerBurst = useCallback(() => {
    if (reducedMotion) {
      return
    }
    const state = animStateRef.current
    burstTweenRef.current?.kill()

    const tl = gsap.timeline({
      onComplete: () => {
        burstTweenRef.current = null
      },
    })

    tl.to(state, {
      disperse: 1.08,
      duration: 0.46,
      ease: 'power2.out',
    }).to(
      state,
      {
        disperse: 0,
        duration: 1.32,
        ease: 'expo.out',
      },
      '+=0.14',
    )

    burstTweenRef.current = tl
  }, [reducedMotion])

  // Sync formation selection prop (single source of truth)
  useEffect(() => {
    if (formationIndex !== currentFormationRef.current) {
      burstTweenRef.current?.kill()
      const palette = FORMATION_PALETTES[formationIndex] ?? FORMATION_PALETTES[1]!
      targetColorsRef.current.deep.set(palette.deep)
      targetColorsRef.current.accent.set(palette.accent)
      targetColorsRef.current.highlight.set(palette.highlight)
      targetColorsRef.current.rim.set(palette.rim)
      triggerMorph(formationIndex)
      invalidate()
    }
  }, [formationIndex, invalidate, triggerMorph])

  // Trigger disperse-and-reform burst on hero anchor click
  useEffect(() => {
    if (burstNonce !== lastBurstRef.current) {
      lastBurstRef.current = burstNonce
      triggerBurst()
    }
  }, [burstNonce, triggerBurst])

  // Cinematic entrance: particles float dispersed, then swiftly converge into "SHIVA SAI"
  useEffect(() => {
    const state = animStateRef.current
    revealTweenRef.current?.kill()

    if (reducedMotion) {
      state.reveal = 1
      state.disperse = 0
      invalidate()
      return
    }

    if (!ready) {
      state.reveal = 0.42
      state.disperse = 1.18
      return
    }

    const tl = gsap.timeline({
      onComplete: () => {
        revealTweenRef.current = null
      },
    })

    tl.to(
      state,
      {
        reveal: 1,
        duration: 0.72,
        ease: 'power2.out',
      },
      0,
    ).to(
      state,
      {
        disperse: 0,
        duration: 1.55,
        ease: 'expo.out',
      },
      0.04,
    )

    revealTweenRef.current = tl

    return () => {
      tl.kill()
    }
  }, [invalidate, ready, reducedMotion])

  // StrictMode-safe GPU resource cleanup
  useEffect(() => {
    if (disposeTimerRef.current !== null) {
      window.clearTimeout(disposeTimerRef.current)
      disposeTimerRef.current = null
    }

    return () => {
      morphTweenRef.current?.kill()
      burstTweenRef.current?.kill()
      revealTweenRef.current?.kill()
      disposeTimerRef.current = window.setTimeout(() => {
        geometry.dispose()
        disposeTimerRef.current = null
      }, 0)
    }
  }, [geometry])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const sceneState = sceneStateRef.current
    if (!sceneState) {
      return
    }

    if (!reducedMotion) {
      elapsedRef.current += dt
    }

    // Distance-cull Hero chapter cleanly once camera moves deep into later sections
    const camZ = state.camera.position.z
    if (chapterRootRef.current) {
      chapterRootRef.current.visible = camZ > -18
    }

    scrollProgressRef.current = THREE.MathUtils.lerp(
      scrollProgressRef.current,
      reducedMotion ? 0 : sceneState.progress,
      reducedMotion ? 1 : 0.08,
    )

    // Align the Hero chapter root with the measured DOM hero right-column slot
    const fov = isMobile ? 48 : 45
    const baseCamZ = isMobile ? 6.4 : 5.45
    const visibleH = 2 * baseCamZ * Math.tan(THREE.MathUtils.degToRad(fov / 2))
    const visibleW = visibleH * (size.width / Math.max(size.height, 1))

    let anchorX = isMobile ? 0 : visibleW * 0.24
    let anchorY = isMobile ? -0.78 : 0.04
    let anchorScale = isMobile ? 0.72 : 0.74

    const anchor = sceneState.heroAnchor
    if (anchor.measured && size.width > 0 && size.height > 0) {
      const ndcX = (anchor.centerX / size.width) * 2 - 1
      const ndcY = -((anchor.centerY / size.height) * 2 - 1)
      anchorX = ndcX * (visibleW / 2)
      anchorY = ndcY * (visibleH / 2)
      const anchorWorldW = (anchor.width / size.width) * visibleW
      const anchorWorldH = (anchor.height / size.height) * visibleH
      anchorScale = isMobile
        ? THREE.MathUtils.clamp(
            Math.min((visibleW * 0.9) / 3.72, anchorWorldH / 2.15),
            0.52,
            0.96,
          )
        : THREE.MathUtils.clamp(
            Math.min(anchorWorldW / 3.85, anchorWorldH / 2.55),
            0.58,
            1.05,
          )
    }

    if (chapterRootRef.current) {
      chapterRootRef.current.position.set(anchorX, anchorY, 0)
      chapterRootRef.current.scale.setScalar(anchorScale)
    }

    // Map global pointer position into the Hero particle group's local coordinates
    const pointerWorldX = sceneState.pointerX * (visibleW / 2)
    const pointerWorldY = sceneState.pointerY * (visibleH / 2)
    const localPointerX = (pointerWorldX - anchorX) / Math.max(anchorScale, 0.2)
    const localPointerY = (pointerWorldY - anchorY) / Math.max(anchorScale, 0.2)

    const targetActive =
      reducedMotion || sceneState.progress > 0.25 ? 0 : sceneState.pointerActive
    pointerActiveRef.current = THREE.MathUtils.lerp(
      pointerActiveRef.current,
      targetActive,
      0.08,
    )
    pointerLocalRef.current.x = THREE.MathUtils.lerp(
      pointerLocalRef.current.x,
      localPointerX,
      0.12,
    )
    pointerLocalRef.current.y = THREE.MathUtils.lerp(
      pointerLocalRef.current.y,
      localPointerY,
      0.12,
    )

    const t = elapsedRef.current
    const scroll = scrollProgressRef.current
    const anim = animStateRef.current

    const mat = materialRef.current
    if (mat) {
      ;(mat.uniforms.uTime as THREE.IUniform<number>).value = t
      ;(mat.uniforms.uMorph as THREE.IUniform<number>).value = anim.morph
      const scrollDisperse = isMobile
        ? Math.min(Math.max(scroll - 0.06, 0) * 1.4, 0.45)
        : Math.min(scroll * 1.4, 0.45)
      ;(mat.uniforms.uDisperse as THREE.IUniform<number>).value =
        anim.disperse + scrollDisperse
      ;(mat.uniforms.uReveal as THREE.IUniform<number>).value = anim.reveal
      ;(mat.uniforms.uPixelRatio as THREE.IUniform<number>).value = Math.min(
        gl.getPixelRatio(),
        2,
      )
      ;(mat.uniforms.uMobileBoost as THREE.IUniform<number>).value = isMobile ? 1.32 : 1.0
      ;(mat.uniforms.uPointer as THREE.IUniform<THREE.Vector2>).value.copy(
        pointerLocalRef.current,
      )
      ;(mat.uniforms.uPointerActive as THREE.IUniform<number>).value =
        pointerActiveRef.current

      const lerpFactor = reducedMotion ? 1 : 0.05
      ;(mat.uniforms.uColorDeep as THREE.IUniform<THREE.Color>).value.lerp(
        targetColorsRef.current.deep,
        lerpFactor,
      )
      ;(mat.uniforms.uColorAccent as THREE.IUniform<THREE.Color>).value.lerp(
        targetColorsRef.current.accent,
        lerpFactor,
      )
      ;(mat.uniforms.uColorHighlight as THREE.IUniform<THREE.Color>).value.lerp(
        targetColorsRef.current.highlight,
        lerpFactor,
      )
      ;(mat.uniforms.uColorRim as THREE.IUniform<THREE.Color>).value.lerp(
        targetColorsRef.current.rim,
        lerpFactor,
      )
    }

    if (groupRef.current) {
      const isText = currentFormationRef.current === 1
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.72) * 0.08
      const idleRotY = reducedMotion
        ? 0
        : isText
          ? Math.sin(t * 0.42) * 0.13
          : Math.sin(t * 0.28) * 0.42 + t * 0.09
      const idleRotX = reducedMotion
        ? 0
        : isText
          ? Math.cos(t * 0.36) * 0.05
          : Math.cos(t * 0.3) * 0.12
      const pointerTiltY = reducedMotion ? 0 : sceneState.pointerX * 0.15 * pointerActiveRef.current
      const pointerTiltX = reducedMotion ? 0 : -sceneState.pointerY * 0.12 * pointerActiveRef.current

      groupRef.current.position.y = floatY
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        idleRotY + pointerTiltY,
        0.05,
      )
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        idleRotX + pointerTiltX,
        0.05,
      )
    }
  })

  return (
    <group ref={chapterRootRef}>
      <TechUniverseScene
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        scrollProgressRef={scrollProgressRef}
      />

      <group ref={groupRef}>
        <points ref={pointsRef} geometry={geometry}>
          <shaderMaterial
            ref={materialRef}
            vertexShader={PARTICLE_VERTEX_SHADER}
            fragmentShader={PARTICLE_FRAGMENT_SHADER}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </group>
  )
}

export default HeroParticleField
