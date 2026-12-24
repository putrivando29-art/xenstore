import { checkPassword, createSessionCookie } from '../../../server/auth'
import type { Env } from '../../../server/env'
import { error, json } from '../../../server/http'

const MAX_ATTEMPTS = 8
const WINDOW_SECONDS = 15 * 60

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.ADMIN_PASSWORD) return error(500, 'ADMIN_PASSWORD belum diatur di environment Cloudflare.')

  const ip = request.headers.get('CF-Connecting-IP') ?? 'local'
  const now = Math.floor(Date.now() / 1000)
  const attempt = await env.DB.prepare('SELECT count, reset_at FROM login_attempts WHERE ip = ?')
    .bind(ip)
    .first<{ count: number; reset_at: number }>()
  if (attempt && attempt.reset_at > now && attempt.count >= MAX_ATTEMPTS) {
    return error(429, 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.')
  }

  const body = (await request.json().catch(() => null)) as { password?: unknown } | null
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!(await checkPassword(env, password))) {
    await env.DB.prepare(
      `INSERT INTO login_attempts (ip, count, reset_at) VALUES (?1, 1, ?2)
       ON CONFLICT(ip) DO UPDATE SET
         count = CASE WHEN reset_at <= ?3 THEN 1 ELSE count + 1 END,
         reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END`,
    )
      .bind(ip, now + WINDOW_SECONDS, now)
      .run()
    return error(401, 'Password salah.')
  }

  await env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run()
  return json({ ok: true }, 200, { 'Set-Cookie': await createSessionCookie(env) })
}
