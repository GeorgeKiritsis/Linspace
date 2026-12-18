import {
  add,
  classify,
  col,
  cross,
  intersectLinePlane,
  intersectPlanes,
  norm,
  rank,
  scale,
  solve,
  type Line,
  type LinePlaneHit,
  type Mat3,
  type Plane,
  type SolutionKind,
  type Vec3,
} from '../math/linalg'

export interface Analysis {
  kind: SolutionKind
  solution: Vec3 | null
  planes: Plane[]
  line12: Line | null
  hit3: LinePlaneHit | null
  columns: Vec3[]
  columnRank: number
  /** Normal of the plane spanned by the columns, when they span exactly a plane. */
  spanNormal: Vec3 | null
  /** Half-size of the row-picture view box. */
  rowR: number
}

export function analyze(A: Mat3, b: Vec3): Analysis {
  const planes = A.map((n, i) => ({ n, d: b[i] }))
  const line12 = intersectPlanes(planes[0], planes[1])
  const columns = [0, 1, 2].map((j) => col(A, j))
  const columnRank = rank(A)
  let spanNormal: Vec3 | null = null
  if (columnRank === 2) {
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
      const n = cross(columns[i], columns[j])
      if (norm(n) > 1e-7) {
        spanNormal = n
        break
      }
    }
  }
  const solution = solve(A, b)
  const focus = solution ?? (line12 ? line12.point : ([0, 0, 0] as Vec3))
  return {
    kind: classify(A, b),
    solution,
    planes,
    line12,
    hit3: line12 && intersectLinePlane(line12, planes[2]),
    columns,
    columnRank,
    spanNormal,
    rowR: Math.min(12, Math.max(4, Math.ceil(Math.max(...focus.map(Math.abs))) + 2)),
  }
}

/** Running sums 0, u·a1, u·a1 + v·a2, u·a1 + v·a2 + w·a3. */
export function chainTips(columns: Vec3[], x: Vec3): Vec3[] {
  const tips: Vec3[] = [[0, 0, 0]]
  columns.forEach((c, i) => tips.push(add(tips[i], scale(c, x[i]))))
  return tips
}
