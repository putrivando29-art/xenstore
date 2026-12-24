import type { Env } from './env'
import { readCookie } from './http'

const SESSION_COOKIE = 'mh_session'
const SESSION_TTL = 60 * 60 * 8
const GATE_TTL = 60 * 10

const encoder = new TextEncoder()

async function hmac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message))
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('')
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** Mengganti ADMIN_PASSWORD otomatis membatalkan semua sesi lama. */
const secretFor = (env: Env) => `${env.SESSION_SECRET ?? ''}:${env.ADMIN_PASSWORD ?? ''}`

async function sign(env: Env, scope: string, ttl: number): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + ttl
  return `${exp}.${await hmac(secretFor(env), `${scope}:${exp}`)}`
}

async function verify(env: Env, scope: string, token: string | null): Promise<boolean> {
  if (!token || !env.ADMIN_PASSWORD) return false
  const [exp, sig] = token.split('.')
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false
  return safeEqual(sig, await hmac(secretFor(env), `${scope}:${exp}`))
}

export async function checkPassword(env: Env, password: string): Promise<boolean> {
  if (!env.ADMIN_PASSWORD) return false
  // Bandingkan hash agar panjang password tidak bocor lewat waktu respons.
  const key = secretFor(env)
  return safeEqual(await hmac(key, password), await hmac(key, env.ADMIN_PASSWORD))
}

const cookie = (name: string, value: string, maxAge: number, path: string) =>
  `${name}=${value}; Path=${path}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`

export const createSessionCookie = async (env: Env) =>
  cookie(SESSION_COOKIE, await sign(env, 'admin', SESSION_TTL), SESSION_TTL, '/')

export const clearSessionCookie = () => cookie(SESSION_COOKIE, '', 0, '/')

export const isAdmin = (request: Request, env: Env) => verify(env, 'admin', readCookie(request, SESSION_COOKIE))

/** Cookie pendek bukti bahwa halaman /c/:code dibuka dari domain ad-link. */
export const createGateCookie = async (env: Env, code: string) =>
  cookie(`mh_gate_${code}`, await sign(env, `gate:${code}`, GATE_TTL), GATE_TTL, '/api/unlock')

export const hasGate = (request: Request, env: Env, code: string) =>
  verify(env, `gate:${code}`, readCookie(request, `mh_gate_${code}`))
