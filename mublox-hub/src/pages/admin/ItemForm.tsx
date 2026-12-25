import { ArrowLeft, Copy, RefreshCw } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { ITEM_STATUSES, PLATFORMS, slugify, type AdminItem, type ItemInput } from '../../../shared/types'
import { api } from '../../lib/api'
import { copyText } from '../../lib/format'
import { shrinkImage } from '../../lib/image'
import { useToast } from '../../lib/toast'
import ThumbnailPicker from './ThumbnailPicker'
import { unlockUrl } from './unlockUrl'

const EMPTY: ItemInput = {
  type: 'script', title: '', slug: '', game_or_platform: '', version: '', status: 'working', tags: [], thumbnail_url: '',
  description: '', notes: '', script_content: '', download_url: '', install_notes: '', ad_link_url: '',
  require_ad_referrer: false, is_published: false,
}

type Props = {
  initial: AdminItem | null
  onBack: () => void
  onSaved: (item: AdminItem) => void
  onError: (e: unknown) => void
}

export default function ItemForm({ initial, onBack, onSaved, onError }: Props) {
  const toast = useToast()
  const [form, setForm] = useState<ItemInput>(initial ?? EMPTY)
  const [tagText, setTagText] = useState((initial?.tags ?? []).join(', '))
  const [slugTouched, setSlugTouched] = useState(Boolean(initial))
  const [code, setCode] = useState(initial?.unlock_code ?? '')
  const [busy, setBusy] = useState(false)
  // Foto baru diunggah saat Simpan, supaya foto yang batal dipakai tidak tersimpan.
  const [photo, setPhoto] = useState<{ blob: Blob; preview: string } | null>(null)
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.preview) }, [photo])

  const pickPhoto = async (file: File) => {
    try {
      const blob = await shrinkImage(file)
      setPhoto({ blob, preview: URL.createObjectURL(blob) })
    } catch (err) {
      onError(err)
    }
  }

  const set = <K extends keyof ItemInput>(key: K, value: ItemInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const isScript = form.type === 'script'
  const platforms = form.game_or_platform.split(',').map((p) => p.trim()).filter(Boolean)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      let thumbnail_url = form.thumbnail_url
      if (photo) {
        thumbnail_url = (await api<{ url: string }>('/api/admin/images', 'POST', photo.blob)).url
        set('thumbnail_url', thumbnail_url)
        setPhoto(null)
      }
      const body = { ...form, thumbnail_url, tags: tagText.split(',').map((t) => t.trim()).filter(Boolean) }
      const { item } = initial
        ? await api<{ item: AdminItem }>(`/api/admin/items/${initial.id}`, 'PUT', body)
        : await api<{ item: AdminItem }>('/api/admin/items', 'POST', body)
      toast('Tersimpan.')
      onSaved(item)
    } catch (err) {
      onError(err)
    } finally {
      setBusy(false)
    }
  }

  const regenerate = async () => {
    if (!initial || !window.confirm('URL lama akan mati, termasuk yang sudah dipasang di layanan iklan. Lanjutkan?')) return
    try {
      const { item } = await api<{ item: AdminItem }>(`/api/admin/items/${initial.id}/regenerate-unlock`, 'POST')
      setCode(item.unlock_code)
      toast('URL baru dibuat. Perbarui juga di layanan iklan.')
    } catch (err) {
      onError(err)
    }
  }

  const copy = async () => {
    const ok = await copyText(unlockUrl(code))
    toast(ok ? 'Unlock URL disalin.' : 'Gagal menyalin.', !ok)
  }

  return (
    <form onSubmit={submit} className="mt-6 max-w-4xl">
      <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-lime">
        <ArrowLeft className="size-4" /> Daftar item
      </button>
      <h1 className="mb-5 font-display text-2xl font-bold uppercase">{initial ? 'Edit item' : 'Item baru'}</h1>

      <div className="card grid gap-4 p-5 sm:grid-cols-2">
        <Field label="Tipe">
          <select className="input" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as ItemInput['type'], game_or_platform: '' }))}>
            <option value="script">Script</option>
            <option value="executor">Executor</option>
          </select>
        </Field>
        <Field label="Status">
          <select className="input capitalize" value={form.status} onChange={(e) => set('status', e.target.value as ItemInput['status'])}>
            {ITEM_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Judul">
          <input className="input" required maxLength={120} value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value, slug: slugTouched ? f.slug : slugify(e.target.value) }))} />
        </Field>
        <Field label="Slug URL">
          <input className="input" maxLength={80} value={form.slug} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value) }} onBlur={() => set('slug', slugify(form.slug || form.title))} />
          <span className="mt-1.5 block break-all text-xs text-muted">Alamat halaman: /item/{form.slug || 'terisi-otomatis-dari-judul'}</span>
        </Field>

        {isScript ? (
          <Field label="Game">
            <input className="input" maxLength={120} value={form.game_or_platform} onChange={(e) => set('game_or_platform', e.target.value)} />
          </Field>
        ) : (
          <fieldset>
            <legend className="label">Platform</legend>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => {
                const on = platforms.includes(p)
                return (
                  <button key={p} type="button" aria-pressed={on} className={`chip ${on ? 'chip-on' : ''}`}
                    onClick={() => set('game_or_platform', PLATFORMS.filter((x) => (x === p ? !on : platforms.includes(x))).join(', '))}>
                    {p}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}
        <Field label="Versi (opsional)">
          <input className="input" maxLength={40} placeholder="v1.0" value={form.version} onChange={(e) => set('version', e.target.value)} />
        </Field>
        <Field label="Tags (pisahkan dengan koma)" wide>
          <input className="input" placeholder="Keyless, Free" value={tagText} onChange={(e) => setTagText(e.target.value)} />
        </Field>
        <ThumbnailPicker src={photo?.preview ?? form.thumbnail_url} onPick={pickPhoto}
          onRemove={() => { setPhoto(null); set('thumbnail_url', '') }} />
        <Field label="Deskripsi & fitur (## judul, - daftar, **tebal**)" wide>
          <textarea className="input" rows={7} value={form.description} onChange={(e) => set('description', e.target.value)} />
        </Field>
        <Field label="Kompatibilitas / instruksi singkat (publik)" wide>
          <textarea className="input" rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
        </Field>

        {isScript ? (
          <Field label="Isi script / loadstring (rahasia)" wide>
            <textarea className="input font-mono text-[13px]" rows={10} spellCheck={false} value={form.script_content} onChange={(e) => set('script_content', e.target.value)} />
          </Field>
        ) : (
          <>
            <Field label="URL download langsung (rahasia)" wide>
              <input className="input" type="url" placeholder="https://" value={form.download_url} onChange={(e) => set('download_url', e.target.value)} />
            </Field>
            <Field label="Catatan instalasi (tampil di halaman unlock)" wide>
              <textarea className="input" rows={4} value={form.install_notes} onChange={(e) => set('install_notes', e.target.value)} />
            </Field>
          </>
        )}
      </div>

      <div className="card mt-4 grid gap-5 p-5 md:grid-cols-[1fr_240px]">
        <div className="min-w-0 space-y-4">
          <div>
            <p className="label">URL halaman copy (tempel sebagai Target URL di layanan iklan)</p>
            {code ? (
              <>
                <output className="block break-all rounded-[10px] border border-dashed border-lime/60 bg-canvas px-3 py-2.5 font-mono text-sm">{unlockUrl(code)}</output>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-primary btn-sm" onClick={copy}><Copy className="size-3.5" /> Copy Unlock URL</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={regenerate}><RefreshCw className="size-3.5" /> Regenerate URL</button>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted">URL dibuat otomatis setelah item disimpan.</p>
            )}
          </div>
          <Field label="Ad-Link / Shortlink URL">
            <input className="input" type="url" placeholder="Kosongkan untuk langsung ke halaman unlock" value={form.ad_link_url} onChange={(e) => set('ad_link_url', e.target.value)} />
          </Field>
          <label className="flex items-start gap-2 text-sm text-muted">
            <input type="checkbox" className="mt-1 accent-lime" checked={form.require_ad_referrer} onChange={(e) => set('require_ad_referrer', e.target.checked)} />
            Wajib datang dari domain ad-link (require_ad_referrer). Aktifkan hanya setelah diuji dengan link iklanmu.
          </label>
        </div>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-muted marker:text-lime">
          <li>Simpan item, lalu Copy Unlock URL.</li>
          <li>Buat link di layanan iklan dengan URL itu sebagai tujuan.</li>
          <li>Tempel link iklan di kolom Ad-Link, lalu Simpan lagi.</li>
        </ol>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-lime" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} />
          Publish
        </label>
        <button type="submit" disabled={busy} className="btn btn-primary ml-auto">{busy ? 'Menyimpan' : 'Simpan'}</button>
      </div>
    </form>
  )
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  )
}
