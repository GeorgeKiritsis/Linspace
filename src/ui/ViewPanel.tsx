import { useMemo } from 'react'
import { scale } from '../math/linalg'
import { analyze } from '../lessons/analysis'
import { colSteps, rowSteps } from '../lessons/section1_2'
import { ColumnScene, columnExtent } from '../scene/ColumnScene'
import { RowScene } from '../scene/RowScene'
import { Viewport } from '../scene/Viewport'
import { useStore } from '../store'
import { StepControls } from './StepControls'
import { RichText } from './Tex'

const META = {
  rows: { fig: 'Σχ. 1.2', name: 'Εικόνα των γραμμών', hint: 'κάθε εξίσωση είναι ένα επίπεδο' },
  cols: { fig: 'Σχ. 1.3', name: 'Εικόνα των στηλών', hint: 'συνδυασμός των στηλών = b' },
}

export function ViewPanel({ kind }: { kind: 'rows' | 'cols' }) {
  const A = useStore((s) => s.A)
  const b = useStore((s) => s.b)
  const x = useStore((s) => s.x)
  const cameraKey = useStore((s) => s.cameraKey)
  const stepIndex = useStore((s) => (kind === 'rows' ? s.rowStep : s.colStep))
  const setStep = useStore((s) => (kind === 'rows' ? s.setRowStep : s.setColStep))

  const an = useMemo(() => analyze(A, b), [A, b])
  const steps = kind === 'rows' ? rowSteps(an, A, b) : colSteps(an, A, b, x)
  const step = steps[Math.min(stepIndex, steps.length - 1)]

  // Camera framing is decided once per reset / preset, so editing numbers doesn't yank the view.
  const camera = useMemo(
    () =>
      kind === 'rows'
        ? { target: an.solution ?? ([0, 0, 0] as const), distance: an.rowR * 6 }
        : { target: scale(b, 0.35), distance: columnExtent(an, b) * 3.4 },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cameraKey, kind],
  )
  const meta = META[kind]

  return (
    <section className="relative flex min-h-[70vh] flex-col overflow-hidden rounded-xl border border-white/[0.06] bg-[#0f1218] lg:min-h-0">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-baseline gap-2 p-4">
        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">{meta.fig}</span>
        <h2 className="text-sm font-semibold text-white">{meta.name}</h2>
        <span className="hidden text-xs text-slate-500 sm:inline">— {meta.hint}</span>
      </div>

      <div className="min-h-0 flex-1">
        <Viewport key={cameraKey} target={[...camera.target]} distance={camera.distance}>
          {kind === 'rows' ? <RowScene an={an} step={step} /> : <ColumnScene an={an} step={step} />}
        </Viewport>
      </div>

      <div className="z-20 border-t border-white/[0.06] bg-[#12161e] px-4 py-3">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-medium tracking-wide text-slate-400">
            {stepIndex + 1}/{steps.length} · {step.title}
          </div>
          <StepControls count={steps.length} step={stepIndex} setStep={setStep} titles={steps.map((s) => s.title)} />
        </div>
        <p className="min-h-[3.2em] text-[15px] leading-relaxed text-slate-300">
          <RichText text={step.caption} />
        </p>
      </div>
    </section>
  )
}
