import { requirements, timing } from '../lib/delivery'
import type { Product, ProductPlan } from '../types'
import { formatToman, toPersianDigits } from '../utils/formatters'
export function BuyingGuide({
  product,
  selected,
  onSelect,
}: {
  product: Product
  selected: ProductPlan | null | undefined
  onSelect: (p: ProductPlan) => void
}) {
  return (
    <section
      aria-label="راهنمای انتخاب"
      className="space-y-3 rounded-surface bg-card border p-4 text-xs leading-6"
    >
      <h2 className="font-bold text-sm">پیش از خرید</h2>
      <p>اطلاعات موردنیاز کاربر — {requirements(product)}</p>
      <details>
        <summary className="cursor-pointer font-bold">
          کدام روش تحویل مناسب من است؟
        </summary>
        <dl className="mt-2 space-y-2 text-muted-foreground">
          {[
            [
              'اکانت آماده',
              'مشخصات ورود حساب را می‌گیرید. اختصاصی بودن را در شرایط محصول بررسی کنید.',
            ],
            ['ارتقای حساب شخصی', 'اشتراک روی حساب فعلی شما فعال می‌شود.'],
            [
              'لینک تبدیل حساب',
              'لینک را روی حساب موردنظر باز می‌کنید و مراحل تبدیل به پلن خریداری‌شده را ادامه می‌دهید.',
            ],
            [
              'دعوت به خانواده',
              'دعوت را می‌پذیرید و عضو گروه می‌شوید. محدودیت‌های عضویت را بررسی کنید.',
            ],
            ['لایسنس', 'کد را در بخش فعال‌سازی سرویس وارد می‌کنید.'],
          ].map(([name, description]) => (
            <div key={name}>
              <dt className="font-bold text-foreground">{name}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </details>
      {product.plans && product.plans.length > 1 && (
        <>
          <h3 className="font-bold">مقایسهٔ پلن‌ها</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-start whitespace-nowrap plan-comparison">
              <thead>
                <tr>
                  {[
                    'پلن',
                    'دوره',
                    'مبلغ (تومان)',
                    'هر ۳۰ روز (تقریبی)',
                    'تحویل',
                  ].map((t) => (
                    <th className="p-2 text-start bg-muted" key={t}>
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {product.plans.map((plan) => (
                  <tr
                    key={plan.id}
                    data-selected={selected?.id === plan.id}
                    className="border-t"
                  >
                    <td>
                      <button
                        type="button"
                        className="rounded-control p-2 border aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                        aria-pressed={selected?.id === plan.id}
                        onClick={() => onSelect(plan)}
                      >
                        {plan.title}
                      </button>
                    </td>
                    <td className="p-2" data-label="دوره">
                      {plan.duration_text ||
                        (plan.duration_days > 0
                          ? `${toPersianDigits(plan.duration_days)} روز`
                          : '—')}
                    </td>
                    <td className="p-2" data-label="مبلغ (تومان)">
                      {formatToman(plan.price_toman)}
                    </td>
                    <td className="p-2" data-label="هر ۳۰ روز (تقریبی)">
                      {plan.duration_days > 0
                        ? formatToman(
                            Math.round(
                              (plan.price_toman * 30) / plan.duration_days,
                            ),
                          )
                        : '—'}
                    </td>
                    <td className="p-2" data-label="تحویل">
                      {timing(product, plan)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selected?.features?.length ? (
            <ul className="list-disc ps-4">
              {selected.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </section>
  )
}
