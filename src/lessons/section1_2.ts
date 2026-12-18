// §1.2 Η γεωμετρία των γραμμικών εξισώσεων — the step-by-step scripts for both pictures.
// Captions are Greek text with $…$ for KaTeX. Targets drive animation channels (0 → hidden, 1 → shown).

import type { Mat3, Vec3 } from '../math/linalg'
import type { Analysis } from './analysis'
import { eqTex, fmt, tupleTex, vecTex } from './tex'

export interface Step {
  title: string
  caption: string
  targets: Record<string, number>
}

export function rowSteps(an: Analysis, A: Mat3, b: Vec3): Step[] {
  const eq = (i: number) => `$${eqTex(A[i], b[i])}$`

  const lineCaption = an.line12
    ? `Δύο επίπεδα τέμνονται σε μια <b>ευθεία</b>: όλα τα σημεία της ικανοποιούν ταυτόχρονα τις δύο πρώτες εξισώσεις.`
    : `Τα δύο πρώτα επίπεδα είναι <b>παράλληλα</b>: δεν τέμνονται πουθενά, άρα το σύστημα δεν έχει λύση.`

  let thirdCaption = `Το τρίτο επίπεδο ${eq(2)}.`
  if (an.hit3?.kind === 'point')
    thirdCaption = `Το τρίτο επίπεδο ${eq(2)} κόβει την ευθεία σε <b>ένα σημείο</b>: τη λύση $(u,v,w) = ${tupleTex(an.hit3.point)}$.`
  if (an.hit3?.kind === 'parallel')
    thirdCaption = `Το τρίτο επίπεδο ${eq(2)} είναι παράλληλο στην ευθεία: δεν την συναντά ποτέ. <b>Καμία λύση</b>.`
  if (an.hit3?.kind === 'contained')
    thirdCaption = `Το τρίτο επίπεδο ${eq(2)} περιέχει ολόκληρη την ευθεία: <b>άπειρες λύσεις</b>, όλα τα σημεία της.`

  const base = { plane0: 0, plane1: 0, plane2: 0, line: 0, solution: 0, probe: 0 }
  return [
    {
      title: 'Πρώτη εξίσωση',
      caption: `Κάθε εξίσωση με τρεις αγνώστους είναι ένα <b>επίπεδο</b> στον χώρο. Η πρώτη: ${eq(0)}.`,
      targets: { ...base, plane0: 1 },
    },
    {
      title: 'Δεύτερη εξίσωση',
      caption: `Η δεύτερη εξίσωση ${eq(1)} είναι ένα δεύτερο επίπεδο.`,
      targets: { ...base, plane0: 1, plane1: 1 },
    },
    {
      title: 'Ευθεία τομής',
      caption: lineCaption,
      targets: { ...base, plane0: 0.6, plane1: 0.6, line: 1 },
    },
    {
      title: 'Τρίτη εξίσωση',
      caption: thirdCaption,
      targets: { ...base, plane0: 0.6, plane1: 0.6, plane2: 1, line: 1, solution: 1 },
    },
    {
      title: 'Εξερεύνησε',
      caption: `Τα sliders $u, v, w$ μετακινούν το σημείο $(u,v,w)$. Ένα επίπεδο φωτίζεται όταν το σημείο βρίσκεται πάνω του. Λύση = σημείο πάνω και στα τρία.`,
      targets: { ...base, plane0: 1, plane1: 1, plane2: 1, line: 0.5, solution: 0.4, probe: 1 },
    },
  ]
}

export function colSteps(an: Analysis, _A: Mat3, b: Vec3, x: Vec3): Step[] {
  const base = { axes: 0, b: 0, cols: 0, scale: 0, chain: 0, result: 0, span: 0 }
  const spanNote =
    an.columnRank === 2
      ? ` Προσοχή: εδώ οι στήλες βρίσκονται <b>στο ίδιο επίπεδο</b> (το σκιασμένο). Συνδυασμοί τους δεν βγαίνουν ποτέ έξω από αυτό.`
      : an.columnRank < 2
        ? ` Προσοχή: εδώ οι στήλες βρίσκονται πάνω στην ίδια ευθεία.`
        : ''
  const span = an.columnRank === 2 ? 1 : 0
  const [u, v, w] = x.map(fmt)

  const verdict =
    an.kind === 'unique'
      ? `Ο συνδυασμός με $u,v,w = ${tupleTex(an.solution!)}$ πέφτει ακριβώς στο $b$.`
      : an.kind === 'none'
        ? `Το $b$ είναι <b>έξω</b> από το επίπεδο των στηλών: κανένας συνδυασμός δεν το φτάνει.`
        : `Το $b$ είναι μέσα στο επίπεδο των στηλών: το φτάνουν <b>άπειροι</b> συνδυασμοί.`

  return [
    {
      title: 'Το διάνυσμα b',
      caption: `Το δεξί μέλος $b = ${vecTex(b)}$ είναι ένα διάνυσμα: $${fmt(b[0])}$ στον άξονα $u$, $${fmt(b[1])}$ στον $v$, $${fmt(b[2])}$ στον $w$ (Σχ. 1.3α).`,
      targets: { ...base, axes: 1, b: 1 },
    },
    {
      title: 'Οι στήλες',
      caption: `Οι <b>στήλες</b> του πίνακα είναι τρία διανύσματα $a_1, a_2, a_3$. Το σύστημα ρωτά: με ποιους αριθμούς τα πολλαπλασιάζουμε για να φτάσουμε στο $b$;${spanNote}`,
      targets: { ...base, b: 1, cols: 1, span },
    },
    {
      title: 'Πολλαπλασιασμός',
      caption: `Πολλαπλασιάζουμε κάθε στήλη με έναν αριθμό: $${u}\\,a_1$, $${v}\\,a_2$, $${w}\\,a_3$.`,
      targets: { ...base, b: 1, cols: 1, scale: 1, span },
    },
    {
      title: 'Πρόσθεση',
      caption: `Τα προσθέτουμε βάζοντας το ένα μετά το άλλο, «μύτη με ουρά» (Σχ. 1.3β).`,
      targets: { ...base, b: 1, cols: 1, scale: 1, chain: 1, span },
    },
    {
      title: 'Γραμμικός συνδυασμός',
      caption: `Το αποτέλεσμα $u\\,a_1 + v\\,a_2 + w\\,a_3$ είναι ο <b>γραμμικός συνδυασμός</b> των στηλών. ${verdict} Άλλαξε τα $u,v,w$ και δες τι γίνεται.`,
      targets: { ...base, b: 1, cols: 1, scale: 1, chain: 1, result: 1, span },
    },
  ]
}
