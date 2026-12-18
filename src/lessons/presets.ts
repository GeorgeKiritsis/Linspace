import type { Mat3, Vec3 } from '../math/linalg'

export interface Preset {
  id: string
  label: string
  A: Mat3
  b: Vec3
  /** Where the u, v, w sliders start. */
  x: Vec3
}

export const PRESETS: Preset[] = [
  {
    id: 'strang-1.2',
    label: '§1.2 — Σχ. 1.2 & 1.3 (μοναδική λύση)',
    A: [
      [2, 1, 1],
      [4, -6, 0],
      [-2, 7, 2],
    ],
    b: [5, -2, 9],
    x: [1, 1, 2],
  },
  {
    id: 'singular-none',
    label: 'Ιδιάζον — καμία λύση',
    A: [
      [1, 1, 1],
      [2, 0, 3],
      [3, 1, 4],
    ],
    b: [2, 5, 6],
    x: [1, 1, 0],
  },
  {
    id: 'singular-infinite',
    label: 'Ιδιάζον — άπειρες λύσεις',
    A: [
      [1, 1, 1],
      [2, 0, 3],
      [3, 1, 4],
    ],
    b: [2, 5, 7],
    x: [1, 1, 0],
  },
  {
    id: 'parallel',
    label: 'Παράλληλα επίπεδα',
    A: [
      [1, 1, 1],
      [1, 1, 1],
      [1, -1, 2],
    ],
    b: [1, 3, 1],
    x: [0, 0, 1],
  },
]
