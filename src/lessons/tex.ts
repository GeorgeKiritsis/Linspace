import type { Vec3 } from '../math/linalg'

const VARS = ['u', 'v', 'w']

export const fmt = (n: number) => {
  const r = Math.round(n * 100) / 100
  return Object.is(r, -0) ? '0' : String(r)
}

export const vecTex = (v: Vec3) => `\\begin{bmatrix}${v.map(fmt).join('\\\\')}\\end{bmatrix}`

export const tupleTex = (v: Vec3) => `(${v.map(fmt).join(',\\,')})`

/** Row (2, 1, 1) with rhs 5 → "2u + v + w = 5" */
export function eqTex(row: Vec3, rhs: number): string {
  let s = ''
  row.forEach((a, i) => {
    if (Math.abs(a) < 1e-12) return
    const mag = Math.abs(a) === 1 ? '' : fmt(Math.abs(a))
    s += s ? (a < 0 ? ' - ' : ' + ') : a < 0 ? '-' : ''
    s += mag + VARS[i]
  })
  return `${s || '0'} = ${fmt(rhs)}`
}
