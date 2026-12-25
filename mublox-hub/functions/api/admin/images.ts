import type { Env } from '../../../server/env'
import { error, json } from '../../../server/http'
import { MAX_IMAGE_BYTES, saveImage, sniffImage } from '../../../server/images'
import { newUnlockCode } from '../../../server/items'

export const onRequestPost: PagesFunction<Env> = async ({ env, request }) => {
  if (Number(request.headers.get('Content-Length')) > MAX_IMAGE_BYTES) return error(413, 'Foto terlalu besar.')
  const data = await request.arrayBuffer()
  if (data.byteLength > MAX_IMAGE_BYTES) return error(413, 'Foto terlalu besar.')
  const mime = sniffImage(new Uint8Array(data))
  if (!mime) return error(400, 'File harus berupa foto JPG, PNG, atau WebP.')

  const id = newUnlockCode()
  await saveImage(env, id, mime, data)
  return json({ url: `/api/images/${id}` }, 201)
}
