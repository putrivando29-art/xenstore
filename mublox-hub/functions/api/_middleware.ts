import { error } from '../../server/http'
import type { Env } from '../../server/env'

export const onRequest: PagesFunction<Env> = async (ctx) => {
  try {
    return await ctx.next()
  } catch (err) {
    console.error(err)
    return error(500, 'Terjadi kesalahan di server.')
  }
}
