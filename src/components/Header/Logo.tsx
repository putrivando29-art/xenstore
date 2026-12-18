import { storeConfig } from '../../config/storeConfig'

export function Logo({ withSeller = false }: { withSeller?: boolean }) {
  return (
    <a href="#top" className="group flex min-w-0 items-center gap-2.5" aria-label={`${storeConfig.storeName}, ke atas`}>
      <img
        src={storeConfig.logo}
        alt=""
        width={36}
        height={36}
        className="size-9 shrink-0 transition-transform duration-300 group-hover:rotate-[-12deg]"
      />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="font-display text-[17px] font-bold tracking-[0.02em] text-ink sm:text-lg">{storeConfig.storeName}</span>
        {withSeller && storeConfig.sellerName !== storeConfig.storeName && (
          <span className="mt-1 truncate text-xs text-muted">
            by <span className="text-ink/80">{storeConfig.sellerName}</span>
          </span>
        )}
      </span>
    </a>
  )
}
