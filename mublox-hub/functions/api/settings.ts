import type { Env } from '../../server/env'
import { json } from '../../server/http'
import { getSettings } from '../../server/settings'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { brand_name, discord_url } = await getSettings(env.DB)
  return json({ brand_name, discord_url })
}
