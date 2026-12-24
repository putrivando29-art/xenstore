import { useEffect, useState } from 'react'
import { ApiError, getOnce } from './api'

export function useApi<T>(path: string) {
  const [state, setState] = useState<{ path: string; data?: T; error?: ApiError }>({ path })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    setState({ path })
    getOnce<T>(path).then(
      (data) => alive && setState({ path, data }),
      (e: unknown) => alive && setState({ path, error: e instanceof ApiError ? e : new ApiError(0, { error: 'Koneksi gagal.' }) }),
    )
    return () => {
      alive = false
    }
  }, [path, attempt])

  const current = state.path === path ? state : { path }
  return { data: current.data, error: current.error, retry: () => setAttempt((n) => n + 1) }
}
