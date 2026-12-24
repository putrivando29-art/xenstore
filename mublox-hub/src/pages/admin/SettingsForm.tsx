import { useEffect, useState, type FormEvent } from 'react'
import type { Settings } from '../../../shared/types'
import { Loading } from '../../components/ui'
import { api } from '../../lib/api'
import { useToast } from '../../lib/toast'

export default function SettingsForm({ onError }: { onError: (e: unknown) => void }) {
  const toast = useToast()
  const [form, setForm] = useState<Settings | null>(null)

  useEffect(() => {
    api<{ settings: Settings }>('/api/admin/settings').then((d) => setForm(d.settings), onError)
  }, [onError])

  if (!form) return <Loading />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const d = await api<{ settings: Settings }>('/api/admin/settings', 'PUT', form)
      setForm(d.settings)
      toast('Pengaturan tersimpan. Muat ulang halaman publik untuk melihatnya.')
    } catch (err) {
      onError(err)
    }
  }

  return (
    <form onSubmit={submit} className="card mt-6 max-w-2xl space-y-4 p-5">
      <label className="block">
        <span className="label">Nama brand</span>
        <input className="input" required maxLength={40} value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })} />
      </label>
      <label className="block">
        <span className="label">Link Discord (opsional)</span>
        <input className="input" type="url" value={form.discord_url} onChange={(e) => setForm({ ...form, discord_url: e.target.value })} />
      </label>
      <label className="block">
        <span className="label">Domain ad-link yang diizinkan (pisahkan dengan koma)</span>
        <textarea className="input font-mono text-[13px]" rows={3} value={form.allowed_referrers} onChange={(e) => setForm({ ...form, allowed_referrers: e.target.value })} />
      </label>
      <label className="flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" className="mt-1 accent-lime" checked={form.require_ad_referrer} onChange={(e) => setForm({ ...form, require_ad_referrer: e.target.checked })} />
        Wajibkan referrer ad-link untuk semua item yang punya Ad-Link.
      </label>
      <button type="submit" className="btn btn-primary">Simpan pengaturan</button>
    </form>
  )
}
