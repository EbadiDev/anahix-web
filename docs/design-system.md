# راهنمای گرافیت و وایب فارسی

## تغییر ظاهر

ورودی اصلی `src/index.css` است. برای تغییر پالت، از `src/styles/themes/graphite.css` نسخه بگیرید، رنگ‌های هر دو حالت را عوض کنید و مسیر import را در ورودی جایگزین کنید. کلاس dark روی html و کلید ذخیره‌سازی در `src/constants/theme.ts` مشترک‌اند. `src/hooks/useTheme.ts` حالت تم را برای تنها کلید تغییر ظاهر در هدر موبایل و دسکتاپ می‌خواند و ذخیره می‌کند.

| فایل زیر src/styles | مسئولیت |
|---|---|
| themes/graphite.css | رنگ‌ها، وضعیت‌ها، سایه روشن و چهار رنگ یادبود |
| tokens/layout.css | واحد پایه فاصله و وزن عنوان |
| tokens/padding.css | فاصله داخلی و فضای دور متن یادبود |
| tokens/margin.css | فاصله بیرونی و فاصله عمودی بین بخش‌ها |
| tokens/border.css | شعاع، ضخامت و نوع خط |
| tokens/depth.css | عمق و سایه‌ها |
| tokens/motion.css | حرکت، تغییر آیکون تم و کاهش حرکت |
| components/tribute.css | چیدمان یادبود فوتر، نمای کلی و تشکر پس از پرداخت |
| base.css و utilities.css | تایپوگرافی، فوکوس و کلاس‌های مشترک |
| profile.css و ../pages/admin/workspace.css | قواعد مختص هر پنل |

با تغییر --padding-unit یا --margin-unit در :root، مقیاس عددی متناظر در tailwind.config.js عوض می‌شود. مثلاً با ۰٫۳rem فاصله p-4 به ۱٫۲rem می‌رسد. اندازه‌های دلخواه داخل کروشه، عرض و ارتفاع ثابت و فاصله‌های صریح مستقل‌اند. متن هر سه جایگاه در src/components/Tribute.tsx است. رنگ پیام پرداخت از رنگ تزئینی مستقل است.

## فهرست وایب فارسی

