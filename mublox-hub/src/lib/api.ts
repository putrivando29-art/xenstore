export class ApiError extends Error {
  status: number
  data: Record<string, unknown>
  constructor(status: number, data: Record<string, unknown>) {
    super(typeof data.error === 'string' ? data.error : `Permintaan gagal (${status}).`)
    this.status = status
    this.data = data
  }
}

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const raw = body instanceof Blob
  const res = await fetch(path, {
    method,
    headers: body === undefined || raw ? undefined : { 'Content-Type': 'application/json' },
    body: raw ? body : body === undefined ? undefined : JSON.stringify(body),
    credentials: 'same-origin',
  })
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
  if (!res.ok) throw new ApiError(res.status, data)
  return data as T
}

const inflight = new Map<string, Promise<unknown>>()

/** GET yang digabung bila sedang berjalan, agar views/unlock tidak terhitung dua kali. */
export function getOnce<T>(path: string): Promise<T> {
  let p = inflight.get(path) as Promise<T> | undefined
  if (!p) {
    p = api<T>(path).finally(() => inflight.delete(path))
    inflight.set(path, p)
  }
  return p
}
