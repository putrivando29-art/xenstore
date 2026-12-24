import { clearSessionCookie } from '../../../server/auth'
import { json } from '../../../server/http'

export const onRequestPost: PagesFunction = async () => json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie() })
