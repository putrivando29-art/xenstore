import type { ReactNode } from 'react'

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="text-ink">{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i} className="rounded bg-raised px-1.5 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>
    return part
  })
}

/** Markdown sederhana: judul (##), daftar (- atau 1.), dan paragraf. Tanpa HTML mentah. */
export function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let list: { ordered: boolean; items: string[] } | null = null
  let para: string[] = []

  const flush = () => {
    if (para.length) {
      blocks.push(<p key={blocks.length} className="whitespace-pre-line">{inline(para.join('\n'))}</p>)
      para = []
    }
    if (list) {
      const Tag = list.ordered ? 'ol' : 'ul'
      blocks.push(
        <Tag key={blocks.length} className={`space-y-1.5 pl-5 ${list.ordered ? 'list-decimal' : 'list-disc'} marker:text-lime`}>
          {list.items.map((it, i) => <li key={i}>{inline(it)}</li>)}
        </Tag>,
      )
      list = null
    }
  }

  for (const raw of text.split('\n')) {
    const line = raw.trim()
    const bullet = /^[-*]\s+(.*)$/.exec(line)
    const number = /^\d+[.)]\s+(.*)$/.exec(line)
    const heading = /^#{1,3}\s+(.*)$/.exec(line)
    if (!line) flush()
    else if (heading) {
      flush()
      blocks.push(<h3 key={blocks.length} className="pt-2 font-display text-lg font-semibold text-ink">{heading[1]}</h3>)
    } else if (bullet || number) {
      const ordered = Boolean(number)
      if (para.length || (list && list.ordered !== ordered)) flush()
      list ??= { ordered, items: [] }
      list.items.push((bullet ?? number)![1])
    } else {
      if (list) flush()
      para.push(line)
    }
  }
  flush()

  return <div className="space-y-3 leading-relaxed text-muted">{blocks}</div>
}
