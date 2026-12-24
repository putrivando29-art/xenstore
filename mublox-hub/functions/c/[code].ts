import { createGateCookie } from '../../server/auth'
import type { Env } from '../../server/env'
import { getSettings, referrerAllowed } from '../../server/settings'

/**
 * Menyajikan SPA untuk /c/:code dengan meta noindex di HTML asli, dan
 * memberi cookie "gate" bila pengunjung datang dari domain ad-link.
 */
export const onRequestGet: PagesFunction<Env, 'code'> = async ({ env, params, request }) => {
  const code = String(params.code)
  const asset = await env.ASSETS.fetch(new URL('/', request.url))
  const page = new HTMLRewriter()
    .on('head', {
      element(head) {
        head.append('<meta name="robots" content="noindex, nofollow">', { html: true })
      },
    })
    .transform(asset)

  const headers = new Headers(page.headers)
  headers.set('X-Robots-Tag', 'noindex, nofollow')
  headers.set('Cache-Control', 'no-store')

  if (/^[a-z0-9]{6,32}$/.test(code)) {
    const { allowed_referrers } = await getSettings(env.DB)
    if (referrerAllowed(request.headers.get('Referer'), allowed_referrers)) {
      headers.append('Set-Cookie', await createGateCookie(env, code))
    }
  }
  return new Response(page.body, { status: 200, headers })
}
