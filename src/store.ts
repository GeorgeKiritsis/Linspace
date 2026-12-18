import { create } from 'zustand'
import type { Mat3, Vec3 } from './math/linalg'
import { PRESETS } from './lessons/presets'

export type ViewMode = 'both' | 'rows' | 'cols'

interface State {
  presetId: string
  A: Mat3
  b: Vec3
  x: Vec3
  rowStep: number
  colStep: number
  view: ViewMode
  /** Bumped to remount the canvases and reset their cameras. */
  cameraKey: number
  setEntry: (i: number, j: number, value: number) => void
  setB: (i: number, value: number) => void
  setX: (i: number, value: number) => void
  animateXTo: (target: Vec3) => void
  loadPreset: (id: string) => void
  setRowStep: (s: number) => void
  setColStep: (s: number) => void
  setView: (v: ViewMode) => void
  resetCamera: () => void
}

const initial = PRESETS[0]
let tween = 0

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

export const useStore = create<State>((set, get) => ({
  presetId: initial.id,
  A: initial.A,
  b: initial.b,
  x: initial.x,
  rowStep: 0,
  colStep: 0,
  view: 'both',
  cameraKey: 0,

  setEntry: (i, j, value) =>
    set((s) => ({
      presetId: 'custom',
      A: s.A.map((row, r) => (r === i ? row.map((a, c) => (c === j ? value : a)) : row)) as Mat3,
    })),
  setB: (i, value) => set((s) => ({ presetId: 'custom', b: s.b.map((v, r) => (r === i ? value : v)) as Vec3 })),
  setX: (i, value) => {
    cancelAnimationFrame(tween)
    set((s) => ({ x: s.x.map((v, r) => (r === i ? value : v)) as Vec3 }))
  },

  animateXTo: (target) => {
    cancelAnimationFrame(tween)
    const from = get().x
    const start = performance.now()
    const duration = 900
    const frame = (now: number) => {
      const t = easeInOutCubic(Math.min(1, (now - start) / duration))
      set({ x: from.map((f, i) => f + (target[i] - f) * t) as Vec3 })
      if (t < 1) tween = requestAnimationFrame(frame)
    }
    tween = requestAnimationFrame(frame)
  },

  loadPreset: (id) => {
    const p = PRESETS.find((q) => q.id === id)
    if (!p) return
    cancelAnimationFrame(tween)
    set((s) => ({ presetId: id, A: p.A, b: p.b, x: p.x, rowStep: 0, colStep: 0, cameraKey: s.cameraKey + 1 }))
  },
  setRowStep: (rowStep) => set({ rowStep }),
  setColStep: (colStep) => set({ colStep }),
  setView: (view) => set({ view }),
  resetCamera: () => set((s) => ({ cameraKey: s.cameraKey + 1 })),
}))
