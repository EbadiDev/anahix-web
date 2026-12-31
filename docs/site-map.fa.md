# نقشهٔ سایت و راهنمای آزمون آناهیکس

مرجع مسیرها [App.tsx](../src/App.tsx)، درخواست‌ها [api.ts](../src/services/api.ts) و سمت سرور `internal/handler/routes.go` و `docs/api.fa.md` هستند. مسیرهای API زیر پس از `/api/v1` می‌آیند. هر نمودار ترتیب کار را نشان می‌دهد. برای تغییر هر جریان، هم محل ثبت و هم محل نمایش نتیجه را بررسی کنید.

## ۱. ویترین و محتوای عمومی

```mermaid
flowchart RL
 Home["/"] --> Categories["/category/:slug"]
 Home --> Offers["/offers"]
 Home --> Best["/best-sellers"]
 Categories --> Product["/products/:slug"]
 Offers --> Product
 Best --> Product
 Home --> Product
 Product --> Cart["سبد و کنترل موجودی"]
 Home --> Blog["/blog"] --> Article["/blog/:slug"]
 Home --> Help["/help"] --> Guide["/help/:slug"]
 Home --> Numbers["/virtual-numbers"]
 Unknown["مسیر ناشناخته"] --> Missing["NotFoundPage"]
```

| مسئول | داده و کنترل | آزمون تحویل |
|---|---|---|
| ویترین و دسته | StorefrontPage و CategoryDetailPage از products، store/categories و banners استفاده می‌کنند. دستهٔ all همهٔ محصولات و discounts یا flash-sale پیشنهادها را نمایش می‌دهد. | دستهٔ فرزند، کالای غیرفعال، جست‌وجوی خالی، خطای شبکه و تلاش مجدد |
| قیمت و رتبه | OffersPage و BestSellersPage فهرست محصول را فیلتر و مرتب می‌کنند. | انقضای پیشنهاد، فروش صفر و تساوی رتبه را کنار قیمت سبد بسنجید. |
| جزئیات | ProductDetailPage از products/:slug و دادهٔ نظرات می‌خواند. ویرایش در مدیریت محصولات انجام می‌شود. | با محصول جدید و بدون محتوای نمونه شروع کنید. نام، تصویر، قیمت، راهنما، موجودی و ارتباط محصولات را تغییر دهید و در نشست مهمان بازخوانی کنید. جزئیات تأمین نباید عمومی شود. |
| محتوا | فهرست و جزئیات articles و help/guides با مدیریت content مرتبط‌اند. | پیش‌نویس، حذف، رأی، نظر و پیوند نامعتبر |
| راه‌اندازی | /setup به وضعیت init/status و مجوز راه‌اندازی وابسته است. | برگهٔ نصب روی فروشگاه فعال نباید امکان نصب دوباره بدهد. روی دامنهٔ اصلی فقط نمایش صفحه را بررسی کنید. |

## ۲. حساب و مالکیت

```mermaid
flowchart RL
 Guest["مهمان"] --> Login["فرم مشترک ورود"]
 Login --> Email["ایمیل و گذرواژه"]
 Login --> OTP["تأیید کد ورود"]
 Login --> Social["ورود اجتماعی تنظیم‌شده"]
 Email --> Me["auth/me"]
 OTP --> Me
 Social --> Me
 Me --> Profile["/profile"]
 Me --> Role{"دسترسی مدیریت"}
 Role -->|مجاز| Desk["/admin/dashboard"]
 Role -->|غیرمجاز| Home["ویترین"]
 Profile --> Link["تأیید موبایل در حساب فعلی"] --> Me
```

مرجع [UserProfilePage](../src/pages/UserProfilePage.tsx) است. آدرس هر تب `/profile?tab=...` است. مقدار نامعتبر به overview برمی‌گردد. برای هر تب، خروج از حساب، بارگذاری مجدد و تغییر حساب را آزمایش کنید.

