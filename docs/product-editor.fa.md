# نگهداری فرم محصولات

از بخش محصولات پنل مدیریت، محصول را ایجاد یا ویرایش کنید. محصول تازه در فرم به‌صورت پیش‌نویس شروع می‌شود. برای انتشار کلید «فعال در فروشگاه» را روشن کنید.

| بخش فرم | قرارداد ذخیره | اثر در ویترین |
| --- | --- | --- |
| مشخصات و دسته | title_fa، title، slug، category_slug، parent_category_slug | عنوان، نشانی و مسیر دسته |
| نمایش در فروشگاه | banner_url، gallery_json، duration_days، is_shared | تصویر بنر، فهرست تصاویر به‌ترتیب خط‌ها، مدت و نوع اشتراک |
| وضعیت موجودی | stock_mode، manual_stock، stock_display_mode، custom_stock_text، out_of_stock_text | متن موجودی و ناموجودی جدا هستند. متن سفارشی فقط با انتخاب حالت سفارشی تنظیم می‌شود |
| نمایش فروش | show_sales_count، show_progress | نمایش شمار فروش و پیشرفت |
| تحویل | delivery_strategy، required_customer_input، delivered_payload_type | تعیین روش تکمیل سفارش و ورودی خریدار |
| هشدار خرید | pre_purchase_notice، pre_purchase_notice_mode، pre_purchase_snooze_days | متن هشدار، شیوه نمایش و مدت یادآوری |
| پلن‌ها و محتوای صفحه | plans_json، features_json، comparison_json، guide_json، faq_json، instructions | مدیریت دوره‌ها، ویژگی‌ها، مقایسه، راهنما، پرسش‌ها و ضمانت بدون وعده یا قیمت از پیش ساخته |
| سئو | meta_title، meta_description، og_image_url | «کپی مشخصات محصول» تنها از اطلاعات همان محصول و نام سایت استفاده می‌کند |

در کد، AdminInventoryView دادهٔ فرم را با adminCreateProduct یا adminUpdateProduct به مسیر مدیریت محصولات می‌فرستد. در سرور، ProductAdminLogic مقادیر صریح صفر، خاموش و متن خالی را از فیلدهای حذف‌شده تفکیک می‌کند. آزمون TestEditorPersistence ایجاد، ویرایش و بازیابی همین مقادیر را کنترل می‌کند. پس از ذخیره، فرم را دوباره باز کنید و صفحهٔ عمومی همان slug را هم بررسی کنید.

پیش از انتشار بک‌اند، AutoMigrate مدل Product باید ستون‌های duration_days و is_shared و custom_stock_text را اضافه کند. اگر DISABLE_AUTO_MIGRATE فعال است، ابتدا همین تغییرات مدل را با روال مهاجرت محیط مقصد اعمال کنید. تا پیش از مهاجرت، نوشتن فیلدهای تازه قابل اتکا نیست.
