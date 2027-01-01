export interface UploadProgressItem {
  id: string
  fileName: string
  percent: number
  status: 'uploading' | 'done' | 'error'
  error?: string
}

type Listener = (items: UploadProgressItem[]) => void

let items: UploadProgressItem[] = []
const listeners = new Set<Listener>()
const removalTimers = new Map<string, ReturnType<typeof setTimeout>>()

function emit() {
  const snapshot = [...items]
  for (const listener of listeners) listener(snapshot)
}

export function subscribeUploadProgress(listener: Listener): () => void {
  listeners.add(listener)
  listener([...items])
  return () => {
    listeners.delete(listener)
  }
}

export function startUpload(fileName: string): string {
  const id = Math.random().toString(36).slice(2, 10)
  items = [...items, { id, fileName, percent: 0, status: 'uploading' }]
  emit()
  return id
}

export function updateUpload(id: string, percent: number) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  items = items.map((item) =>
    item.id === id ? { ...item, percent: clamped } : item,
  )
  emit()
}

export function finishUpload(id: string, opts?: { error?: string }) {
  const hasError = Boolean(opts?.error)
  items = items.map((item) =>
    item.id === id
      ? {
          ...item,
          status: hasError ? 'error' : 'done',
          percent: hasError ? item.percent : 100,
          error: opts?.error,
        }
      : item,
  )
  emit()

  const delay = hasError ? 6000 : 1200
  const timer = setTimeout(() => {
    removalTimers.delete(id)
    items = items.filter((item) => item.id !== id)
    emit()
  }, delay)
  removalTimers.set(id, timer)
}
