import { useState } from 'react'
import { ImageOff } from 'lucide-react'

type Props = { src: string; alt: string; aspect: string; dimmed?: boolean }

/** Gambar produk dengan shimmer sampai termuat dan fallback bila gagal. */
export function ProductImage({ src, alt, aspect, dimmed }: Props) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading')

  return (
    <div className={`relative overflow-hidden rounded-[10px] bg-sunken ${aspect}`}>
      {state === 'loading' && <div className="shimmer absolute inset-0" aria-hidden="true" />}
      {state === 'error' ? (
        <div className="absolute inset-0 grid place-items-center text-muted">
          <ImageOff className="size-6" aria-hidden="true" />
          <span className="sr-only">Gambar tidak tersedia</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          ref={(el) => {
            // Gambar dari cache bisa sudah complete sebelum onLoad terpasang.
            if (el?.complete && el.naturalWidth > 0 && state === 'loading') setState('loaded')
          }}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
          className={`absolute inset-0 size-full select-none object-contain p-1.5 transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.05] ${
            state === 'loaded' ? 'opacity-100' : 'opacity-0'
          } ${dimmed ? 'grayscale-[0.7] brightness-75' : ''}`}
        />
      )}
    </div>
  )
}
