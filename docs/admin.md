# مدیریت آناهیکس

در `/admin/dashboard`، پارامتر `tab` از فهرست `src/features/admin/navigation.ts` انتخاب می‌شود. مقدار ناشناخته به `bi-analytics` می‌رود. `AdminDashboardPage` زیربخش تنظیمات را تعیین می‌کند و `AdminSidebar` منوی نقش کاربر را می‌سازد. کنترل دسترسی API در `server/internal/handler/routes.go` اعمال می‌شود.

| حوزه | تب‌ها | بررسی پس از تغییر |
| --- | --- | --- |
| فروش | products، all-orders، queue، delivery، virtual-numbers | موجودی، وضعیت سفارش و تحویل را در پروفایل هم بررسی کنید. |
| مشتریان | users، tickets، reviews، support | پس از پاسخ، وضعیت تیکت و انتشار نظر را کنترل کنید. |
| بازاریابی | calendar، banners، announcements، coupons، loyalty-tiers، content | انتشار، انقضا و اثر کوپن را در ویترین و سبد بسنجید. |
| پیکربندی | settings-branding، settings-menus، settings-apikeys، settings-billing، settings-sms، settings-gateways، settings-auth، settings-audit | ثبت مجوز، خطای ذخیره و بازیابی مقدار پس از بازخوانی را بسنجید. |

## فعال‌سازی پیامک

۱. در [سامانه پیامک و اعتبارسنجی](https://anahix.ir/admin/dashboard?tab=settings-sms) با مجوز `super_admin`، کلید جدید SMS.ir و شناسه عددی قالب تأییدشده با متغیر `#CODE#` را وارد کنید. اگر کلید قبلاً فقط در بخش عمومی کلیدها درج شده، آن را در این فرم دوباره تنظیم کنید. آن فیلد قدیمی به سرویس ورود متصل نبود.

۲. «ارسال کد یک‌بارمصرف» را روشن و ذخیره کنید. کادر خالی کلید، مقدار قبلی را حفظ می‌کند. نمایش ماسک فقط ذخیره شدن کلید را نشان می‌دهد. اعتبار نامعلوم با خط تیره نمایش داده می‌شود. تأیید OTP به شماره خط عادی نیاز ندارد.

۳. ارسال آزمایشی مستقل از کلید روشن و خاموش ورود است و واقعاً هزینه دارد. فقط به شماره مجاز ارسال کنید. دریافت پیامک و پذیرش کد در ورود و پروفایل را جداگانه بررسی کنید.

## قرارداد API

- `GET /api/v1/admin/settings/sms` برای مدیر احراز هویت شده، وضعیت، ماسک کلید، قالب‌ها، مانده اعتبار و خطوط را می‌دهد.
- `POST /api/v1/admin/settings/sms` با `enabled`، `api_key` و `template_otp` تنظیمات دسته `sms` را در `system` ذخیره می‌کند. مقادیر متناظر `sms_enabled`، `smsir_api_key` و `smsir_template_otp` هستند. شناسه قدیمی `smsir_template_id` هم همگام می‌شود. ثبت تنظیمات و رویداد حسابرسی در یک تراکنش انجام می‌شود.
- `POST /api/v1/admin/settings/sms/test` برای تست قالب با `mobile`، `template_type` و `parameters` است. هر دو POST به نقش مدیر ارشد نیاز دارند. مسیر پیاده‌سازی از `SMSGatewayView` به `services/api.ts`، هندلر مدیریت و `sms_settings_logic.go` می‌رسد.

## دامنه آزمون

در مرورگر دامنه اصلی، بازدید مهمان صفحه ورود را نمایش داد و دکمه ورود پنجره مشترک ایمیل یا موبایل را باز کرد. پس از وقفه در اجرای اول، تست Chrome روی پورت ۳۰۰۱ صفحهٔ ورود مهمان را برای /admin و /admin/login و /admin/dashboard نمایش داد. تغییر داده واقعی، ورود مدیر ارشد و ارسال واقعی انجام نشد. جدول بالا فهرست بررسی عملیاتی است. از ریشه بک‌اند با `go test ./internal/logic/admin -run TestSMS` می‌توان حفظ کلید، تراکنش ناموفق، نبود کلید و پاسخ جایگزین سرویس را آزمود.
