import { Html, Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { lerp, norm, sub, type Vec3 } from '../math/linalg'
import { C } from '../theme'
import { Tex } from '../ui/Tex'

/** Book coordinates (u, v, w) with w up → three.js (x, y, z) with y up. Keeps right-handedness. */
export const T = (p: Vec3): [number, number, number] => [p[1], p[2], p[0]]

/** Smoothly chases a set of named targets; re-renders only while something is moving. */
export function useChannels(targets: Record<string, number>, smoothTime = 0.45) {
  const values = useRef<Record<string, number>>({})
  const [, setTick] = useState(0)
  useFrame((_, dt) => {
    let moving = false
    for (const k in targets) {
      values.current[k] ??= 0
      if (easing.damp(values.current, k, targets[k], smoothTime, Math.min(dt, 0.05), undefined, undefined, 0.002))
        moving = true
    }
    if (moving) setTick((t) => t + 1)
  })
  return (k: string) => values.current[k] ?? 0
}

const UP = new THREE.Vector3(0, 1, 0)

interface ArrowProps {
  from?: Vec3
  to: Vec3
  color: string
  /** Draw progress 0..1 (grows from the tail). */
  p?: number
  opacity?: number
  radius?: number
}

export function Arrow({ from = [0, 0, 0], to, color, p = 1, opacity = 1, radius = 0.05 }: ArrowProps) {
  const end = lerp(from, to, p)
  const s = T(from)
  const e = T(end)
  const dir = new THREE.Vector3(e[0] - s[0], e[1] - s[1], e[2] - s[2])
  const len = dir.length()
  if (len < 1e-3 || p < 0.01 || opacity < 0.01) return null
  const head = Math.min(0.42, len * 0.4)
  const shaft = len - head
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize())
  const mat = <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={opacity > 0.99} />
  return (
    <group position={s} quaternion={q}>
      <mesh position={[0, shaft / 2, 0]}>
        <cylinderGeometry args={[radius, radius, shaft, 12]} />
        {mat}
      </mesh>
      <mesh position={[0, shaft + head / 2, 0]}>
        <coneGeometry args={[radius * 2.8, head, 24]} />
        {mat}
      </mesh>
    </group>
  )
}

export function Point({ at, color, p = 1, size = 0.11 }: { at: Vec3; color: string; p?: number; size?: number }) {
  if (p < 0.01) return null
  return (
    <mesh position={T(at)} scale={p}>
      <sphereGeometry args={[size, 24, 24]} />
      <meshBasicMaterial color={color} transparent opacity={Math.min(1, p)} />
    </mesh>
  )
}

export function Label({
  at,
  tex,
  color = '#e6e9ef',
  p = 1,
  offset = [0, 0, 0],
  size = 0.9,
}: {
  at: Vec3
  tex: string
  color?: string
  p?: number
  offset?: Vec3
  size?: number
}) {
  // Stay mounted while hidden: unmounting Html mid-render makes React warn.
  const pos = T([at[0] + offset[0], at[1] + offset[1], at[2] + offset[2]])
  return (
    <Html position={pos} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      <div
        style={{ color, opacity: p, visibility: p < 0.02 ? 'hidden' : 'visible', fontSize: `${size}rem`, whiteSpace: 'nowrap', textShadow: `0 0 6px ${C.bg}, 0 0 3px ${C.bg}` }}
      >
        <Tex tex={tex} />
      </div>
    </Html>
  )
}

export function Segment({
  a,
  b,
  color,
  p = 1,
  width = 2,
  dashed = false,
  opacity = 1,
}: {
  a: Vec3
  b: Vec3
  color: string
  p?: number
  width?: number
  dashed?: boolean
  opacity?: number
}) {
  if (p < 0.01 || norm(sub(b, a)) < 1e-4) return null
  return (
    <Line
      points={[T(a), T(lerp(a, b, p))]}
      color={color}
      lineWidth={width}
      dashed={dashed}
      dashSize={0.18}
      gapSize={0.12}
      transparent
      opacity={opacity}
    />
  )
}

/** A filled convex polygon (in book coordinates) with an outline. */
export function PlaneShape({
  polygon,
  color,
  p = 1,
  fill = 0.28,
  highlight = false,
}: {
  polygon: Vec3[]
  color: string
  p?: number
  fill?: number
  highlight?: boolean
}) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    if (polygon.length < 3) return g
    const pts = polygon.map(T)
    const verts: number[] = []
    for (let i = 1; i < pts.length - 1; i++) verts.push(...pts[0], ...pts[i], ...pts[i + 1])
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    return g
  }, [polygon])

  if (p < 0.01 || polygon.length < 3) return null
  // Grow from the centroid as it fades in.
  const centroid = T(polygon.reduce((s, q) => [s[0] + q[0], s[1] + q[1], s[2] + q[2]], [0, 0, 0]).map((x) => x / polygon.length) as Vec3)
  const k = 0.6 + 0.4 * Math.min(1, p)
  return (
    <group position={centroid} scale={k}>
      <group position={centroid.map((x) => -x) as [number, number, number]}>
        <mesh geometry={geometry}>
          <meshBasicMaterial
            color={color}
            transparent
            opacity={(highlight ? fill * 1.8 : fill) * p}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <Line
          points={[...polygon.map(T), T(polygon[0])]}
          color={color}
          lineWidth={highlight ? 3 : 1.5}
          transparent
          opacity={Math.min(1, p)}
        />
      </group>
    </group>
  )
}

export function Axes({ L, p = 1 }: { L: number; p?: number }) {
  const axes: { dir: Vec3; name: string }[] = [
    { dir: [1, 0, 0], name: 'u' },
    { dir: [0, 1, 0], name: 'v' },
    { dir: [0, 0, 1], name: 'w' },
  ]
  return (
    <group>
      {axes.map(({ dir, name }) => {
        const tip: Vec3 = [dir[0] * L, dir[1] * L, dir[2] * L]
        const tail: Vec3 = [-tip[0] * 0.4, -tip[1] * 0.4, -tip[2] * 0.4]
        return (
          <group key={name}>
            <Arrow from={tail} to={tip} color={C.axis} radius={0.015} opacity={0.8 * p} />
            <Label at={tip} tex={name} color={C.axis} offset={[dir[0] * 0.5, dir[1] * 0.5, dir[2] * 0.5]} p={p} />
          </group>
        )
      })}
    </group>
  )
}
