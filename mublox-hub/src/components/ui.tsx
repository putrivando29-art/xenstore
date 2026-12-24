import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ItemStatus, ItemType } from '../../shared/types'
import { useSettings } from '../lib/settings'

const STATUS: Record<ItemStatus, { label: string; className: string }> = {
  working: { label: 'Working', className: 'border-lime/50 text-lime' },
  updating: { label: 'Updating', className: 'border-warn/50 text-warn' },
  patched: { label: 'Patched', className: 'border-danger/50 text-danger' },
}

const badge = 'inline-flex items-center rounded-md border px-2 py-1 font-display text-[11px] font-semibold uppercase leading-none tracking-wide'

export const StatusBadge = ({ status }: { status: ItemStatus }) => (
  <span className={`${badge} ${STATUS[status].className} bg-canvas/90`}>{STATUS[status].label}</span>
)

export const TypeBadge = ({ type }: { type: ItemType }) => <span className={`${badge} border-line bg-canvas/90 text-ink`}>{type}</span>

export function Thumbnail({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState<string | null>(null)
  return (
    <div className="relative aspect-video overflow-hidden bg-canvas-2">
      {src && failed !== src ? (
        <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(src)} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <div className="grid size-full place-items-center text-muted/60">
          <ImageOff className="size-7" aria-label="Tanpa gambar" />
        </div>
      )}
    </div>
  )
}

export function Logo() {
  const { brand_name } = useSettings()
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5">
      <img src="/favicon.svg" alt="" width={32} height={32} />
      <span className="font-display text-base font-bold uppercase tracking-wide sm:text-lg">{brand_name}</span>
    </Link>
  )
}

export const Loading = ({ label = 'Memuat data' }: { label?: string }) => (
  <p className="px-4 py-24 text-center text-sm text-muted" role="status">{label}...</p>
)

export function Notice({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className="card mx-auto my-16 max-w-lg p-8 text-center">
      <h1 className="font-display text-2xl font-bold uppercase">{title}</h1>
      {body && <p className="mt-2 text-muted">{body}</p>}
      {children && <div className="mt-6 flex justify-center gap-3">{children}</div>}
    </div>
  )
}
