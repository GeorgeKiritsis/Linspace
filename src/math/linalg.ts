// Small, dependency-free linear algebra for 3×3 systems.
// Coordinates are in "book" order: (u, v, w).

export type Vec3 = [number, number, number]
export type Mat3 = [Vec3, Vec3, Vec3] // rows

export const EPS = 1e-9

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s]
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const norm = (a: Vec3) => Math.hypot(a[0], a[1], a[2])
export const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => add(a, scale(sub(b, a), t))
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const normalize = (a: Vec3): Vec3 => {
  const n = norm(a)
  return n < EPS ? [0, 0, 0] : scale(a, 1 / n)
}

export const col = (A: Mat3, j: number): Vec3 => [A[0][j], A[1][j], A[2][j]]
export const mul = (A: Mat3, x: Vec3): Vec3 => [dot(A[0], x), dot(A[1], x), dot(A[2], x)]
export const det = (A: Mat3) => dot(A[0], cross(A[1], A[2]))

/** Rank of any m×n matrix via Gaussian elimination with partial pivoting. */
export function rank(M: number[][], eps = 1e-9): number {
  const R = M.map((r) => [...r])
  const m = R.length
  const n = m ? R[0].length : 0
  let r = 0
  for (let c = 0; c < n && r < m; c++) {
    let p = r
    for (let i = r + 1; i < m; i++) if (Math.abs(R[i][c]) > Math.abs(R[p][c])) p = i
    if (Math.abs(R[p][c]) < eps) continue
    ;[R[r], R[p]] = [R[p], R[r]]
    for (let i = r + 1; i < m; i++) {
      const f = R[i][c] / R[r][c]
      for (let k = c; k < n; k++) R[i][k] -= f * R[r][k]
    }
    r++
  }
  return r
}

/** Unique solution of Ax = b (Cramer's rule), or null when A is singular. */
export function solve(A: Mat3, b: Vec3): Vec3 | null {
  const D = det(A)
  if (Math.abs(D) < EPS) return null
  const replace = (j: number): Mat3 =>
    A.map((row, i) => row.map((a, k) => (k === j ? b[i] : a))) as Mat3
  return [det(replace(0)) / D, det(replace(1)) / D, det(replace(2)) / D]
}

export type SolutionKind = 'unique' | 'infinite' | 'none'

export function classify(A: Mat3, b: Vec3): SolutionKind {
  const rA = rank(A)
  const rAb = rank(A.map((row, i) => [...row, b[i]]))
  if (rA < rAb) return 'none'
  return rA === 3 ? 'unique' : 'infinite'
}

/** A plane n · x = d */
export interface Plane {
  n: Vec3
  d: number
}

export interface Line {
  point: Vec3
  dir: Vec3
}

/** Line where two planes meet, or null when they are parallel. */
export function intersectPlanes(p: Plane, q: Plane): Line | null {
  const dir = cross(p.n, q.n)
  if (norm(dir) < 1e-7) return null
  // Third equation pins the point closest to the origin.
  const point = solve([p.n, q.n, dir], [p.d, q.d, 0])
  return point && { point, dir: normalize(dir) }
}

export type LinePlaneHit =
  | { kind: 'point'; point: Vec3 }
  | { kind: 'parallel' }
  | { kind: 'contained' }

export function intersectLinePlane(l: Line, p: Plane): LinePlaneHit {
  const denom = dot(p.n, l.dir)
  const gap = p.d - dot(p.n, l.point)
  if (Math.abs(denom) < 1e-7) {
    return Math.abs(gap) / Math.max(norm(p.n), EPS) < 1e-6 ? { kind: 'contained' } : { kind: 'parallel' }
  }
  return { kind: 'point', point: add(l.point, scale(l.dir, gap / denom)) }
}

const CUBE_EDGES: [number, number][] = [
  [0, 1], [2, 3], [4, 5], [6, 7], // along u
  [0, 2], [1, 3], [4, 6], [5, 7], // along v
  [0, 4], [1, 5], [2, 6], [3, 7], // along w
]

const cubeCorners = (c: Vec3, R: number): Vec3[] =>
  Array.from({ length: 8 }, (_, i) => [
    c[0] + (i & 4 ? R : -R),
    c[1] + (i & 2 ? R : -R),
    c[2] + (i & 1 ? R : -R),
  ])

/**
 * Polygon where a plane cuts the cube [c - R, c + R]³, ordered around its centroid.
 * Empty when the plane misses the cube.
 */
export function planeBoxPolygon(p: Plane, c: Vec3, R: number): Vec3[] {
  if (norm(p.n) < EPS) return []
  const corners = cubeCorners(c, R)
  const f = corners.map((x) => dot(p.n, x) - p.d)
  const pts: Vec3[] = []
  for (const [i, j] of CUBE_EDGES) {
    if (f[i] === 0) pts.push(corners[i])
    if (f[j] === 0) pts.push(corners[j])
    if (f[i] * f[j] < 0) pts.push(lerp(corners[i], corners[j], f[i] / (f[i] - f[j])))
  }
  const unique = pts.filter((q, k) => pts.findIndex((r) => norm(sub(q, r)) < 1e-9) === k)
  if (unique.length < 3) return []
  const centroid = scale(unique.reduce(add, [0, 0, 0] as Vec3), 1 / unique.length)
  const n = normalize(p.n)
  const e1 = normalize(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]))
  const e2 = cross(n, e1)
  const angle = (q: Vec3) => {
    const r = sub(q, centroid)
    return Math.atan2(dot(r, e2), dot(r, e1))
  }
  return unique.sort((a, b) => angle(a) - angle(b))
}

/** Segment of a line inside the cube [c - R, c + R]³ (slab method), or null. */
export function clipLineToBox(l: Line, c: Vec3, R: number): [Vec3, Vec3] | null {
  let t0 = -Infinity
  let t1 = Infinity
  for (let k = 0; k < 3; k++) {
    const lo = c[k] - R - l.point[k]
    const hi = c[k] + R - l.point[k]
    if (Math.abs(l.dir[k]) < EPS) {
      if (lo > 0 || hi < 0) return null
      continue
    }
    const a = lo / l.dir[k]
    const b = hi / l.dir[k]
    t0 = Math.max(t0, Math.min(a, b))
    t1 = Math.min(t1, Math.max(a, b))
  }
  if (t0 > t1) return null
  return [add(l.point, scale(l.dir, t0)), add(l.point, scale(l.dir, t1))]
}

/** Distance from x to the plane n · x = d. */
export const planeDistance = (p: Plane, x: Vec3) => Math.abs(dot(p.n, x) - p.d) / Math.max(norm(p.n), EPS)
