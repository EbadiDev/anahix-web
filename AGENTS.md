# راهنمای کلاینت

## قرارداد نگهداری Navy Liquid Glass

پیش از تغییر کلاینت، راهنماهای مخزن مادر و مهارت‌های مرتبط در skills و .jeikcode/skills را بخوانید. داخل client به docs/optics-review.fa.md، docs/liquid-glass-system.fa.md، docs/vibefarsi-catalog.fa.md و docs/features-bugs-security.fa.md مراجعه کنید. عملیات کلاینت با Bun و قالب‌بندی و lint با Biome است.

- پالت در src/styles/themes/navy.css، نقش‌های شیشه در src/styles/themes/liquid-glass.css و مقیاس دو پنل در src/styles/components/workspace.css است. عنوان‌ها از workspace-heading و data-glass="toolbar" استفاده کنند. منو، دیالوگ و جدول خواندن باید مات بمانند. به کارت تکراری blur اضافه نکنید.
- برای هر تغییر رنگ، شفافیت و اندازه، جدول هر دو تم، نمونهٔ قبل و بعد، آزمون مرتبط و راهنمای پروژه را در همان مرحله هماهنگ کنید. هر دو نسخهٔ مهارت را همسان نگه دارید.
- مسیر اجرایی آزمون‌ها در docs/optics-review.fa.md است. پیش از هر کامیت، تفاوت‌ها، جریان واقعی مرورگر، RTL و پنج عرض را بررسی کنید. از دادهٔ کنترل‌شده برای مسیر خصوصی استفاده کنید. سمت سرور، دادهٔ واقعی و خرید نیاز به محدودهٔ مستقل دارند.
- نام عمومی تأمین‌کننده مجوز ساخت قیمت، امتیاز یا انتخاب فروشنده نیست. فقط از SupplierNames و قرارداد واقعی ویترین استفاده کنید.
