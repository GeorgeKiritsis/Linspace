import { useMemo } from 'react'
import { add, lerp, norm, planeBoxPolygon, scale, sub, type Vec3 } from '../math/linalg'
import { chainTips, type Analysis } from '../lessons/analysis'
import type { Step } from '../lessons/section1_2'
import { fmt, tupleTex, vecTex } from '../lessons/tex'
import { useStore } from '../store'
import { C } from '../theme'
import { Arrow, Axes, Label, PlaneShape, Point, Segment, useChannels } from './primitives'

const ORIGIN: Vec3 = [0, 0, 0]

/** The 12 edges of the box spanned by b's components (Σχ. 1.3α). */
function boxEdges(b: Vec3): [Vec3, Vec3][] {
  const corner = (i: number): Vec3 => [i & 1 ? b[0] : 0, i & 2 ? b[1] : 0, i & 4 ? b[2] : 0]
  const edges: [Vec3, Vec3][] = []
  for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) if (!(i & bit)) edges.push([corner(i), corner(i | bit)])
  return edges
}

export function columnExtent(an: Analysis, b: Vec3) {
  const tips = chainTips(an.columns, an.solution ?? [1, 1, 1])
  return Math.max(4, ...[b, ...an.columns, ...tips].flat().map(Math.abs)) + 1
}

/** Σχ. 1.3 — the column picture: a combination of the columns equals b. */
export function ColumnScene({ an, step }: { an: Analysis; step: Step }) {
  const b = useStore((s) => s.b)
  const x = useStore((s) => s.x)
  const ch = useChannels(step.targets)
  const L = useMemo(() => columnExtent(an, b), [an, b])

  const tips = chainTips(an.columns, x)
  const [pAxes, pB, pCols, pScale, pChain, pResult] = ['axes', 'b', 'cols', 'scale', 'chain', 'result'].map(ch)
  const reachesB = norm(sub(tips[3], b)) < 0.03
  const span = useMemo(() => (an.spanNormal ? planeBoxPolygon({ n: an.spanNormal, d: 0 }, ORIGIN, L) : []), [an, L])
  const components: Vec3[] = [
    [b[0], 0, 0],
    [0, b[1], 0],
    [0, 0, b[2]],
  ]

  return (
    <group>
      <Axes L={L} />

      <PlaneShape polygon={span} color={C.span} p={ch('span')} fill={0.1} />

      {/* Σχ. 1.3α: b broken into its components along the axes */}
      {boxEdges(b).map(([p, q], i) => (
        <Segment key={i} a={p} b={q} color={C.b} dashed width={1} p={pAxes} opacity={0.45 * pAxes} />
      ))}
      {components.map((c, i) => (
        <group key={i}>
          <Point at={c} color={C.b} p={pAxes} size={0.08} />
          <Label at={c} tex={vecTex(c)} color={C.b} p={pAxes} size={0.65} offset={[0.5, 0.5, 0.3]} />
        </group>
      ))}

      {/* b itself */}
      <Arrow to={b} color={C.b} p={pB} radius={0.06} />
      <Label at={b} tex={`b = ${vecTex(b)}`} color={C.b} p={pB} offset={[0, 0, 0.9]} size={0.8} />

      {/* columns: scaled by u, v, w, then placed tip-to-tail */}
      {an.columns.map((a, i) => {
        const vec = lerp(a, scale(a, x[i]), pScale)
        const start = lerp(ORIGIN, tips[i], pChain)
        const end = add(start, vec)
        const name = `a_${i + 1}`
        const tex = pScale < 0.5 ? `${name} = ${tupleTex(a)}` : `${fmt(x[i])}\\,${name}`
        return (
          <group key={i}>
            <Arrow to={a} color={C.col[i]} opacity={0.22 * pScale * Math.min(1, pCols)} radius={0.035} />
            <Arrow from={start} to={end} color={C.col[i]} p={pCols} radius={0.055} />
            <Label at={lerp(start, end, 0.55)} tex={tex} color={C.col[i]} p={pCols} offset={[0, 0, 0.35]} size={0.75} />
          </group>
        )
      })}

      {/* running sums along the chain, like (3, −2, 5) in Σχ. 1.3β */}
      {[1, 2].map((k) => (
        <group key={k}>
          <Point at={tips[k]} color="#ffffff" p={pChain * pCols} size={0.07} />
          <Label at={tips[k]} tex={tupleTex(tips[k])} color="#cfd5df" p={pChain * pCols} offset={[0.4, 0.4, -0.4]} size={0.65} />
        </group>
      ))}

      {/* the combination itself */}
      <Arrow to={tips[3]} color={C.result} p={pResult} radius={0.045} />
      <Label
          at={tips[3]}
          tex={reachesB ? 'u\\,a_1 + v\\,a_2 + w\\,a_3 = b \\;\\checkmark' : `u\\,a_1 + v\\,a_2 + w\\,a_3 = ${tupleTex(tips[3])}`}
          color={reachesB ? C.b : C.result}
          offset={[0, 0, -1.1]}
          p={pResult > 0.5 ? pResult : 0}
          size={0.8}
        />
    </group>
  )
}
