# گزارش اجرای Navy Liquid Glass

> گزارش تاریخی طراحی است. نمونهٔ عمومی چند تأمین‌کننده از نسخهٔ جاری حذف شده است. [وضعیت جاری](provider-privacy.fa.md)

## معماری و ظاهر

در نسخهٔ 0b8d4a6 تیترهای مدیریت و حساب، آیکون و فاصله‌های متفاوتی داشتند و شیشهٔ مستقل بیشتر در هدر دیده می‌شد. در 06c1a8f قواعد عنوان، فاصله، کادر و شعاع به [مقیاس مشترک](../src/styles/components/workspace.css) منتقل شدند. پالت [Navy](../src/styles/themes/navy.css) و نقش‌های [متریال](../src/styles/themes/liquid-glass.css) از هم مستقل‌اند. بازتاب بیضی، خط مایل و سایهٔ تماس از تفکیک زمینه، ته‌رنگ و لبه در [Telegram iOS](https://github.com/TelegramMessenger/Telegram-iOS/blob/4334a025cfdfcbf10ed5d98d5f07914797e7c19f/submodules/TelegramUI/Components/GlassBackgroundComponent/Sources/GlassBackgroundComponent.swift) الهام گرفته‌اند. CSS نور و عمق را تقریب می‌زند و شکست فیزیکی بومی iOS ندارد. افکت اسکریپت یا وابستگی تازه نمی‌خواهد.

| نقش | پوشش روشن | پوشش تیره | محوشدگی |
|---|---|---|---|
| ناوبری اصلی | ۷۴٪ | ۷۹٪ | ۲۰px |
| عنوان پنل | ۸۷٪ | ۸۷٪ | ۱۴px |
| نوار شناور | ۸۸٪ | ۸۸٪ | ۱۴px |
| کارت شیشه‌ای مستقل | ۹۵٪ | ۹۵٪ | صفر |
| حساب، اعلان، کادر سبد، فرم و متن محافظت‌شده | ۱۰۰٪ | ۱۰۰٪ | صفر |
| پردهٔ پشت پنجره | متغیر veil | متغیر veil | ۶px |

رنگ متن ثانویهٔ لنز روشن #304257 و تیره #d2deed است. [جدول توکن و شرایط جایگزین](liquid-glass-system.fa.md) شامل کاهش شفافیت و forced colors است. مقیاس پایه از موبایل شروع می‌شود. در عرض ۶۴۰ به بالا پدینگ عنوان از ۱۲ به ۲۰، فاصله از ۱۲ به ۱۶، فونت از ۱۷ به ۲۰ و آیکون از ۴۰ به ۴۴ پیکسل تغییر می‌کند.

## روش بازبینی

Taste Skill برای تراکم، حذف تزئین اضافی و ریتم کارت‌ها، Frontend Design برای هویت نور و مرز سطح، Web Design Guidelines برای فوکوس و خوانایی و Awesome Design برای انتخاب الگوی مناسب بین کارت و پنل به کار رفتند. منابع در [سند شیشه](liquid-glass-system.fa.md) و نقشهٔ کاربرد در [فهرست وایب‌فارسی](vibefarsi-catalog.fa.md) آمده‌اند. مرور با Chrome DevTools MCP و Playwright در Chromium انجام شد. MCP مستقیم وایب‌فارسی متصل نبود.

## شواهد قبل و بعد

ثبت با دادهٔ آزمایشی یکسان در عرض ۳۹۰ برای پنل‌ها و ۷۱۲ برای شمارهٔ مجازی انجام شد.

| صحنه | قبل | بعد |
|---|---|---|
| مدیریت روشن | [قبل](qa/optics/before-گزارش-فروش-light.jpg) | [بعد](qa/optics/after-گزارش-فروش-light.jpg) |
| مدیریت تیره | [قبل](qa/optics/before-گزارش-فروش-dark.jpg) | [بعد](qa/optics/after-گزارش-فروش-dark.jpg) |
| حساب روشن | [قبل](qa/optics/before-overview-light.jpg) | [بعد](qa/optics/after-overview-light.jpg) |
| حساب تیره | [قبل](qa/optics/before-overview-dark.jpg) | [بعد](qa/optics/after-overview-dark.jpg) |
| شمارهٔ مجازی روشن | [قبل](qa/optics/before-light.png) | [بعد](qa/optics/after-light.png) |
| شمارهٔ مجازی تیره | [قبل](qa/optics/before-dark.png) | [بعد](qa/optics/after-dark.png) |

## آزمون‌های اجراشده

- bun run lint روی ۱۶۸ فایل موفق بود. bun run build و bun run test:public با جاوااسکریپت خاموش موفق بودند. هشدار حجم بستهٔ اصلی و نتیجهٔ bun audit در [گزارش فنی](features-bugs-security.fa.md) است.
- برای تکرار روی Vite محلی متغیر TEST_PORT را روی پورت واقعی قرار دهید. با LAYOUT_AUDIT=1 از client به صورت bun run node tests/panels.mjs و همین دستور با browser.mjs و catalog.mjs اجرا کنید. در ۵۱۷۴ به ترتیب ۴۰، ۱۸ و ۱۸ سناریو در دو تم و پنج عرض ۳۲۰، ۳۹۰، ۷۳۵، ۱۰۲۴ و ۱۴۴۰ اجرا شدند. مجموع ۷۶۰ حالت بدون گزارش layout بود. این شمار شامل سناریوهای همپوشان است. مرور عمومی از API محلی نیز استفاده کرد، پنل‌ها با دادهٔ آزمایشی اجرا شدند.
- glass، cart-layout، content، materials و supplier-preview در tests با همان دستور و بدون LAYOUT_AUDIT موفق بودند. در glass جهت RTL، بازتاب شعاعی و درصد پوشش هر تم به آزمون قبلی اضافه شد.
- کنتراست نمونهٔ هدر در روشن و تیره ۵٫۵۳ و ۵٫۵۱، کنترل غیرفعال هنگام هاور ۵٫۹۳ و ۸٫۶۵ و برچسب محتوا ۱۵٫۹۲ و ۱۴٫۸۴ بود. کمینهٔ کنترل‌های تغییر تعداد سبد ۶٫۴۶ بود. این نمونه‌ها گواه انطباق کامل WCAG نیستند.
- در اجرای مجدد هم‌زمان با سایر آزمون‌ها روی Vite جدید، میانهٔ فاصلهٔ فریم روشن و تیره ۱۶٫۷ و ۱۷٫۳ و صدک ۹۵ برابر ۱۹٫۹ و ۲۰٫۶ میلی‌ثانیه بود. یک فیلتر فعال در صحنهٔ شمارهٔ مجازی دیده شد. اجرای پیشین در سند شیشه ثبت شده است. بهبود سرعت از این اعداد قابل استنتاج نیست.
- Safari و Firefox، گوشی فیزیکی، صفحه‌خوان، ورود واقعی، خرید، پرداخت، پیامک و محیط تولید تأیید نشده‌اند. همهٔ سناریوها با بررسی چیدمان خودکار اجرا شدند و بازبینی تصویری روی نمونه‌ها بود.

## رد تغییرات

- 06c1a8f شامل src/index.css، styles/profile.css، pages/admin/workspace.css، pages/admin/AdminDashboardPage.tsx، pages/UserProfilePage.tsx، components/admin/AdminHeaderBanner.tsx و دو فایل CSS مشترک بالاست.
- 0da211e شامل package.json و bun.lock است.
- 8ced4e8 شامل ProductCard، SupplierNames، فرم StorefrontFields، آزمون و پیش‌نمایش است.
- راهنمای کلاینت، tests/glass.mjs، مستندات و تصاویر در مرحلهٔ آخر ثبت شدند. نقشهٔ معماری مادر و دو نسخهٔ مهارت به علت قرار گرفتن خارج از مخزن کلاینت فقط محلی‌اند.
