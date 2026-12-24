import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

type Toast = { id: number; text: string; bad?: boolean }
const Ctx = createContext<(text: string, bad?: boolean) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)

  const push = useCallback((text: string, bad?: boolean) => {
    const id = ++nextId.current
    setToasts((t) => [...t.slice(-2), { id, text, bad }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000)
  }, [])

  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4" role="status">
        {toasts.map((t) => (
          <p key={t.id} className={`rounded-[10px] border bg-raised px-4 py-2.5 text-sm ${t.bad ? 'border-danger/60 text-danger' : 'border-lime/60 text-ink'}`}>
            {t.text}
          </p>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export const useToast = () => useContext(Ctx)
