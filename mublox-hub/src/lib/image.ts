const MAX_WIDTH = 1280

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85))

/** Kecilkan foto di browser supaya katalog ringan dan muat di database. */
export async function shrinkImage(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new Error('File ini tidak bisa dibaca sebagai foto. Pakai JPG, PNG, atau WebP.')
  const scale = Math.min(1, MAX_WIDTH / bitmap.width, MAX_WIDTH / bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Browser ini tidak bisa memproses foto.')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const webp = await toBlob(canvas, 'image/webp')
  if (webp?.type === 'image/webp') return webp
  // Safari tidak bisa menulis WebP. JPEG tanpa transparansi, jadi beri latar gelap.
  ctx.globalCompositeOperation = 'destination-over'
  ctx.fillStyle = '#0a0b0d'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const jpeg = await toBlob(canvas, 'image/jpeg')
  if (!jpeg) throw new Error('Foto gagal diproses.')
  return jpeg
}