این فهرست برای تطبیق کاربردها با [راهنمای وایب فارسی](https://vibefarsi.ir/skills) است. نام‌ها شناسه‌های کاتالوگ‌اند. وجود یک الگو به معنی نصب بسته رسمی یا اجرای همه انواع آن نیست. در بخش‌های حساس مثل پرداخت و رمز، حرکت تزئینی و نمایش داده غیرواقعی جایی ندارد.

### [کامپوننت‌ها](https://vibefarsi.ir/components) (108)

**فرم و ورود**

`button`، `input`، `textarea`، `select`، `combobox`، `otp-field`، `number-field`، `checkbox-group`، `radio-group`، `switch`، `file-upload`، `password-input`، `phone-input`، `form`، `amount-input`، `search-input`، `toggle`، `spinner`

**فروشگاه و خرید**

`range-slider`، `rating`، `breadcrumb`، `stepper`، `price`، `accordion`، `card`، `carousel`، `countdown`، `payment-methods`، `copy-button`، `drawer`

**پنل و ناوبری**

`dialog`، `alert-dialog`، `dropdown-menu`، `tooltip`، `sheet`، `tabs`، `pagination`، `sidebar`، `toast`، `alert`، `progress`، `skeleton`، `empty-state`، `badge`، `avatar`، `table`، `stat`، `timeline`، `data-table`، `chart`، `calendar`، `notification-inbox`، `separator`، `collapsible`، `scroll-area`، `navigation-menu`

**گزینه توسعه با نیاز مشخص**

`slider`، `command`، `kbd`، `popover`، `context-menu`، `hover-card`، `combobox-async`، `date-picker`، `date-range-picker`، `time-picker`، `tags-input`، `multi-select`، `segmented-control`، `chat-message`، `markdown`، `code-block`، `relative-time`، `bottom-nav`، `tree-view`، `sortable-list`، `resizable`، `image-cropper`، `qr-code`، `product-tour`، `menubar`

**فعلاً خارج از نیاز فروشگاه یا تکراری**

`prompt-input`، `iban-input`، `national-id-input`، `card-number-input`، `card-to-card`، `plate-input`، `address-picker`، `postal-code-input`، `video-player`، `course-outline`، `lesson-note`، `function-plot`، `hotspot-figure`، `quiz`، `tool-call`، `sources`، `model-picker`، `wheel-date-picker`، `birthday-picker`، `bill-input`، `legal-id-input`، `installment-calculator`، `currency-toggle`، `shipping-methods`، `color-picker`، `signature-pad`، `mention-input`

### [بلاک‌ها](https://vibefarsi.ir/blocks) (46)

**صفحات فروشگاه**

`hero`، `features`، `faq`، `cta`، `banner`، `navbar`، `steps`، `product-grid`، `blog-grid`، `comparison`، `footer`، `trust-badges`، `navbar-shop`، `cart-drawer`، `product-detail`، `order-tracking`، `reviews`

**ورود و پنل**

`auth-card`، `dashboard-stats`، `signup-card`

**گزینه جایگزین در بازطراحی بعدی**

`pricing`، `stats`، `testimonials`، `logo-cloud`، `feature-split`، `bento`، `team`، `contact`، `hero-split`، `hero-search`، `footer-minimal`، `footer-mega`، `footer-centered`، `pricing-single`، `pricing-rows`، `testimonial-spotlight`، `navbar-floating`، `navbar-mega`، `login-split`، `social-links`

**فعلاً خارج از نیاز فروشگاه یا تکراری**

`newsletter`، `hero-app`، `pricing-usage`، `testimonials-wall`، `testimonials-marquee`، `app-download`

### [انیمیشن‌ها](https://vibefarsi.ir/animations) (75)

**معادل محلی در رابط**

`typewriter`، `marquee`، `reveal`، `flip-card`، `icon-swap`، `like-button`، `arrow-link`

**گزینه سبک برای بازخورد کاربر در صورت نیاز**

`counter`، `animated-tabs`، `animated-list`، `loading-dots`، `progress-ring`، `success-check`، `scroll-progress`، `number-pop`، `notification-badge`، `panel-reveal`، `error-shake`، `clear-input`، `skeleton-reveal`، `image-reveal`

**فعلاً خارج از نیاز فروشگاه یا تکراری**

`text-shimmer`، `blur-text`، `border-beam`، `shine-button`، `dock`، `orbit`، `tilt-card`، `word-rotate`، `text-scramble`، `odometer`، `ripple-button`، `magnetic-button`، `meteors`، `spotlight-card`، `grid-reveal`، `text-reveal`، `highlight-text`، `gradient-text`، `animated-beam`، `confetti`، `swipe-to-confirm`، `terminal`، `card-stack`، `morph-button`، `compare-slider`، `scratch-card`، `sparkles`، `pulse-button`، `cursor-follow`، `number-wheel`، `pin-list`، `radial-intro`، `text-loop`، `curved-loop`، `text-swap`، `page-slide`، `avatar-hover`، `fab-morph`، `thinking-states`، `reasoning-stream`، `streaming-text`، `matrix-loader`، `banner-stack`، `line-rise`، `scroll-fill-text`، `glitch-text`، `ken-burns`، `image-trail`، `image-lens`، `fill-button`، `roll-button`، `cursor-ring`، `hero-intro`، `hero-parallax`

## مصرف واقعی اجزای محلی

نمونه‌های زیر از import مستقیم فایل‌های src/components/vibefarsi استخراج شده‌اند. فعال بودن هر صفحه به تنظیمات و داده‌ها نیز بستگی دارد.

| جزء | تعداد فایل مصرف‌کننده | نمونه |
|---|---|---|
| Accordion | 2 | ProductDetailPage، StorefrontPage |
| Alert | 2 | AuthModal، ProfilePersonalTab |
| ArrowLink | 1 | StorefrontPage |
| BannerCarousel | 2 | StorefrontPage، AdminBannersView |
| BorderBeam | 0 | بدون استفاده مستقیم |
| Breadcrumb | 5 | BestSellersPage، CategoryDetailPage، NotFoundPage |
| ConfirmModal | 16 | ProfileSupportTab، RichContentEditor، AdminAnnouncementsView |
| FlashSaleCountdown | 0 | بدون استفاده مستقیم |
| FlipCard3D | 1 | ProfileLoyaltyTab |
| GridPattern | 1 | StorefrontPage |
| HolidayThemeBanner | 1 | Header |
| LikeButton | 3 | BlogDetailPage، BlogListPage، StorefrontPage |
| LoadingState | 27 | BestSellersPage، CategoryDetailPage، OffersPage |
| ModalCloseButton | 31 | AnnouncementPopupModal، AuthModal، CartDrawer |
| NotificationContext | 45 | App، BlogDetailPage، HelpDetailPage |
| OtpField | 1 | AuthModal |
| PasswordInput | 2 | AuthModal، ProfileSecurityTab |
| PersianCharts | 1 | AdminBIAnalyticsView |
| PersianJalaliCalendar | 2 | AdminBIAnalyticsView، AdminCalendarView |
| ProgressRing | 0 | بدون استفاده مستقیم |
| QuantitySelector | 4 | ProductDetailPage، VirtualNumbersPage، ProductCard |
| QuickServicesGrid | 0 | بدون استفاده مستقیم |
| RangeSlider | 1 | CategoryDetailPage |
| ScrollReveal | 3 | NotFoundPage، ProductDetailPage، StorefrontPage |
| ScrollingAnnouncement | 4 | StorefrontPage، Header، HolidayThemeBanner |
| SearchInput | 31 | BestSellersPage، BlogListPage، CategoryDetailPage |
| ShimmerButton | 0 | بدون استفاده مستقیم |
| StarRating | 3 | AdminReviewsView، ProfileReviewsTab، ProductReviewsSection |
| Stepper | 1 | OrderProgress |
| ToggleSwitch | 19 | ProductReviewsSection، ProfileSupportTab، AdminAnnouncementsView |
| Tooltip | 0 | بدون استفاده مستقیم |
| TypewriterText | 1 | StorefrontPage |

## قرارداد سطح Navy

[مرجع پیاده‌سازی و سنجش](liquid-glass-system.fa.md) مبنای انتخاب سطح است. در کامپوننت‌های وایب فارسی مقدار دلخواه blur اضافه نکنید. برای SearchInput از field، برای کارت قابل انتخاب از interactive و برای منو از menu استفاده کنید. نوار شناور و هدر تنها لایه‌های شفاف روی محتوای متحرک هستند. پردهٔ پنجره از متن آن جدا می‌شود. در تغییر توکن‌های رنگ و حرکت، حالت‌های تیره، روشن، کاهش شفافیت و کنتراست بیشتر را با tests/materials.mjs بررسی کنید.

## کنترل‌های فروشگاه و پنل

از ProductBadges برای نشان‌های متنی مدیریت، QuantitySelector برای تغییر تعداد و useImageSource برای تصویر با جایگزین محلی استفاده کنید. نوار مرحلهٔ پرداخت در خود پنجره و بیرون ظرف اسکرول اقلام می‌ماند. برای تب‌های دوگزینه‌ای مدیریت در عرض کم، برچسب کوتاه و نام دسترس‌پذیر کامل قرار دهید. [آزمون‌های چیدمان و حالت‌های تعاملی](mobile-audit.fa.md) مرجع بررسی تغییرات بعدی هستند.

## مرجع جاری بازبینی

[قواعد پنل و شواهد آزمون](optics-review.fa.md) · [کاربرد وایب‌فارسی](vibefarsi-catalog.fa.md) · [یافته‌های فنی](features-bugs-security.fa.md) · [راهنمای خصوصی](provider-privacy.fa.md)

برای تغییرات بعدی جدول‌های جاری در [سند شیشه](liquid-glass-system.fa.md) بر داده‌های تاریخی مقدم‌اند. در پنل‌ها از workspace-heading و برای فهرست خصوصی مدیریت از ProviderDirectory استفاده کنید.

## یکدستی اقدام اصلی و حالت خالی

برای دکمه‌های اصلی از Button پیش‌فرض در src/components/ui/button.tsx استفاده کنید. ترکیب bg-primary و text-primary-foreground و hover:bg-primary-hover با rounded-control و shadow-control مرجع است. رنگ ثابت zinc یا سفید روی primary در تم تیره استفاده نشود. تصویر و چاپ قوانین مستقل دارند. نشان کاربری از زمینهٔ ۱۰ درصد و متن primary استفاده می‌کند. پنجرهٔ حساب بدون پروفایل در موبایل پدینگ ۲۰، از ۶۴۰ پیکسل ۳۲ و از ۱۰۲۴ پیکسل ۴۸ دارد. دکمه حداقل ۴۴ پیکسل ارتفاع دارد و در عرض زیر ۶۴۰ تمام‌عرض است.

در هر دو تم اندازه‌گیری computed style در حالت عادی و هاور با دکمهٔ ورود هدر مقایسه می‌شود. روشن با زمینهٔ #193a61 و متن #ffffff و تیره با زمینهٔ #91bdf0 و متن #0a0c12، شعاع ۸ پیکسل. حالت خالی از foreground و muted-foreground استفاده کند.

[قبل](qa/guest/before.png) · [بعد در حالت تیره](qa/guest/dark.png) · [بعد در حالت روشن](qa/guest/light.png)
