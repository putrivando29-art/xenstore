import { AlertTriangle, Check, Info, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useUIStore, type ToastTone } from '../../store/uiStore'

const ICON: Record<ToastTone, React.ReactNode> = {
  success: <Check className="size-4" strokeWidth={3} />,
  info: <Info className="size-4" strokeWidth={2.5} />,
  error: <AlertTriangle className="size-4" strokeWidth={2.5} />,
}
const ICON_STYLE: Record<ToastTone, string> = {
  success: 'bg-lime text-carbon',
  info: 'bg-hover text-ink',
  error: 'bg-danger/15 text-danger',
}

export function Toaster() {
  const toasts = useUIStore((s) => s.toasts)
  const dismiss = useUIStore((s) => s.dismissToast)

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex flex-col items-center gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:bottom-0 sm:top-auto sm:flex-col-reverse sm:items-start sm:px-6 sm:pb-6 sm:pt-0"
      aria-live="polite"
      role="status"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 500, damping: 34 }}
            className="pointer-events-auto flex w-full max-w-[360px] items-start gap-3 rounded-card border border-line bg-charcoal p-3 shadow-[0_16px_32px_-16px_rgb(0_0_0/0.8)]"
          >
            <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-md ${ICON_STYLE[t.tone]}`}>{ICON[t.tone]}</span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-semibold text-ink">{t.title}</p>
              {t.body && <p className="mt-0.5 text-[13px] leading-snug text-muted">{t.body}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="-mr-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-md text-muted hover:bg-hover hover:text-ink"
              aria-label="Tutup notifikasi"
            >
              <X className="size-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
