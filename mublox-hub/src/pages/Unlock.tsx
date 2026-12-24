import { Copy, Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { UnlockData } from '../../shared/types'
import { Loading, Logo, Notice, StatusBadge, TypeBadge } from '../components/ui'
import { copyText, downloadText } from '../lib/format'
import { useToast } from '../lib/toast'
import { useApi } from '../lib/useApi'

export default function Unlock() {
  const { code = '' } = useParams()
  const { data, error } = useApi<{ item: UnlockData }>(`/api/unlock/${encodeURIComponent(code)}`)
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const item = data?.item

  useEffect(() => {
    // Fallback untuk mode dev; di produksi meta sudah disisipkan oleh functions/c/[code].ts.
    if (document.querySelector('meta[name="robots"]')) return
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  const copy = async () => {
    if (!item) return
    if (await copyText(item.script_content ?? '')) {
      setCopied(true)
      toast('Script disalin ke clipboard.')
      window.setTimeout(() => setCopied(false), 2000)
    } else toast('Gagal menyalin. Pilih teksnya lalu salin manual.', true)
  }

  const slug = typeof error?.data.slug === 'string' ? error.data.slug : ''

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex justify-center"><Logo /></div>
      {error ? (
        <Notice title="Belum bisa dibuka" body={error.message}>
          {slug && <Link to={`/item/${slug}`} className="btn btn-primary">Buka halaman item</Link>}
          <Link to="/" className="btn btn-ghost">Kembali ke Katalog</Link>
        </Notice>
      ) : !item ? (
        <Loading />
      ) : (
        <main className="card mt-8 p-5 sm:p-7">
          <div className="flex gap-2"><TypeBadge type={item.type} /><StatusBadge status={item.status} /></div>
          <h1 className="mt-3 font-display text-2xl font-bold">{item.title}</h1>
          <p className="text-lime">{item.game_or_platform}</p>

          {item.type === 'script' ? (
            <>
              <pre className="mt-5 max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-line bg-canvas p-4 font-mono text-[13px] leading-relaxed" tabIndex={0}>
                <code>{item.script_content}</code>
              </pre>
              <button type="button" onClick={copy} className="btn btn-primary mt-4 h-13 w-full text-base">
                <Copy className="size-5" /> {copied ? 'Copied!' : 'Copy Script'}
              </button>
              <div className="mt-3 flex justify-center gap-2">
                {(['lua', 'txt'] as const).map((ext) => (
                  <button key={ext} type="button" className="btn btn-ghost btn-sm" onClick={() => downloadText(`${item.slug}.${ext}`, item.script_content ?? '')}>
                    <Download className="size-3.5" /> .{ext}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-raised p-3"><dt className="text-muted">Versi</dt><dd className="font-display font-semibold">{item.version || '-'}</dd></div>
                <div className="rounded-xl bg-raised p-3"><dt className="text-muted">Platform</dt><dd className="font-display font-semibold">{item.game_or_platform || '-'}</dd></div>
              </dl>
              <a href={item.download_url} target="_blank" rel="noopener noreferrer nofollow" className="btn btn-primary mt-4 h-13 w-full text-base">
                <Download className="size-5" /> Download Executor
              </a>
              {item.install_notes && (
                <div className="mt-5 text-sm">
                  <h2 className="label">Catatan instalasi</h2>
                  <p className="whitespace-pre-line text-muted">{item.install_notes}</p>
                </div>
              )}
            </>
          )}
          <Link to="/" className="btn btn-ghost mt-6 w-full">Kembali ke Katalog</Link>
        </main>
      )}
    </div>
  )
}
