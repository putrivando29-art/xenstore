import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PLATFORMS, type PublicItem } from '../../shared/types'
import { ItemCard } from '../components/ItemCard'
import { formatNumber } from '../lib/format'
import { useSettings } from '../lib/settings'
import { useApi } from '../lib/useApi'

const TYPES = [['', 'Semua'], ['script', 'Script'], ['executor', 'Executor']] as const

export default function Home() {
  const { brand_name } = useSettings()
  const { data, error, retry } = useApi<{ items: PublicItem[] }>('/api/items')
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const items = useMemo(() => data?.items ?? [], [data])

  const type = params.get('type') ?? ''
  const game = params.get('game') ?? ''
  const platform = params.get('platform') ?? ''
  const status = params.get('status') ?? ''
  const tag = params.get('tag') ?? ''
  const q = (params.get('q') ?? '').trim().toLowerCase()

  const set = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) v ? next.set(k, v) : next.delete(k)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const games = useMemo(() => [...new Set(items.filter((i) => i.type === 'script').map((i) => i.game_or_platform).filter(Boolean))].sort(), [items])
  const tags = useMemo(() => [...new Set(items.flatMap((i) => i.tags))].sort(), [items])

  const filtered = items.filter(
    (i) =>
      (!type || i.type === type) &&
      (!game || (i.type === 'script' && i.game_or_platform === game)) &&
      (!platform || (i.type === 'executor' && i.game_or_platform.toLowerCase().includes(platform.toLowerCase()))) &&
      (!status || i.status === status) &&
      (!tag || i.tags.includes(tag)) &&
      (!q || q.split(/\s+/).every((t) => [i.title, i.game_or_platform, ...i.tags].join(' ').toLowerCase().includes(t))),
  )

  const stats = [
    ['Total Scripts', items.filter((i) => i.type === 'script').length],
    ['Total Executors', items.filter((i) => i.type === 'executor').length],
    ['Status Working', items.filter((i) => i.status === 'working').length],
  ] as const

  const active = Boolean(type || game || platform || status || tag || q)

  return (
    <>
      <section className="border-b border-line px-4 py-12 text-center sm:py-16">
        <h1 className="font-display text-4xl font-bold uppercase leading-[1.02] sm:text-6xl">
          Script &amp; Executor<span className="block text-lime">Roblox</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted">Katalog {brand_name}. Cek status, fitur, dan kompatibilitas sebelum mengambil.</p>
        <Link to="/#katalog" className="btn btn-primary mt-7">Buka Katalog</Link>
        <dl className="card mx-auto mt-10 grid max-w-2xl grid-cols-3 divide-x divide-line">
          {stats.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse px-2 py-4">
              <dt className="text-xs text-muted sm:text-sm">{label}</dt>
              <dd className="font-display text-3xl font-bold tabular-nums text-lime">{data ? formatNumber(value) : '-'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="katalog" className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-label="Katalog">
        <div className="mb-6 flex gap-2" role="group" aria-label="Tipe">
          {TYPES.map(([value, label]) => (
            <button key={label} type="button" aria-pressed={type === value} onClick={() => set({ type: value, game: '', platform: '' })} className={`chip font-display font-semibold uppercase ${type === value ? 'chip-on' : ''}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[240px_1fr]">
          <button type="button" className="btn btn-ghost lg:hidden" aria-expanded={filtersOpen} aria-controls="filter" onClick={() => setFiltersOpen((v) => !v)}>
            {filtersOpen ? 'Tutup filter' : 'Filter'}
          </button>
          <aside id="filter" className={`card gap-4 p-4 sm:grid-cols-3 lg:sticky lg:top-24 lg:grid lg:grid-cols-1 ${filtersOpen ? 'grid' : 'hidden'}`}>
            {type !== 'executor' && <Select label="Game (Script)" value={game} options={games} onChange={(v) => set({ game: v, platform: '' })} />}
            {type !== 'script' && <Select label="Platform (Executor)" value={platform} options={[...PLATFORMS]} onChange={(v) => set({ platform: v, game: '' })} />}
            <Select label="Status" value={status} options={['working', 'updating', 'patched']} onChange={(v) => set({ status: v })} />
            <Select label="Tag" value={tag} options={tags} onChange={(v) => set({ tag: v })} />
            {active && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>Reset filter</button>
            )}
          </aside>

          <div>
            {error ? (
              <div className="card p-8 text-center">
                <p className="text-muted">{error.message}</p>
                <button type="button" className="btn btn-ghost mt-4" onClick={retry}>Coba lagi</button>
              </div>
            ) : !data ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Memuat">
                {[0, 1, 2].map((n) => <div key={n} className="card h-72 animate-pulse" />)}
              </div>
            ) : filtered.length === 0 ? (
              <p className="card p-8 text-center text-muted">{items.length ? 'Tidak ada item yang cocok. Ubah kata kunci atau reset filter.' : 'Belum ada item yang dipublikasikan.'}</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((item) => <ItemCard key={item.slug} item={item} />)}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label>
      <span className="label">{label}</span>
      <select className="input capitalize" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Semua</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  )
}
