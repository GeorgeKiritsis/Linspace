import { describe, expect, it } from 'vitest'
import {
  classify,
  clipLineToBox,
  col,
  det,
  dot,
  intersectLinePlane,
  intersectPlanes,
  mul,
  planeBoxPolygon,
  rank,
  solve,
  type Mat3,
  type Vec3,
} from './linalg'

// Strang §1.2
const A: Mat3 = [
  [2, 1, 1],
  [4, -6, 0],
  [-2, 7, 2],
]
const b: Vec3 = [5, -2, 9]

const close = (a: Vec3, e: Vec3) => a.forEach((x, i) => expect(x).toBeCloseTo(e[i], 9))

describe('Strang §1.2 system', () => {
  it('has the unique solution (1, 1, 2)', () => {
    close(solve(A, b)!, [1, 1, 2])
    expect(classify(A, b)).toBe('unique')
  })

  it('column picture: 1·a1 + 1·a2 + 2·a3 = b', () => {
    close(mul(A, [1, 1, 2]), b)
    expect(col(A, 2)).toEqual([1, 0, 2])
  })

  it('planes 1 and 2 meet in a line that pierces plane 3 at the solution', () => {
    const line = intersectPlanes({ n: A[0], d: b[0] }, { n: A[1], d: b[1] })!
    expect(dot(A[0], line.point)).toBeCloseTo(5)
    expect(dot(A[1], line.point)).toBeCloseTo(-2)
    const hit = intersectLinePlane(line, { n: A[2], d: b[2] })
    expect(hit.kind).toBe('point')
    if (hit.kind === 'point') close(hit.point, [1, 1, 2])
  })
})

describe('singular systems', () => {
  const S: Mat3 = [
    [1, 1, 1],
    [2, 0, 3],
    [3, 1, 4],
  ]
  it('row 3 = row 1 + row 2 gives rank 2', () => {
    expect(det(S)).toBeCloseTo(0)
    expect(rank(S)).toBe(2)
  })
  it('no solution when b3 ≠ b1 + b2', () => {
    expect(classify(S, [2, 5, 6])).toBe('none')
    expect(solve(S, [2, 5, 6])).toBeNull()
    const line = intersectPlanes({ n: S[0], d: 2 }, { n: S[1], d: 5 })!
    expect(intersectLinePlane(line, { n: S[2], d: 6 }).kind).toBe('parallel')
  })
  it('infinitely many when b3 = b1 + b2', () => {
    expect(classify(S, [2, 5, 7])).toBe('infinite')
    const line = intersectPlanes({ n: S[0], d: 2 }, { n: S[1], d: 5 })!
    expect(intersectLinePlane(line, { n: S[2], d: 7 }).kind).toBe('contained')
  })
  it('parallel planes do not meet', () => {
    expect(intersectPlanes({ n: [1, 1, 1], d: 1 }, { n: [2, 2, 2], d: 5 })).toBeNull()
  })
})

describe('clipping to the view box', () => {
  it('plane polygon lies on the plane and inside the box', () => {
    const poly = planeBoxPolygon({ n: A[0], d: b[0] }, [0, 0, 0], 4)
    expect(poly.length).toBeGreaterThanOrEqual(3)
    for (const p of poly) {
      expect(dot(A[0], p)).toBeCloseTo(5)
      p.forEach((x) => expect(Math.abs(x)).toBeLessThanOrEqual(4 + 1e-9))
    }
  })
  it('axis plane w = 0 gives a square', () => {
    expect(planeBoxPolygon({ n: [0, 0, 1], d: 0 }, [0, 0, 0], 2)).toHaveLength(4)
  })
  it('plane outside the box gives nothing', () => {
    expect(planeBoxPolygon({ n: [0, 0, 1], d: 10 }, [0, 0, 0], 2)).toHaveLength(0)
  })
  it('line is clipped to the box faces', () => {
    const seg = clipLineToBox({ point: [0, 0, 0], dir: [1, 0, 0] }, [0, 0, 0], 3)!
    close(seg[0], [-3, 0, 0])
    close(seg[1], [3, 0, 0])
    expect(clipLineToBox({ point: [0, 9, 0], dir: [1, 0, 0] }, [0, 0, 0], 3)).toBeNull()
  })
})
