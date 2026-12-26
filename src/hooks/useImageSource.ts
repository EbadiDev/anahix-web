import { useState } from 'react'

// Hide only the resource that failed. A new logo or avatar can load immediately.
export function useImageSource(url?: string | null) {
  const [failed, setFailed] = useState<string>()
  if (!url || url === failed) return null
  return { src: url, onError: () => setFailed(url) }
}
