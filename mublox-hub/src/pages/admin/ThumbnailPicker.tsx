import { ImagePlus, Trash2 } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { Thumbnail } from '../../components/ui'

type Props = {
  src: string
  onPick: (file: File) => void
  onRemove: () => void
}

export default function ThumbnailPicker({ src, onPick, onRemove }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    const file = e.dataTransfer.files[0]
    if (file) onPick(file)
  }

  return (
    <div className="sm:col-span-2" onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <span className="label">Foto thumbnail</span>
      <input ref={input} type="file" accept="image/*" className="hidden" aria-label="File foto thumbnail"
        onChange={(e) => { const file = e.target.files?.[0]; if (file) onPick(file); e.target.value = '' }} />
      {src ? (
        <div className={`max-w-sm overflow-hidden rounded-xl border ${over ? 'border-lime' : 'border-line'}`}>
          <Thumbnail key={src} src={src} alt="Pratinjau thumbnail" />
          <div className="flex flex-wrap gap-2 p-3">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => input.current?.click()}><ImagePlus className="size-3.5" /> Ganti foto</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onRemove}><Trash2 className="size-3.5" /> Hapus foto</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => input.current?.click()}
          className={`flex w-full flex-col items-center gap-2 rounded-xl border border-dashed bg-canvas px-4 py-8 text-center hover:border-lime ${over ? 'border-lime' : 'border-line'}`}>
          <ImagePlus className="size-6 text-lime" />
          <span className="font-semibold">Pilih foto</span>
          <span className="text-sm text-muted">Atau seret foto ke sini. JPG, PNG, WebP. Paling pas ukuran 16:9.</span>
        </button>
      )}
    </div>
  )
}
