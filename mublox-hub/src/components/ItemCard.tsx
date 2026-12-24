import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { PublicItem } from '../../shared/types'
import { formatNumber } from '../lib/format'
import { StatusBadge, Thumbnail, TypeBadge } from './ui'

const plain = (md: string) => md.replace(/^\s*(#{1,3}|[-*]|\d+[.)])\s+/gm, '').replace(/[*`]/g, '').replace(/\s+/g, ' ')

export function ItemCard({ item }: { item: PublicItem }) {
  return (
    <article className="card group flex flex-col overflow-hidden transition-colors hover:border-lime/60">
      <Link to={`/item/${item.slug}`} className="relative block" tabIndex={-1} aria-hidden="true">
        <Thumbnail src={item.thumbnail_url} alt="" />
        <span className="absolute left-2.5 top-2.5"><TypeBadge type={item.type} /></span>
        <span className="absolute right-2.5 top-2.5"><StatusBadge status={item.status} /></span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg font-semibold leading-tight">{item.title}</h3>
        <p className="mt-1 text-sm text-lime">{item.game_or_platform || 'Umum'}</p>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{plain(item.description)}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="flex items-center gap-1.5 text-sm tabular-nums text-muted">
            <Eye className="size-4" aria-hidden="true" />
            {formatNumber(item.views_count)}<span className="sr-only"> views</span>
          </span>
          <Link to={`/item/${item.slug}`} className="btn btn-ghost btn-sm" aria-label={`Lihat detail ${item.title}`}>Lihat Detail</Link>
        </div>
      </div>
    </article>
  )
}
