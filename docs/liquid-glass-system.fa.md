# شیشهٔ Navy در فروشگاه و پنل‌ها

هدف این است که کاربر با حرکت صفحه، نوار کنترل را از محتوای زیرش تشخیص دهد و همزمان بتواند قیمت، وضعیت و موجودی را بدون مزاحمت بخواند. پایهٔ گرافیت، برند Navy، فونت Vazirmatn و Outfit، جهت راست‌به‌چپ و کلید فعلی تم حفظ شده‌اند.

## الگوهای مطالعه‌شده

- در Telegram iOS جدایی ظرف و محتوای [دکمهٔ ارسال](https://github.com/TelegramMessenger/Telegram-iOS/blob/4334a025cfdfcbf10ed5d98d5f07914797e7c19f/submodules/ChatSendMessageActionUI/Sources/SendButton.swift)، تنوع زمینه در [GlassBackgroundComponent](https://github.com/TelegramMessenger/Telegram-iOS/blob/4334a025cfdfcbf10ed5d98d5f07914797e7c19f/submodules/TelegramUI/Components/GlassBackgroundComponent/Sources/GlassBackgroundComponent.swift)، [نسخهٔ قدیمی](https://github.com/TelegramMessenger/Telegram-iOS/blob/4334a025cfdfcbf10ed5d98d5f07914797e7c19f/submodules/TelegramUI/Components/GlassBackgroundComponent/Sources/LegacyGlassView.swift)، [نور](https://github.com/TelegramMessenger/Telegram-iOS/blob/4334a025cfdfcbf10ed5d98d5f07914797e7c19f/submodules/TelegramUI/Components/GlassBackgroundComponent/Sources/TintedGlassHighlightLayer.swift) و [بازخورد لمس](https://github.com/TelegramMessenger/Telegram-iOS/blob/4334a025cfdfcbf10ed5d98d5f07914797e7c19f/submodules/TelegramUI/Components/GlassBackgroundComponent/Sources/TouchEffect.swift) بررسی شد. معادل وب این پروژه سطح رنگی، لبهٔ داخلی، بازتاب جهت‌دار و سایهٔ فشرده هنگام لمس است. شکست نور بومی UIKit و دنبال‌کردن انگشت بازسازی نشده‌اند.
- [مواد اپل](https://developer.apple.com/design/human-interface-guidelines/materials) و [دسترس‌پذیری](https://developer.apple.com/design/human-interface-guidelines/accessibility) مبنای محدود کردن شفافیت به کنترل‌ها و شیوهٔ جایگزینی سطح مات بوده‌اند.
- [Taste Skill](https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/SKILL.md) برای چیدمان متناسب با عرض و حذف تزئین تکراری، [Frontend Design](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md) برای سلسله‌مراتب نام، موجودی، قیمت و اقدام، [Web Design Guidelines](https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/web-design-guidelines/SKILL.md) و [چک‌لیست آن](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md) برای برچسب، فوکوس، اعلان تغییر و حرکت، و [Awesome Design Skills](https://raw.githubusercontent.com/bergside/awesome-design-skills/main/skills/glassmorphism/SKILL.md) برای تفکیک لایه‌ها و جلوگیری از فیلتر تودرتو استفاده شدند.
- Chrome DevTools MCP برای بررسی DOM، استایل محاسبه‌شده و پاسخ فقط‌خواندنی API محلی به کار رفت. آزمون‌های تکرارپذیر با Playwright و Chrome اجرا می‌شوند.

## نقشهٔ سطح‌ها و ترتیب اجرا

در [index.css](../src/index.css) پس از پایه و ابزارها، ابتدا [پالت Navy](../src/styles/themes/navy.css) و سپس [مواد](../src/styles/themes/liquid-glass.css) وارد می‌شوند. html دارای data-navy و حالت شب دارای کلاس dark است. مسیر نور از زمینه به متن به ترتیب شامل رنگ پایه، فیلتر اختیاری پشت سطح، بازتاب کم‌رنگ، لبه، سایه و محتوای عادی است. سایه و بازتاب CSS رویداد لمس را نمی‌گیرند. مقدار پوشش مربوط به رنگ پایه است و روی کل عنصر opacity اعمال نمی‌شود.

| نقش data-glass | نمونه | پوشش روشن و تیره | محوشدگی |
|---|---|---|---|
| nav | Header مشترک، چسبان پس از عبور نوار اطلاعیه | ۷۴٪ و ۷۹٪ | ۲۰px |
| floating | خلاصهٔ سبد خانه و نوار پایین جزئیات محصول | ۸۸٪ | ۱۴px |
| toolbar | عنوان مدیریت و حساب | ۸۷٪ | ۱۴px |
| surface | معرفی فروشگاه و ناوبری پنل‌ها | ۹۵٪ با لبه و بازتاب | صفر |
| interactive | ProductCard، کارت سرویس و کشور | ۹۵٪، خط مسی در hover و focus-within | صفر |
| menu و dialog | حساب، اعلان، منو، تأیید خرید، سبد و پنجره‌های سازگار | ۱۰۰٪ | صفر |
| overlay | پردهٔ مستقل زیر پنجره | رنگ veil برای پردهٔ شماره، پرده‌های قدیمی رنگ زمینهٔ خود را دارند | ۶px |
| field | SearchInput، اپراتور، ورودی متنی | ۱۰۰٪ | صفر |
| reading، table، solid | متن دانش و وبلاگ، جدول، سطح محافظ | ۱۰۰٪ | صفر |

جداول پنل از [records.css](../src/styles/components/records.css) زمینهٔ مشترک دارند. روی سلول‌ها فیلتر نگذارید. کلاس media-ink روی زمان‌سنج و نشان‌های تصویر زمینهٔ تیره با پوشش تقریبی ۹۳٪ می‌دهد. منو و اعلان داخل هدر، پنجرهٔ سبد و متن‌های طولانی از پشت کاملاً پوشیده‌اند. فیلتر روی تک‌تک کارت‌ها هزینهٔ نمونه‌گیری مجدد هنگام اسکرول دارد. هیچ رندر مداوم، Canvas یا حلقهٔ جاوااسکریپت در محصول به این منظور اضافه نشده است.

## مرجع توکن‌ها

|توکن|روشن|تیره|
|---|---|---|
| `--background` | `#f3f6fa` | `#08121e` |
| `--foreground` | `#112337` | `#f1f6fc` |
| `--card` | `#ffffff` | `#122233` |
| `--primary` | `#193a61` | `#91bdf0` |
| `--primary-foreground` | `#ffffff` | `#0a0c12` |
| `--primary-hover` | `#102e50` | `#acd1fa` |
| `--pressed` | `#0b2340` | `#75a8e1` |
| `--muted` | `#f1f3f6` | `#1a2b3e` |
| `--muted-foreground` | `#505f70` | `#c1cedd` |
| `--border` | `#dce0e5` | `#2f3e4d` |
| `--input` | `#78899e` | `#718aa5` |
| `--ring` | `#2367ac` | `#a5ceff` |
| `--nav` | `#112337` | `#293e55` |
| `--copper` | `#d89a68` | `#d89a68` |
| `--copper-ink` | `#87451d` | `#f1bb8d` |
| `--success` | `#086847` | `#65dcac` |
| `--destructive` | `#b4233d` | `#ff98a8` |
| `--warning` | `#854700` | `#f8c46b` |
| `--info` | `#195da5` | `#85c6ff` |
| `--neutral` | `#515e70` | `#bdcad9` |
| `--destructive-foreground` | `#ffffff` | `#260711` |
| `--wash` | `#a7c4e1` | `#235582` |
| `--glint` | `#ffffffb8` | `#daeaff24` |
| `--shade` | `#10294310` | `#02091338` |
| `--veil` | `#07152866` | `#02071099` |
| `--prism` | #4381c51a | #619cd91a |
| `--facet` | #ffffffa6 | #cceaff29 |
| `--lens-contact` | 0 2px 4px #0e2d4d0a | 0 2px 4px #02091333 |
| `--lens-ink` | #304257 | #d2deed |
| `--lens-alpha` | `74%` | `79%` |
| `--lens-ink` | `#37485E` | `#c1cedd` |
| `--veil-blur` | `6px` | `6px` |
| `--media-ink` | `#071528ed` | `#071528ed` |
| `--lens-blur` | `20px` | `20px` |
| `--lens-tone` | `saturate(150%) brightness(1.04) contrast(0.97)` | `saturate(135%) brightness(0.88) contrast(1.04)` |
| `--reflection` | `#ffffff94` | `#c4e4ff1a` |
| `--rim` | `inset 0 1px var(--glint), inset 1px 0 var(--reflection), inset 0 -1px var(--shade)` | `inset 0 1px var(--glint), inset 1px 0 var(--reflection), inset 0 -1px var(--shade)` |
| `--lift` | `var(--rim), var(--lens-contact), 0 10px 30px var(--shade)` | `var(--rim), var(--lens-contact), 0 10px 30px var(--shade)` |
| `--edge` | `var(--input)` | `var(--input)` |

رنگ brand از primary، رنگ popover از card، رنگ secondary و accent از muted و متن این سطح‌ها از foreground می‌آید. cart از copper-ink و tone از وضعیت اعلان می‌آید. edge برابر input است. rim شامل خط داخلی یک پیکسل glint بالا، reflection در چپ و shade پایین است. face بازتاب ۱۲۳ درجه با قسمت شفاف بین ۳۲ و ۷۸ درصد و هدر بازتاب دو طرفهٔ ۱۰۵ درجه بین ۲۳ و ۷۶ درصد دارد. lift از rim، سایهٔ تماس و سایهٔ ۰، ۱۰، ۳۰ پیکسل ساخته می‌شود. سایهٔ کارت ۰، ۴، ۱۴، depth-surface برابر ۰، ۶، ۲۰ و depth-overlay برابر ۰، ۱۴، ۳۸ با خط روشن داخلی است. حلقهٔ فوکوس دو پیکسل با فاصلهٔ سه پیکسل است. در نوار floating متغیرهای lens-alpha و lens-blur با مقادیر جدول سطح‌ها بازنویسی می‌شوند.

## توسعه و مهاجرت

۱. نقش را تعیین کنید. از کامپوننت موجود استفاده کنید و روی محتوای خواندنی، کلاس‌های blur و زمینهٔ نیمه‌شفاف محلی را بردارید. پرده را از خود پنجره جدا کنید. در لایهٔ شیشه‌ای فرزند صرفاً رنگ پایه کافی است.

۲. نمونهٔ مناسب برای کارت و عبارت خواندنی

```tsx
<article data-glass="interactive" className="rounded-surface border p-4">
  <h3>{title}</h3>
  <bdi>{price}</bdi>
  <button type="button" onClick={open}>جزئیات</button>
</article>
```

نمونهٔ نامناسب زیر به ازای هر سطر پس‌زمینه را دوباره محو و متن را کم‌رنگ می‌کند.

```tsx
<tr className="backdrop-blur-xl opacity-60"><td>{price}</td></tr>
```

۳. برای تغییر رنگ هر دو حالت را در فایل توکن تغییر دهید، جدول را به‌روز کنید و تصاویر و تست‌ها را دوباره بررسی کنید. نسبت هدف متن معمولی ۴٫۵ به ۱، نوشتهٔ بزرگ و نشانهٔ کاربردی ۳ به ۱ است. وضعیت را با متن هم اعلام کنید. فقط به هاور تکیه نکنید.

۴. وقتی فیلتر یا color-mix پشتیبانی نشود، شرط supports هدر و نوار شناور فعال نمی‌شود و پایهٔ مات می‌ماند. data-solid برای خاموش کردن شیشه در یک زیرشاخه است. در چاپ، کنتراست بیشتر، رنگ‌های اجباری و کاهش شفافیت، سطوح تعریف‌شده مات و بدون بازتاب و فیلتر می‌شوند. کاهش حرکت، انیمیشن و انتقال سطح‌های شیشه و دیالوگ را قطع می‌کند. مرورگرهای قدیمی فاقد پشتیبانی در این اجرا در دسترس نبودند.

## شمارهٔ مجازی

[صفحه](../src/pages/VirtualNumbersPage.tsx) از یک ستون به دو و سه ستون می‌رود. نام لاتین اپراتور از ارقام فارسی جداست. شمار کل کشور از total_stock و تعداد، قیمت و نرخ موفقیت از count، price_toman و rate همان گزینه می‌آیند. نرخ صفر نمایش ندارد. گزینهٔ ناموجود قابل بررسی است و اقدام خرید آن غیرفعال می‌شود. در منوی بومی، نام و تعداد دیده می‌شوند. قیمت انتخاب جاری در ردیف مستقل است. تغییر انتخاب با aria-live اعلام می‌شود. سقف افزایش تعداد در همین کارت و پنجره کمینهٔ ۹۹ و موجودی است. قیمت تأیید از ارزان‌ترین اپراتور دیگر جایگزین نمی‌شود. پنجره توالی Tab، بازگشت فوکوس و Escape را مدیریت می‌کند.

در یک پاسخ محلی تلگرام از ۱۲۱ کشور، هیچ اختلافی بین جمع تعداد رده‌ها و کل کشور دیده نشد. این آزمون فقط سازگاری همان پاسخ را می‌سنجد. در مرحلهٔ سرویس، total_qty ممکن است از مقدار جایگزین سرور بیاید. قرارداد API، منطق سرور، رزرو، پرداخت و اعتبارسنجی نهایی سبد تغییر نکردند.

## آزمون و بازبینی

در client با Vite محلی روی پورت ۵۱۷۳ و API توسعهٔ ایزوله اجرا کنید. در PowerShell هر فرمان را جدا اجرا کنید.

```powershell
$env:TEST_PORT='5173'
bun run lint
bun run build
bun run node tests/glass.mjs
bun run node tests/materials.mjs
bun run test:browser
bun run node tests/content.mjs
bun run test:catalog
bun run test:panels
bun run test:public
```

- [x] Chrome در دو تم با عرض ۳۲۰، ۳۶۰، ۳۹۰، ۴۳۰، ۷۱۲، ۷۶۸، ۱۰۲۴، ۱۲۸۰، ۱۴۴۰ و ۱۹۲۰ برای صفحهٔ کشورها. بزرگ‌نمایی CSS دو برابر در ۱۹۲۰، سرریز ۹ پیکسل پیش از اصلاح حداقل عرض هدر و صفر پس از آن.
- [x] هاور، فوکوس، تغییر اپراتور، ناموجود، مبلغ پنجره، بازگشت با Escape، عدم سرریز، کاهش حرکت و شفافیت، کنتراست بیشتر، forced colors، چاپ و data-solid در [آزمون مواد](../tests/materials.mjs). در [آزمون شیشه](../tests/glass.mjs) منوهای حساب و اعلان در هر دو حالت رنگ RGB مات و بدون فیلتر داشتند.
- [x] حداقل نسبت متن فرعی هدر در چهار نقطه روی زمینهٔ سیاه و سفید با نمونه‌گیری از تصویر Chrome در روشن از ۴٫۳۲ به ۵٫۵۳ رسید و در تیره ۵٫۵۱ بود. متن دکمهٔ غیرفعال هنگام هاور روی زمینهٔ مات در روشن ۵٫۹۳ و در تیره ۸٫۶۵ بود. این نمونه‌ها گواه انطباق کل سایت با WCAG نیستند.
- [x] build، lint، Biome فایل‌های تغییرکرده، آزمون‌های مرورگر، محتوا، کاتالوگ، پنل‌ها، شیشه، مواد و رندر عمومی بدون JavaScript اجرا شدند. پنل‌ها با دادهٔ آزمون کنترل شدند. پرداخت، دریافت پیامک و خرید واقعی انجام نشد.
- [ ] بررسی مستقل روی Safari و Firefox، دستگاه iOS، صفحه‌خوان واقعی، GPU ضعیف و بزرگ‌نمایی بومی مرورگر باقی است.

### نمونهٔ عملکرد

در صحنهٔ ۹ کشور در عرض ۷۱۲، هدر قبلی با قاعدهٔ عمومی در هر دو تم ۹۰٪ و blur دوازده پیکسل داشت و والد کوتاه مانع ماندن آن هنگام پیمایش بود. عناصر قابل مشاهده با فیلتر فعال از ۲۵ به یک رسید. این تعداد، شمار لایه‌های GPU نیست. در ۳۲ فریم پیمایش با گام ۲۲ پیکسل، زمان‌های زیر بر حسب میلی‌ثانیه به دست آمدند.

| حالت | میانه قبل | میانه بعد | صدک ۹۵ قبل | صدک ۹۵ بعد |
|---|---|---|---|---|
| روشن | ۱۶٫۶ | ۱۶٫۷ | ۱۷٫۶ | ۱۸٫۵ |
| تیره | ۱۶٫۶ | ۱۶٫۷ | ۱۷٫۶ | ۱۷٫۸ |

نمونه کوتاه است و به بار سیستم حساس است. کاهش تعداد فیلترها قطعی بود. دادهٔ زمان فریم، بهبود سرعت عمومی را ثابت نمی‌کند و صدک ۹۵ حالت روشن بالاتر بود.

### تصاویر کنترل‌شده

تصاویر از دادهٔ نمونه و بدون حساب واقعی گرفته شده‌اند. فایل‌های بیرونی پرچم در آزمون مسدودند. در تصویر اولیه شناسهٔ آزمایشی IT و در تصویر نهایی آیکون جایگزین دیده می‌شود. خروجی اجرای بعدی در node_modules/.cache/materials قرار می‌گیرد. تصاویر مرجع را تنها پس از بررسی بصری جایگزین کنید.

| نما | قبل | بعد |
|---|---|---|
| روشن | [قبل](qa/liquid/before-light.png) | [بعد](qa/liquid/after-light.png) |
| تیره | [قبل](qa/liquid/before-dark.png) | [بعد](qa/liquid/after-dark.png) |
| پنجرهٔ روشن | [قبل](qa/liquid/before-light-modal.png) | [بعد](qa/liquid/after-light-modal.png) |
| پنجرهٔ تیره | [قبل](qa/liquid/before-dark-modal.png) | [بعد](qa/liquid/after-dark-modal.png) |

[موبایل روشن](qa/liquid/after-light-390.png) · [موبایل تیره](qa/liquid/after-dark-390.png) · [دسکتاپ روشن](qa/liquid/after-light-1440.png) · [دسکتاپ تیره](qa/liquid/after-dark-1440.png)

## بازبینی دوم شفافیت

برای نمایان‌تر شدن رنگ زمینه، پوشش هدر در هر دو تم چهار واحد درصد و پوشش نوار شناور از ۹۴ به ۹۰ درصد کاهش یافت. در هدر روشن متن فرعی تیره‌تر شد و در لبهٔ چپ سطح‌ها یک بازتاب باریک اضافه شد. سطح قیمت سبد، منو، اعلان، کادر فرم و جدول مات ماند. حداقل کنتراست آزمایش هدر در هر دو حالت بالای ۵ به ۱ ماند. جدول سنجش بالا به آخرین اجرا مربوط است. تصاویر مقایسه‌ای اولیه مربوط به بازبینی اول هستند و [بازبینی موبایل](mobile-audit.fa.md) نمونه‌های مرحلهٔ دوم را دارد.

## بازبینی اپتیک و پنل‌ها

مرجع اجرایی در src/styles/themes/liquid-glass.css است. بازتاب caustic از کانون بیضی در ۸۶٪ و منفی ۳۲٪ و شکست خطی ۱۲۰ درجه ساخته می‌شود. رنگ جوهر متن فرعی روی شیشه مستقل است. از blur روی تک‌تک کارت‌ها پرهیز کنید. در آزمون Chromium با ۹ کشور فیلتر فعال یک مورد باقی ماند. حداقل نسبت اندازه‌گیری‌شده برای متن هدر روشن و تیره به ترتیب ۵٫۵۳ و ۵٫۵۱ بود. میانه فاصله فریم در هر دو حالت ۱۶٫۷ میلی‌ثانیه ماند. صدک ۹۵ روشن از ۱۷٫۴ به ۱۷٫۸ و تیره از ۱۷٫۹ به ۱۸٫۸ رسید. اندازه‌گیری محلی است و به بار سیستم وابسته است.

عنوان‌های دو پنل از src/styles/components/workspace.css استفاده می‌کنند. در موبایل فاصله ۱۲، تیتر ۱۷ و کادر آیکون ۴۰ پیکسل است. از عرض ۶۴۰ تیتر ۲۰ و آیکون ۴۴ است. کنترل‌های لمسی اصلی حداقل ۴۴ پیکسل دارند. گزارش بعدی باید اندازه‌ها، توکن‌ها، تصاویر و نتایج آزمون را با هم به‌روز کند.

### کنترل روی شیشه

برای اقدام اصلی از [قاعدهٔ دکمهٔ مشترک](design-system.md) استفاده کنید. متن رنگی روی آیکون یا پیام توضیحی را روی زمینهٔ primary با پوشش ۱۰ درصد قرار دهید. از ترکیب متن primary با پوشش ۵۰ تا ۸۰ درصد همان رنگ خودداری کنید. در وضعیت خالی سبد متن عادی روی زمینهٔ مات کارت خوانده می‌شود.
