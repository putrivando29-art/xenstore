type Props = {
  id: string
  index: string
  title: string
  count?: number
  aside?: React.ReactNode
}

export function SectionHeading({ id, index, title, count, aside }: Props) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6" data-reveal>
      <div className="flex items-baseline gap-3">
        <span className="font-display text-sm font-semibold tabular-nums text-lime">{index}</span>
        <h2 id={id} className="font-display text-2xl font-bold uppercase leading-none tracking-[0.01em] text-ink sm:text-[28px]">
          {title}
        </h2>
        {count !== undefined && <span className="text-sm tabular-nums text-muted">({count})</span>}
      </div>
      {aside}
    </div>
  )
}