| تب‌ها | مسئولیت و کنترل متقابل |
|---|---|
| overview، personal، security، settings | خلاصه، مشخصات، گذرواژه و ترجیحات. اتصال موبایل فقط در auth/me/phone و با حفظ شناسهٔ مشتری انجام شود. |
| orders، products | وضعیت سفارش و اقلام تحویل‌شده را با all-orders و queue مقایسه کنید. حساب دوم نباید به تحویل دسترسی پیدا کند. |
| numbers | دریافت و لغو شمارهٔ مجازی را مستقل از کد ورود حساب بررسی کنید. |
| wallet، loyalty، referral | wallet/ledger، loyalty/profile و referrals/stats. انتقال اعتبار و بازپرداخت نباید دوبار ثبت شوند. |
| favorites، reviews | فهرست علاقه‌مندی و auth/my-reviews. صلاحیت ثبت و نتیجهٔ تأیید نظر را کنترل کنید. |
| support، notifications | tickets و notifications. پاسخ مدیر، وضعیت خوانده‌شدن، پیوست و بستن تیکت را در هر دو پنل ببینید. |

## ۳. پرداخت، تحویل و پیگیری

```mermaid
flowchart RL
 Cart["CartDrawer"] --> Check["orders/check-stock و coupons/validate"]
 Check --> Order["POST orders"]
 Order --> Wallet["کیف پول"]
 Order --> Gateway["درگاه"] --> Callback["/payment/callback/payping"]
 Callback --> Verify["payments/verify/payping"]
 Verify --> Paid{"پرداخت تأیید شد؟"}
 Wallet --> Paid
 Paid -->|خیر| Track["/track و جزئیات سفارش"]
 Paid -->|بله| Route{"روش تحویل"}
 Route --> Vault["موجودی داخلی"]
 Route --> Manual["صف اپراتور"]
 Route --> Auto["خرید بیرونی با شناسهٔ یکتا"]
 Auto -->|خطا یا ابهام| Manual
 Auto -->|موفق| Track
 Manual --> Track
 Vault --> Track
```

مسئول سرور در `internal/logic/public/order_logic.go` مسیرهای CreateOrder و VerifyPayPingCallback را با هم بررسی کند. تست پذیرش شامل حساب ایمیلی بدون موبایل، سقف کوپن بر اساس مالک سفارش، تغییر شماره، رقابت بر سر آخرین موجودی، بازگشت تکراری درگاه و خطای تحویل است. پیش از تلاش مجدد برای سفارش مبهم، نتیجهٔ قبلی را با مرجع همان سفارش بررسی کنید. توکن پیگیری را در گزارش وارد نکنید.

```mermaid
flowchart RL
 S["virtual-numbers/services"] --> C["countries و catalog"]
 C --> T["انتخاب کشور و اپراتور"]
 T --> N["virtual-numbers/orders"]
 N --> Poll["خواندن وضعیت با شناسهٔ سفارش"]
 Poll --> F["دریافت کد و finish"]
 Poll --> Cancel["cancel و بررسی اعتبار"]
```

مسئول شمارهٔ مجازی باید تغییر قیمت بین انتخاب و خرید، اتمام موجودی، شمارش معکوس و لغو هم‌زمان با رسیدن کد را در محیط کنترل‌شده بیازماید.

## ۴. میز مدیریت

هر دو ورودی `/admin` و `/admin/login` به داشبورد هدایت می‌شوند. فهرست مجاز در [navigation.ts](../src/features/admin/navigation.ts) و نگاشت به نماها در [AdminDashboardPage](../src/pages/admin/AdminDashboardPage.tsx) است. تب‌ها با پارامتر tab باز می‌شوند. مجوز هر عملیات باید در سرور هم بررسی شود.

```mermaid
flowchart RL
 Desk["داشبورد"] --> Reports["تحلیل و تقویم"]
 Desk --> Publish["محتوا و تبلیغات"] --> Site["ویترین"]
 Desk --> Supply["تنظیمات تأمین"] --> Read["دریافت و بررسی قیمت"]
 Read --> Bind["ورود یا اتصال انتخابی"] --> Inventory["محصولات و انبار"] --> Site
 Desk --> Queue["صف و سفارش‌ها"] --> Profile["پروفایل مشتری"]
 Desk --> Customers["مشتریان و پشتیبانی"] --> Profile
 Desk --> Config["تنظیمات و مجوزها"] --> Audit["گزارش اقدامات"]
```

