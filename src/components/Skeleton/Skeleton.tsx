export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`shimmer rounded-md ${className}`} aria-hidden="true" />
}

export function ProductCardSkeleton({ variant }: { variant: 'gamepass' | 'item' }) {
  return (
    <div className="flex h-full flex-col rounded-card border border-line bg-charcoal p-2.5" aria-hidden="true">
      <SkeletonBlock className={`w-full rounded-[10px] ${variant === 'gamepass' ? 'aspect-[4/5]' : 'aspect-square'}`} />
      <div className="flex flex-1 flex-col gap-2 px-1 pb-1 pt-3">
        <SkeletonBlock className="h-4 w-3/4" />
        {variant === 'item' && <SkeletonBlock className="h-3 w-1/2" />}
        <SkeletonBlock className="mt-1 h-5 w-1/2" />
        <SkeletonBlock className="mt-auto h-10 w-full rounded-ctl" />
      </div>
    </div>
  )
}
