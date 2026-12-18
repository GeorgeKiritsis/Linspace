import { useEffect, useMemo, useState } from 'react'
import { det, mul, norm, sub } from '../math/linalg'
import { analyze } from '../lessons/analysis'
import { PRESETS } from '../lessons/presets'
import { eqTex, fmt, tupleTex, vecTex } from '../lessons/tex'
import { useStore } from '../store'
import { C } from '../theme'
import { Tex } from './Tex'

function NumberCell({ value, onChange, color, label }: { value: number; onChange: (v: number) => void; color?: string; label: string }) {
  const [text, setText] = useState(fmt(value))
  useEffect(() => {
    if (parseFloat(text) !== value) setText(fmt(value))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return (
    <input
      aria-label={label}
      inputMode="decimal"
      value={text}
      onChange={(e) => {
        setText(e.target.value)
        const v = parseFloat(e.target.value)
        if (Number.isFinite(v)) onChange(v)
      }}
      onBlur={() => setText(fmt(value))}
      className="h-9 w-full min-w-0 rounded-md border border-white/[0.08] bg-white/[0.04] text-center font-mono text-sm text-white outline-none transition focus:border-white/40 focus:bg-white/[0.08]"
      style={color ? { boxShadow: `inset 0 -2px 0 ${color}` } : undefined}
    />
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-white/[0.06] px-5 py-4">
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{title}</h3>
      {children}
    </section>
  )
}

export function Sidebar() {
  const { A, b, x, presetId, setEntry, setB, setX, animateXTo, loadPreset } = useStore()
  const an = useMemo(() => analyze(A, b), [A, b])
  const Ax = mul(A, x)
  const hit = norm(sub(Ax, b)) < 0.03

  return (
    <aside className="flex flex-col overflow-y-auto border-white/[0.06] bg-[#12161e] lg:w-[340px] lg:shrink-0 lg:border-r">
      <Section title="Παράδειγμα">
        <select
          value={presetId}
          onChange={(e) => loadPreset(e.target.value)}
          className="h-9 w-full rounded-md border border-white/[0.08] bg-white/[0.04] px-2 text-sm text-white outline-none focus:border-white/40"
        >
          {presetId === 'custom' && <option value="custom">Δικό μου σύστημα</option>}
          {PRESETS.map((p) => (
            <option key={p.id} value={p.id} className="bg-[#12161e]">
              {p.label}
            </option>
          ))}
        </select>
      </Section>

      <Section title="Σύστημα">
        <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_12px_minmax(0,1fr)] items-center gap-1.5">
          {[0, 1, 2].map((j) => (
            <div key={j} className="text-center text-xs" style={{ color: C.col[j] }}>
              <Tex tex={`a_${j + 1}`} />
            </div>
          ))}
          <div />
          <div className="text-center text-xs" style={{ color: C.b }}>
            <Tex tex="b" />
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="contents">
              {[0, 1, 2].map((j) => (
                <NumberCell key={j} value={A[i][j]} onChange={(v) => setEntry(i, j, v)} color={C.col[j]} label={`A ${i + 1},${j + 1}`} />
              ))}
              <div className="text-center text-slate-500">=</div>
              <NumberCell value={b[i]} onChange={(v) => setB(i, v)} color={C.b} label={`b ${i + 1}`} />
            </div>
          ))}
        </div>
        <ul className="mt-4 space-y-1 text-[15px]">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: C.row[i] }} />
              <Tex tex={eqTex(A[i], b[i])} className="text-slate-200" />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          Οι <span style={{ color: C.col[0] }}>στήλες</span> είναι τα βέλη στην εικόνα των στηλών. Οι{' '}
          <span style={{ color: C.row[0] }}>γραμμές</span> είναι τα επίπεδα στην εικόνα των γραμμών.
        </p>
      </Section>

      <Section title="Άγνωστοι">
        <div className="space-y-3">
          {(['u', 'v', 'w'] as const).map((name, i) => (
            <label key={name} className="grid grid-cols-[20px_1fr_44px] items-center gap-3">
              <span className="text-center" style={{ color: C.col[i] }}>
                <Tex tex={name} />
              </span>
              <input
                type="range"
                min={-4}
                max={4}
                step={0.05}
                value={x[i]}
                onChange={(e) => setX(i, parseFloat(e.target.value))}
                style={{ accentColor: C.col[i] }}
                className="w-full"
              />
              <span className="text-right font-mono text-sm tabular-nums text-slate-200">{fmt(x[i])}</span>
            </label>
          ))}
        </div>
        <div className="mt-4 rounded-lg bg-black/25 p-3 text-sm">
          <div className="flex items-center justify-between gap-2 text-slate-300">
            <Tex tex={`A${vecTex(x)} = ${vecTex(Ax)}`} />
            <span className={`text-xs font-medium ${hit ? 'text-[#FFE14D]' : 'text-slate-500'}`}>{hit ? '= b ✓' : '≠ b'}</span>
          </div>
        </div>
        <button
          onClick={() => an.solution && animateXTo(an.solution)}
          disabled={!an.solution}
          className="mt-3 h-9 w-full rounded-md bg-white text-sm font-semibold text-[#0f1218] transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500"
        >
          {an.solution ? 'Πήγαινε στη λύση' : 'Δεν υπάρχει μοναδική λύση'}
        </button>
      </Section>

      <Section title="Ανάλυση">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-slate-500">Λύσεις</dt>
          <dd className="text-slate-200">
            {an.kind === 'unique' && (
              <>
                μία: <Tex tex={tupleTex(an.solution!)} />
              </>
            )}
            {an.kind === 'none' && 'καμία'}
            {an.kind === 'infinite' && 'άπειρες'}
          </dd>
          <dt className="text-slate-500">Ορίζουσα</dt>
          <dd className="font-mono text-slate-200">{fmt(det(A))}</dd>
          <dt className="text-slate-500">Τάξη (rank)</dt>
          <dd className="font-mono text-slate-200">{an.columnRank}</dd>
        </dl>
      </Section>
    </aside>
  )
}
