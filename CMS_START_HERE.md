# 🎉 نظام CMS جاهز للاستخدام!

تم بنجاح إضافة نظام إدارة محتوى متكامل لتطبيق أبو يمن.

## 🚀 البدء السريع (5 دقائق)

### 1️⃣ إعداد قاعدة البيانات

افتح [Supabase SQL Editor](https://supabase.com/dashboard) وقم بتشغيل:

```sql
-- انسخ والصق من:
api/prisma/migrations/create_posts_table.sql
```

### 2️⃣ إنشاء بيانات تجريبية (اختياري)

```bash
# الطريقة 1: عبر Node.js
node test-create-posts.js

# الطريقة 2: عبر SQL في Supabase
# انسخ من: api/prisma/migrations/sample_posts_data.sql
```

### 3️⃣ الوصول للنظام

- **Admin Panel**: http://localhost:3000/posts
- **API**: http://localhost:3001/posts
- **Mobile App**: افتح التطبيق واذهب إلى `/posts`

## 📱 كيفية الاستخدام

### إنشاء منشور

1. افتح Admin Panel: http://localhost:3000/posts
2. اضغط "إضافة منشور"
3. املأ النموذج:
   - **الفئة**: مقالات / أخبار / فعاليات
   - **العنوان**: عنوان جذاب
   - **Slug**: سيتم توليده تلقائياً
   - **المحتوى**: استخدم Markdown
   - **منشور مميز**: ✓ للظهور في البنرات
4. احفظ

### ربط بنر بمنشور

1. افتح http://localhost:3000/promotions
2. أنشئ بنر جديد
3. في حقل "Link": `post:slug-name`
4. احفظ

الآن عند الضغط على البنر → توجيه مباشر للمقال! 🎯

## 📚 الوثائق الكاملة

- **دليل شامل**: [`CMS_README.md`](./CMS_README.md)
- **دليل الإعداد**: [`CMS_QUICK_SETUP.md`](./CMS_QUICK_SETUP.md)
- **ملخص التنفيذ**: [`CMS_IMPLEMENTATION_SUMMARY.md`](./CMS_IMPLEMENTATION_SUMMARY.md)
- **إعداد Webhooks**: [`WEBHOOK_SETUP_GUIDE.md`](./WEBHOOK_SETUP_GUIDE.md)

## ✨ الميزات

- ✅ نظام CMS كامل (إنشاء، تعديل، حذف)
- ✅ دعم Markdown للمحتوى
- ✅ روابط داخلية (Deep Linking)
- ✅ الوضع الليلي (Dark Mode)
- ✅ مشاركة المنشورات
- ✅ إضافة الفعاليات للتقويم
- ✅ Webhooks للإشعارات
- ✅ Admin Panel احترافي
- ✅ دعم RTL كامل

## 🎯 أمثلة سريعة

### مثال 1: إنشاء مقال

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "مقالات",
    "title": "دليل المعقبين",
    "content": "# دليل شامل\n\nمحتوى المقال...",
    "internal_slug": "moaqeb-guide",
    "is_featured": true
  }'
```

### مثال 2: إنشاء فعالية

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "فعاليات",
    "title": "معرض الرياض 2026",
    "content": "# معرض الرياض\n\nتفاصيل الفعالية...",
    "internal_slug": "riyadh-expo-2026",
    "event_date": "2026-03-15T10:00:00Z",
    "is_featured": true
  }'
```

### مثال 3: إنشاء بنر

في Admin Panel → Promotions:

- **Link**: `post:moaqeb-guide`

## 🔧 API Endpoints

```
GET    /posts                 # جميع المنشورات
GET    /posts?category=أخبار  # فلترة حسب الفئة
GET    /posts?featured=true   # المنشورات المميزة
GET    /posts/:id             # منشور بواسطة ID
GET    /posts/slug/:slug      # منشور بواسطة slug
POST   /posts                 # إنشاء منشور
PATCH  /posts/:id             # تحديث منشور
DELETE /posts/:id             # حذف منشور
```

## 🎨 تنسيق Markdown

```markdown
# عنوان رئيسي

## عنوان فرعي

**نص عريض** و _نص مائل_

- قائمة نقطية
- عنصر آخر

1. قائمة مرقمة
2. عنصر آخر

[رابط](https://example.com)
![صورة](https://example.com/image.jpg)
```

## 🆘 مساعدة سريعة

### لا تظهر المنشورات؟

1. تأكد من تشغيل SQL في Supabase
2. تحقق من متغيرات البيئة
3. تحقق من Console للأخطاء

### البنرات لا توجه للمقالات؟

1. استخدم الصيغة: `post:slug-name`
2. تأكد من وجود الـ slug في قاعدة البيانات

### Markdown لا يظهر؟

1. تأكد من تثبيت `react-native-markdown-display`
2. تحقق من صيغة Markdown

## 📞 الدعم

راجع الملفات التوثيقية أو تواصل مع فريق التطوير.

---

**النظام جاهز للاستخدام! 🚀**

ابدأ بإنشاء أول منشور الآن!
