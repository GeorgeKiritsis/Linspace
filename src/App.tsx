import { useStore, type ViewMode } from './store'
import { Sidebar } from './ui/Sidebar'
import { ViewPanel } from './ui/ViewPanel'

const VIEWS: { id: ViewMode; label: string }[] = [
  { id: 'both', label: 'Και οι δύο' },
  { id: 'rows', label: 'Γραμμές' },
  { id: 'cols', label: 'Στήλες' },
]

export default function App() {
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const resetCamera = useStore((s) => s.resetCamera)

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0e13] text-slate-200 lg:h-screen">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-white/[0.06] px-5 py-3">
        <div className="flex items-baseline gap-3">
          <h1 className="text-lg font-bold tracking-tight text-white">
            Lin<span className="text-[#58C4DD]">space</span>
          </h1>
          <span className="text-sm text-slate-400">
            <span className="font-mono text-slate-500">§1.2</span> Η γεωμετρία των γραμμικών εξισώσεων
          </span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-lg bg-white/[0.05] p-0.5" role="tablist">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                role="tab"
                aria-selected={view === v.id}
                onClick={() => setView(v.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${view === v.id ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <button
            onClick={resetCamera}
            className="rounded-md px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            Επαναφορά κάμερας
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <Sidebar />
        <main className={`grid min-h-0 flex-1 gap-3 p-3 ${view === 'both' ? 'xl:grid-cols-2' : ''}`}>
          {view !== 'cols' && <ViewPanel kind="rows" />}
          {view !== 'rows' && <ViewPanel kind="cols" />}
        </main>
      </div>
    </div>
  )
}
