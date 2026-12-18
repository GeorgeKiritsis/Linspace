import { useMemo } from 'react'
import { add, clipLineToBox, lerp, planeBoxPolygon, planeDistance, type Vec3 } from '../math/linalg'
import type { Analysis } from '../lessons/analysis'
import type { Step } from '../lessons/section1_2'
import { eqTex, tupleTex } from '../lessons/tex'
import { useStore } from '../store'
import { C } from '../theme'
import { Axes, Label, PlaneShape, Point, Segment, useChannels } from './primitives'

const ORIGIN: Vec3 = [0, 0, 0]

/** Σχ. 1.2 — the row picture: each equation is a plane. */
export function RowScene({ an, step }: { an: Analysis; step: Step }) {
  const A = useStore((s) => s.A)
  const b = useStore((s) => s.b)
  const x = useStore((s) => s.x)
  const ch = useChannels(step.targets)
  const R = an.rowR

  const polygons = useMemo(() => an.planes.map((p) => planeBoxPolygon(p, ORIGIN, R)), [an, R])
  const segment = useMemo(() => an.line12 && clipLineToBox(an.line12, ORIGIN, R), [an, R])
  const onPlane = an.planes.map((p) => planeDistance(p, x) < 0.03)
  const probe = ch('probe')

  return (
    <group>
      <Axes L={R} />

      {polygons.map((poly, i) => {
        if (poly.length < 3) return null
        // Label near the plane's top edge.
        const top = poly.reduce((best, q) => (q[2] > best[2] ? q : best), poly[0])
        const centroid = poly.reduce(add, ORIGIN).map((c) => c / poly.length) as Vec3
        const p = ch(`plane${i}`)
        return (
          <group key={i}>
            <PlaneShape polygon={poly} color={C.row[i]} p={p} highlight={probe > 0.5 && onPlane[i]} />
            <Label at={lerp(centroid, top, 0.92)} tex={eqTex(A[i], b[i])} color={C.row[i]} p={Math.min(1, p)} size={0.8} />
          </group>
        )
      })}

      {segment && <Segment a={segment[0]} b={segment[1]} color="#ffffff" width={3} p={ch('line')} opacity={Math.min(1, ch('line'))} />}

      {an.hit3?.kind === 'point' && (
        <>
          <Point at={an.hit3.point} color={C.solution} p={ch('solution')} size={0.13} />
          <Label at={an.hit3.point} tex={tupleTex(an.hit3.point)} offset={[0, 0.6, 0.45]} p={ch('solution') * (1 - probe)} />
        </>
      )}

      <Point at={x} color={C.b} p={probe} size={0.12} />
      <Segment a={x} b={[x[0], x[1], 0]} color={C.b} dashed width={1.2} p={probe} opacity={0.6} />
      <Label at={x} tex={`(u,v,w) = ${tupleTex(x)}`} color={C.b} offset={[0, -0.6, -0.4]} p={probe} size={0.8} />
    </group>
  )
}
