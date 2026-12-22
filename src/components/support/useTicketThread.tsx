import { useCallback, useEffect, useRef, useState } from 'react'
import { useDialogFocus } from '../../lib/useDialogFocus'
import { apiService } from '../../services/api'
import type { TicketDetailResponse } from '../../types'
import { ConfirmModal } from '../vibefarsi/ConfirmModal'
export function useTicketThread(activeId: string | null, admin: boolean) {
  const [ticketDetail, setTicketDetail] = useState<TicketDetailResponse | null>(
    null,
  )
  const [loadingDetail, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [discard, setDiscard] = useState(false)
  const generation = useRef(0)
  const current = useRef<string | null>(null)
  const dialogRef = useDialogFocus(!!activeId && !!ticketDetail)
  const load = useCallback(
    async (id: string, quiet = false) => {
      if (id !== current.current) return
      const next = ++generation.current
      if (!quiet) setLoading(true)
      try {
        const data = admin
          ? await apiService.getAdminTicketDetail(id)
          : await apiService.getTicketDetail(id)
        if (next !== generation.current) return
        if (data?.ticket?.id !== id || !Array.isArray(data.messages))
          throw new Error()
        setTicketDetail(data)
        setFailed(false)
      } catch {
        if (next === generation.current) setFailed(true)
      } finally {
        if (next === generation.current) setLoading(false)
      }
    },
    [admin],
  )
  useEffect(() => {
    current.current = activeId
    setFailed(false)
    setTicketDetail(null)
    setDiscard(false)
    if (!activeId) return
    load(activeId)
    const timer = setInterval(() => load(activeId, true), admin ? 10000 : 12000)
    return () => {
      current.current = null
      generation.current++
      clearInterval(timer)
    }
  }, [activeId, load, admin])
  return {
    ticketDetail,
    loadingDetail,
    load,
    dialogRef,
    close: (dirty: boolean, done: () => void) =>
      dirty ? setDiscard(true) : done(),
    prompts: (done: () => void) =>
      activeId && (
        <>
          {(!ticketDetail || failed) && (
            <div
              role="status"
              className="flex flex-wrap gap-3 items-center border rounded-control p-3 text-xs bg-card"
            >
              {failed ? 'دریافت گفت‌وگو انجام نشد.' : 'در حال دریافت گفت‌وگو…'}
              {failed && (
                <button
                  type="button"
                  className="p-2 underline"
                  onClick={() => load(activeId)}
                >
                  تلاش دوباره
                </button>
              )}
              {!ticketDetail && (
                <button type="button" className="p-2 underline" onClick={done}>
                  انصراف
                </button>
              )}
            </div>
          )}
          <ConfirmModal
            isOpen={discard}
            title="پاسخ ارسال نشده است"
            description="اگر گفت‌وگو را ببندید، متن و پیوست‌های ارسال‌نشده پاک می‌شوند."
            confirmText="حذف و بستن"
            cancelText="ادامهٔ نوشتن"
            onConfirm={done}
            onClose={() => setDiscard(false)}
          />
        </>
      ),
  }
}
