import { Grid, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { ReactNode } from 'react'
import { normalize, scale, type Vec3 } from '../math/linalg'
import { C } from '../theme'
import { T } from './primitives'

// Roughly the book's viewpoint: u toward the reader, v to the right, w up.
const VIEW_DIR = normalize([1, 0.42, 0.5])

export function Viewport({ children, distance, target }: { children: ReactNode; distance: number; target: Vec3 }) {
  const eye = scale(VIEW_DIR, distance).map((x, i) => x + target[i]) as Vec3
  return (
    <Canvas camera={{ position: T(eye), fov: 38, near: 0.1, far: 500 }} dpr={[1, 2]}>
      <color attach="background" args={[C.bg]} />
      <Grid
        renderOrder={-1}
        infiniteGrid
        cellSize={1}
        sectionSize={5}
        cellColor={C.grid}
        sectionColor={C.gridSection}
        cellThickness={0.7}
        sectionThickness={1}
        fadeDistance={distance * 2.2}
        fadeStrength={2}
      />
      <OrbitControls makeDefault enableDamping dampingFactor={0.12} target={T(target)} />
      {children}
    </Canvas>
  )
}
