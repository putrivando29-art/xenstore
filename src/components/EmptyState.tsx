import { SearchX } from 'lucide-react'

type Props = { title: string; body: string; action?: { label: string; onClick: () => void } }

export function EmptyState({ title, body, action }: Props) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card border border-dashed border-line px-5 py-8 sm:flex-row sm:items-center sm:gap-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-ctl bg-charcoal text-muted">
        <SearchX className="size-5" aria-hidden="true" />
      </span>
      <div className="flex-1">
        <p className="font-display text-base font-semibold text-ink">{title}</p>
        <p className="mt-1 text-sm text-muted">{body}</p>
      </div>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="h-10 rounded-ctl border border-line px-4 font-display text-sm font-semibold text-ink transition-colors hover:border-lime hover:text-lime"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
