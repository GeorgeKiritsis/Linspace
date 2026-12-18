import { useEffect, useState } from 'react'

const STEP_MS = 2600

const btn =
  'grid h-8 w-8 place-items-center rounded-md text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent'

export function StepControls({
  count,
  step,
  setStep,
  titles,
}: {
  count: number
  step: number
  setStep: (s: number) => void
  titles: string[]
}) {
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    if (step >= count - 1) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => setStep(step + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [playing, step, count, setStep])

  const play = () => {
    if (playing) return setPlaying(false)
    if (step >= count - 1) setStep(0)
    setPlaying(true)
  }

  return (
    <div className="flex items-center gap-1">
      <button className={btn} onClick={play} aria-label={playing ? 'Παύση' : 'Αναπαραγωγή'} title={playing ? 'Παύση' : 'Αναπαραγωγή όλων των βημάτων'}>
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2" y="1.5" width="3.5" height="11" rx="1" /><rect x="8.5" y="1.5" width="3.5" height="11" rx="1" /></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1.8v10.4a.8.8 0 0 0 1.2.7l8.6-5.2a.8.8 0 0 0 0-1.4L4.2 1.1A.8.8 0 0 0 3 1.8Z" /></svg>
        )}
      </button>
      <button className={btn} onClick={() => setStep(step - 1)} disabled={step === 0} aria-label="Προηγούμενο βήμα">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 2.5 4.5 7 9 11.5" /></svg>
      </button>
      <div className="flex items-center gap-1.5 px-1">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            title={`${i + 1}. ${titles[i]}`}
            aria-label={`Βήμα ${i + 1}: ${titles[i]}`}
            className={`h-2 rounded-full transition-all ${i === step ? 'w-6 bg-white' : i < step ? 'w-2 bg-white/50' : 'w-2 bg-white/15 hover:bg-white/30'}`}
          />
        ))}
      </div>
      <button className={btn} onClick={() => setStep(step + 1)} disabled={step >= count - 1} aria-label="Επόμενο βήμα">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 2.5 9.5 7 5 11.5" /></svg>
      </button>
    </div>
  )
}
