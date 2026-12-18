import katex from 'katex'
import { useMemo } from 'react'

export function Tex({ tex, display = false, className }: { tex: string; display?: boolean; className?: string }) {
  const html = useMemo(() => katex.renderToString(tex, { throwOnError: false, displayMode: display }), [tex, display])
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
}

/** Text with inline $…$ math and <b>…</b> emphasis. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\$[^$]+\$)/g)
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('$') && p.endsWith('$') && p.length > 1 ? (
          <Tex key={i} tex={p.slice(1, -1)} />
        ) : (
          p.split(/(<b>.*?<\/b>)/g).map((q, k) =>
            q.startsWith('<b>') ? (
              <strong key={`${i}-${k}`} className="font-semibold text-white">
                {q.slice(3, -4)}
              </strong>
            ) : (
              <span key={`${i}-${k}`}>{q}</span>
            ),
          )
        ),
      )}
    </>
  )
}
