import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { LoadingState } from '../components/vibefarsi/LoadingState'
import { apiService, normalizeOrderDetail } from '../services/api'
import type { Order } from '../types'

interface PaymentCallbackPageProps {
  onOrderUpdated?: (order: Order) => void
}

export const PaymentCallbackPage: React.FC<PaymentCallbackPageProps> = ({
  onOrderUpdated,
}) => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const callback = useRef(onOrderUpdated)
  useEffect(() => {
    callback.current = onOrderUpdated
  }, [onOrderUpdated])
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let active = true
    setError(null)
    const code =
      searchParams.get('paymentCode') || searchParams.get('code') || ''
    const refid =
      searchParams.get('paymentRefId') || searchParams.get('refid') || ''
    const clientrefid =
      searchParams.get('clientRefId') ||
      searchParams.get('clientrefid') ||
      searchParams.get('order_no') ||
      ''
    const status = searchParams.get('status') || ''
    const amount = searchParams.get('amount') || ''

    const verify = async () => {
      try {
        const token =
          apiService
            .getCustomerOrders()
            .find((item) => item.order_no === clientrefid)?.token ||
          searchParams.get('token')
        if (!clientrefid || !token) {
          setError(
            'اطلاعات بازگشت از بانک کامل نیست. از بخش پیگیری سفارش وضعیت پرداخت را بررسی کنید.',
          )
          return
        }
        const query = new URLSearchParams()
        if (code) {
          query.set('code', code)
          query.set('paymentCode', code)
        }
        if (refid) {
          query.set('refid', refid)
          query.set('paymentRefId', refid)
        }
        if (clientrefid) {
          query.set('clientrefid', clientrefid)
          query.set('clientRefId', clientrefid)
        }
        if (status) query.set('status', status)
        if (amount) query.set('amount', amount)

        const res = await fetch(
          `/api/v1/payments/verify/payping?${query.toString()}&format=json`,
          {
            headers: { Accept: 'application/json', 'X-Order-Token': token },
            referrerPolicy: 'no-referrer',
            cache: 'no-store',
          },
        )
        const json = await res.json()
        if (!active) return
        if (res.status === 202 && json.code === 202) {
          navigate(
            `/track?order_no=${encodeURIComponent(clientrefid || searchParams.get('order_no') || '')}&payment_status=pending`,
            { replace: true },
          )
          return
        }
        if (res.ok && json.code === 200 && json.data?.order_number) {
          const previous = apiService
            .getCustomerOrders()
            .find((item) => item.order_no === json.data.order_number)
          const order = normalizeOrderDetail(json.data, previous?.token)
          apiService.saveCustomerOrder(order)
          callback.current?.(order)
          navigate(
            `/track?order_no=${encodeURIComponent(json.data.order_number)}&payment_status=success`,
            { replace: true },
          )
          return
        }

        const orderNo = clientrefid || json.data?.order_number || ''
        navigate(
          `/track?order_no=${encodeURIComponent(orderNo)}&payment_status=failed&msg=${encodeURIComponent(json.msg || 'پرداخت از طریق درگاه بانکی تایید نشد')}`,
          { replace: true },
        )
      } catch (err: any) {
        if (active)
          setError(err.message || 'خطا در ارتباط با سرور تایید پرداخت')
      }
    }

    const timer = setTimeout(verify, 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [searchParams, navigate, attempt])

  return (
    <div
      className="min-h-screen bg-background text-foreground flex items-center justify-center font-sans p-4"
      dir="rtl"
    >
      <div className="max-w-md w-full p-8 rounded-surface border border-border/80 bg-card shadow-surface text-center space-y-4">
        {error ? (
          <div className="space-y-3">
            <span className="text-sm font-bold text-rose-500 block">
              خطا در فرآیند تایید پرداخت
            </span>
            <p role="alert" className="text-xs text-muted-foreground">
              {error}
            </p>
            <button
              type="button"
              onClick={() => retry((v) => v + 1)}
              className="rounded-control bg-primary text-primary-foreground h-11 px-5 text-sm"
            >
              تلاش دوباره
            </button>
          </div>
        ) : (
          <LoadingState
            message="در حال اعتبارسنجی و تایید تراکنش بانکی..."
            subMessage="لطفاً شکیبا باشید، در حال اتصال به شبکه شاپرک و صدور لایسنس"
          />
        )}
      </div>
    </div>
  )
}