| شناسه‌های تب | مسئولیت و آزمون |
|---|---|
| bi-analytics، calendar | نمای پیش‌فرض و تقویم. گزارش بدون داده را از خطای دریافت جدا کنید. |
| banners، announcements، content | انتشار، ترتیب، زمان نمایش و پیوند به صفحات عمومی |
| coupons، loyalty-tiers | اعتبار زمانی، سقف مصرف و تطبیق با سبد و پروفایل |
| products، delivery | مدیریت محصول، انبار، دسته و کاتالوگ. تنظیمات، تست اتصال، دریافت فهرست و واردکردن محصول چهار عملیات جدا هستند. دریافت فهرست به‌تنهایی نباید محصول منتشر کند. |
| queue، all-orders، virtual-numbers | صف دستی، تاریخچه، بررسی پرداخت و شماره‌ها. آزمون با سفارش آزمایشی و ثبت تغییر وضعیت |
| users، support، tickets، reviews | مدیریت مشتری، تیکت و نظر. support و tickets به یک نمای مشترک می‌رسند. |
| settings، settings-branding، settings-menus | هویت، سئو و منو. صحت مسیرهای عمومی پس از تغییر |
| settings-apikeys، settings-auth | تنظیم دسترسی و ورود. آزمون با نقش فاقد مجوز و بدون درج اطلاعات محرمانه در خروجی |
| billing، settings-billing، system، settings-gateways | صورتحساب و درگاه‌ها. system مستقیماً نمای درگاه‌ها را باز می‌کند. |
| sms-gateway، settings-sms | یک نمای مشترک. طبق درخواست کاربر خارج از دامنهٔ تغییر و آزمون این نوبت است. |
| audit-logs، settings-audit | گزارش عملیات، فیلتر زمانی و کنترل دسترسی |

## ۵. نقشهٔ سرور و شواهد بررسی

```mermaid
flowchart RL
 Client["صفحه و services/api.ts"] --> Router["Gin و میان‌افزارها"]
 Router --> Handler["handler و types"]
 Handler --> Logic["logic با ServiceContext"]
 Logic --> Model["model و GORM"]
 Logic --> Adapter["ارتباط بیرونی از سرور"]
 Logic --> Result["نتیجه و خطای استاندارد"] --> Client
```

- مسئول API تغییر ورودی را از DTO تا منطق و پاسخ پیگیری کند. برای داده‌های حساس قبل از انتشار، پاسخ خام عمومی را جدا از نمایش مرورگر بازبینی کند.
- بازبینی دامنهٔ اصلی با GET بدون نشست، چهار کالای عمومی و برای هر چهار شناسه، پاسخ جزئیات با code برابر ۲۰۰ و صفحهٔ محصول با HTTP ۲۰۰ نشان داد. مسیرهای دستهٔ all و discounts نیز باز شدند. محتوای خصوصی یا سفارش واقعی در این آزمون بررسی نشد.
- مسیر ساختگی نیز مانند صفحهٔ اصلی HTTP ۲۰۰ و بدنهٔ ۴۰۵۵‌کاراکتری داشت. در این استقرار، بازگشت پوستهٔ برنامه به‌تنهایی صحت محتوای صفحه یا وضعیت ۴۰۴ را اثبات نمی‌کند. برای آزمون سئو، وضعیت HTTP و متن رندرشده را جدا ثبت کنید.
- در بازبینی اولیه، CategoryDetailPage خطای فهرست دسته‌ها را به آرایهٔ خالی تبدیل می‌کرد و برای دستهٔ ناشناخته عنوان جایگزین می‌ساخت. آزمون بازگشت خطا باید دستهٔ معتبر بدون کالا، دستهٔ نامعتبر و قطع API دسته‌ها را جداگانه پوشش دهد.
- اجرای محلی [browser.mjs](../tests/browser.mjs) در Chrome با Vite روی پورت ۳۰۴۳ و دادهٔ کنترل‌شده، ۱۸ مسیر در عرض‌های ۳۲۰، ۳۶۰، ۳۹۰، ۴۳۰، ۷۶۸، ۱۰۲۴، ۱۳۶۶، ۱۴۴۰ و ۱۹۲۰ را بدون خطای آزمون گذراند. آزمون شامل خطای کاتالوگ، تلاش مجدد و دسترسی مهمان بود. برای تکرار، Vite را روی ۳۰۰۱ اجرا کنید و از پوشهٔ client دستور `bun run node tests/browser.mjs` را بزنید.
- پس از تغییر مسیر، تب یا مجوز، جدول مربوط، [راهنمای آزمون‌ها](../tests/README.md) و فهرست مسیرهای سرور را تطبیق دهید. برای هر گزارش، محیط، نقش، مسیر، انتظار و نتیجهٔ واقعی را بنویسید.
