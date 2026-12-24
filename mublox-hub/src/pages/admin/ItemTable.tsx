import { Copy, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { AdminItem } from '../../../shared/types'
import { StatusBadge } from '../../components/ui'
import { api } from '../../lib/api'
import { copyText } from '../../lib/format'
import { useToast } from '../../lib/toast'
import { unlockUrl } from './unlockUrl'

type Props = {
  items: AdminItem[]
  onEdit: (item: AdminItem) => void
  onNew: () => void
  onChanged: () => void
  onError: (e: unknown) => void
}

export default function ItemTable({ items, onEdit, onNew, onChanged, onError }: Props) {
  const toast = useToast()
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const [published, setPublished] = useState('')

  const rows = items.filter(
    (i) =>
      (!type || i.type === type) &&
      (!published || String(i.is_published) === published) &&
      `${i.title} ${i.game_or_platform} ${i.slug}`.toLowerCase().includes(q.trim().toLowerCase()),
  )

  const run = async (action: Promise<unknown>, message: string) => {
    try {
      await action
      toast(message)
      onChanged()
    } catch (e) {
      onError(e)
    }
  }

  const toggle = (i: AdminItem) =>
    run(api(`/api/admin/items/${i.id}`, 'PUT', { ...i, is_published: !i.is_published }), i.is_published ? 'Dijadikan draft.' : 'Dipublikasikan.')

  const remove = (i: AdminItem) => {
    if (window.confirm(`Hapus "${i.title}"? Tindakan ini tidak bisa dibatalkan.`)) void run(api(`/api/admin/items/${i.id}`, 'DELETE'), 'Item dihapus.')
  }

  const copy = async (i: AdminItem) => {
    const ok = await copyText(unlockUrl(i.unlock_code))
    toast(ok ? 'Unlock URL disalin.' : 'Gagal menyalin.', !ok)
  }

  return (
    <section className="mt-6">
      <div className="mb-3 flex flex-wrap gap-2">
        <input type="search" aria-label="Cari item" placeholder="Cari judul, game, slug" value={q} onChange={(e) => setQ(e.target.value)} className="input max-w-xs" />
        <select aria-label="Filter tipe" value={type} onChange={(e) => setType(e.target.value)} className="input w-auto">
          <option value="">Semua tipe</option>
          <option value="script">Script</option>
          <option value="executor">Executor</option>
        </select>
        <select aria-label="Filter publikasi" value={published} onChange={(e) => setPublished(e.target.value)} className="input w-auto">
          <option value="">Semua status</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
        <button type="button" onClick={onNew} className="btn btn-primary ml-auto">
          <Plus className="size-4" /> Tambah item
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line font-display text-xs uppercase text-muted">
            <tr>
              {['Judul', 'Tipe', 'Status', 'Publikasi', 'Views', 'Klik', 'Unlock', 'Aksi'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((i) => (
              <tr key={i.id}>
                <td className="px-3 py-3">
                  <p className="font-semibold">{i.title}</p>
                  <p className="text-xs text-muted">{i.game_or_platform}</p>
                </td>
                <td className="px-3 capitalize">{i.type}</td>
                <td className="px-3"><StatusBadge status={i.status} /></td>
                <td className="px-3">
                  <button type="button" onClick={() => toggle(i)} className={`chip btn-sm ${i.is_published ? 'border-lime/60 text-lime' : ''}`} title="Klik untuk mengubah">
                    {i.is_published ? 'Published' : 'Draft'}
                  </button>
                </td>
                <td className="px-3 tabular-nums">{i.views_count}</td>
                <td className="px-3 tabular-nums">{i.ad_clicks_count}</td>
                <td className="px-3 tabular-nums">{i.unlock_count}</td>
                <td className="px-3">
                  <div className="flex gap-1">
                    <button type="button" onClick={() => onEdit(i)} className="chip px-2" aria-label={`Edit ${i.title}`}><Pencil className="size-4" /></button>
                    <button type="button" onClick={() => copy(i)} className="chip px-2" aria-label={`Salin Unlock URL ${i.title}`} title="Salin Unlock URL"><Copy className="size-4" /></button>
                    <button type="button" onClick={() => remove(i)} className="chip px-2 hover:text-danger" aria-label={`Hapus ${i.title}`}><Trash2 className="size-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-muted">{items.length ? 'Tidak ada item yang cocok.' : 'Belum ada item. Tambahkan yang pertama.'}</p>}
      </div>
    </section>
  )
}
