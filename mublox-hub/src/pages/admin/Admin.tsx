import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { AdminItem } from '../../../shared/types'
import { Loading, Logo } from '../../components/ui'
import { api, ApiError } from '../../lib/api'
import { useToast } from '../../lib/toast'
import ItemForm from './ItemForm'
import ItemTable from './ItemTable'
import SettingsForm from './SettingsForm'

type View = { name: 'items' } | { name: 'form'; item: AdminItem | null } | { name: 'settings' }

export default function Admin() {
  const toast = useToast()
  const [auth, setAuth] = useState<'checking' | 'out' | 'in'>('checking')
  const [items, setItems] = useState<AdminItem[] | null>(null)
  const [view, setView] = useState<View>({ name: 'items' })

  useEffect(() => {
    document.title = 'Admin'
    api('/api/admin/me').then(() => setAuth('in'), () => setAuth('out'))
  }, [])

  /** Semua galat admin lewat sini: sesi habis kembali ke login. */
  const fail = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) setAuth('out')
      toast(e instanceof Error ? e.message : 'Terjadi kesalahan.', true)
    },
    [toast],
  )

  const reload = useCallback(
    () => api<{ items: AdminItem[] }>('/api/admin/items').then((d) => setItems(d.items), fail),
    [fail],
  )

  useEffect(() => {
    if (auth === 'in') void reload()
  }, [auth, reload])

  if (auth === 'checking') return <Loading label="Memeriksa sesi" />
  if (auth === 'out') return <Login onDone={() => setAuth('in')} />

  const logout = async () => {
    await api('/api/admin/logout', 'POST').catch(() => {})
    setItems(null)
    setAuth('out')
  }

  const sum = (pick: (i: AdminItem) => number) => (items ?? []).reduce((n, i) => n + pick(i), 0)
  const stats = [
    ['Total Script', sum((i) => (i.type === 'script' ? 1 : 0))],
    ['Total Executor', sum((i) => (i.type === 'executor' ? 1 : 0))],
    ['Total Views', sum((i) => i.views_count)],
    ['Klik Get', sum((i) => i.ad_clicks_count)],
    ['Buka Unlock (Copy/Download)', sum((i) => i.unlock_count)],
  ] as const

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
        <Logo />
        <span className="rounded-md border border-line px-2 py-1 font-display text-[11px] font-semibold uppercase text-muted">Admin</span>
        <nav className="ml-auto flex gap-2">
          <button type="button" className={`chip ${view.name !== 'settings' ? 'chip-on' : ''}`} onClick={() => setView({ name: 'items' })}>Item</button>
          <button type="button" className={`chip ${view.name === 'settings' ? 'chip-on' : ''}`} onClick={() => setView({ name: 'settings' })}>Pengaturan</button>
          <button type="button" className="chip" onClick={logout}>Logout</button>
        </nav>
      </header>

      {view.name === 'items' && (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {stats.map(([label, value]) => (
              <div key={label} className="card flex flex-col-reverse p-4">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="font-display text-3xl font-bold tabular-nums text-lime">{items ? value : '-'}</dd>
              </div>
            ))}
          </dl>
          {items ? (
            <ItemTable items={items} onEdit={(item) => setView({ name: 'form', item })} onNew={() => setView({ name: 'form', item: null })} onChanged={reload} onError={fail} />
          ) : (
            <Loading />
          )}
        </>
      )}
      {view.name === 'form' && (
        <ItemForm
          key={view.item?.id ?? 'new'}
          initial={view.item}
          onBack={() => setView({ name: 'items' })}
          onSaved={(item) => {
            void reload()
            setView({ name: 'form', item })
          }}
          onError={fail}
        />
      )}
      {view.name === 'settings' && <SettingsForm onError={fail} />}
    </div>
  )
}

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await api('/api/admin/login', 'POST', { password })
      onDone()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Gagal login.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <form onSubmit={submit} className="card p-6">
        <h1 className="mb-5 font-display text-2xl font-bold uppercase">Login Admin</h1>
        <label className="label" htmlFor="pw">Password</label>
        <input id="pw" type="password" autoComplete="current-password" required autoFocus value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        {message && <p className="mt-3 text-sm text-danger" role="alert">{message}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary mt-5 w-full">{busy ? 'Memeriksa' : 'Masuk'}</button>
      </form>
    </div>
  )
}
