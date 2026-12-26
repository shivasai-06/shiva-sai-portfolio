import { createContext, useContext } from 'react'
import type * as THREE from 'three'

export const StudioEnvContext = createContext<THREE.Texture | null>(null)

export function useStudioEnv(): THREE.Texture | null {
  return useContext(StudioEnvContext)
}
