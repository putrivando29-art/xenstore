import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { PublicItemDetail } from '../../shared/types'
import { Markdown } from '../components/Markdown'
import { Loading, Notice, StatusBadge, Thumbnail, TypeBadge } from '../components/ui'
import { formatDate, formatNumber } from '../lib/format'
import { useSettings } from '../lib/settings'
import { useApi } from '../lib/useApi'

export default function Detail() {
  const { slug = '' } = useParams()
  const { brand_name } = useSettings()
  const { data, error } = useApi<{ item: PublicItemDetail }>(`/api/items/${encodeURIComponent(slug)}`)
  const item = data?.item

  useEffect(() => {
    if (item) document.title = `${item.title} | ${brand_name}`
  }, [item, brand_name])

  if (error)
    return (
      <Notice title={error.status === 404 ? 'Item tidak ditemukan' : 'Gagal memuat'} body={error.message}>
        <Link to="/" className="btn btn-ghost">Kembali ke Katalog</Link>
      </Notice>
    )
  if (!item) return <Loading />

  const meta = [
    [item.type === 'script' ? 'Game' : 'Platform', item.game_or_platform || 'Umum'],
    ['Versi', item.version || '-'],
    ['Diperbarui', formatDate(item.updated_at)],
    ['Views', formatNumber(item.views_count)],
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to="/#katalog" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-lime">
        <ArrowLeft className="size-4" /> Katalog
      </Link>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="card group overflow-hidden"><Thumbnail src={item.thumbnail_url} alt={item.title} /></div>
          <h2 className="mb-3 mt-8 font-display text-xl font-bold uppercase">Deskripsi &amp; Fitur</h2>
          {item.description ? <Markdown text={item.description} /> : <p className="text-muted">Belum ada deskripsi.</p>}
          {item.notes && (
            <>
              <h2 className="mb-3 mt-8 font-display text-xl font-bold uppercase">Kompatibilitas &amp; Instruksi</h2>
              <Markdown text={item.notes} />
            </>
          )}
        </div>
        <aside className="card order-first p-5 lg:sticky lg:top-24 lg:order-none">
          <div className="flex gap-2"><TypeBadge type={item.type} /><StatusBadge status={item.status} /></div>
          <h1 className="mt-3 font-display text-2xl font-bold leading-tight">{item.title}</h1>
          <dl className="mt-4 divide-y divide-line text-sm">
            {meta.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          {item.tags.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {item.tags.map((t) => <li key={t} className="rounded-md bg-raised px-2 py-1 text-xs text-muted">{t}</li>)}
            </ul>
          )}
          {/* Navigasi penuh: server yang menentukan tujuan, URL unlock tidak pernah ada di halaman ini. */}
          <a href={item.go_url} rel="nofollow" referrerPolicy="strict-origin-when-cross-origin" className="btn btn-primary mt-5 h-12 w-full">
            {item.type === 'script' ? 'Get Script' : 'Get Executor'} <ArrowRight className="size-4" />
          </a>
          {item.has_ad_link && <p className="mt-2 text-center text-xs text-muted">Kamu akan melewati halaman iklan terlebih dahulu.</p>}
        </aside>
      </div>
    </div>
  )
}
