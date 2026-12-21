export const imageSizes = {
  product: [1200, 720],
  icon: [256, 256],
  banner: [1500, 900],
  article: [1200, 630],
} as const
type Kind = keyof typeof imageSizes
export function fit(width: number, height: number, kind: Kind) {
  const [w, h] = imageSizes[kind]
  const scale = Math.min(1, w / width, h / height)
  return [
    Math.max(1, Math.round(width * scale)),
    Math.max(1, Math.round(height * scale)),
  ]
}
// Keep animation, vectors and transparency intact. The upload service accepts WebP.
export async function prepareImage(file: File, kind: Kind): Promise<File> {
  if (
    !['image/jpeg', 'image/png'].includes(file.type) ||
    typeof createImageBitmap !== 'function'
  )
    return file
  if (
    file.type === 'image/png' &&
    (await file.slice(0, 4096).text()).includes('acTL')
  )
    return file
  const bitmap = await createImageBitmap(file)
  try {
    const [w, h] = fit(bitmap.width, bitmap.height, kind)
    if (w === bitmap.width && h === bitmap.height) return file
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, w, h)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.9),
    )
    if (blob?.type !== 'image/webp') return file
    return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.webp`, {
      type: blob.type,
    })
  } finally {
    bitmap.close()
  }
}
