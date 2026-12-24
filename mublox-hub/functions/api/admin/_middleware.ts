import { isAdmin } from '../../../server/auth'
import type { Env } from '../../../server/env'
import { error } from '../../../server/http'

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const { request, env } = ctx
  // Tolak permintaan tulis lintas-origin (pertahanan tambahan terhadap CSRF).
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const origin = request.headers.get('Origin')
    if (origin && origin !== new URL(request.url).origin) return error(403, 'Origin ditolak.')
  }
  if (new URL(request.url).pathname === '/api/admin/login') return ctx.next()
  if (!(await isAdmin(request, env))) return error(401, 'Sesi tidak valid. Silakan login.')
  return ctx.next()
}
