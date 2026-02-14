# 📂 دليل الملفات - نظام CMS

## 📋 الملفات التوثيقية

### ابدأ من هنا! 👇

1. **[CMS_START_HERE.md](./CMS_START_HERE.md)** - دليل البدء السريع (5 دقائق)
2. **[CMS_QUICK_SETUP.md](./CMS_QUICK_SETUP.md)** - خطوات الإعداد التفصيلية
3. **[CMS_README.md](./CMS_README.md)** - الوثائق الكاملة والشاملة
4. **[CMS_IMPLEMENTATION_SUMMARY.md](./CMS_IMPLEMENTATION_SUMMARY.md)** - ملخص ما تم إنجازه
5. **[WEBHOOK_SETUP_GUIDE.md](./WEBHOOK_SETUP_GUIDE.md)** - دليل إعداد Webhooks

---

## 🔧 ملفات Backend (NestJS)

### Posts Module

```
api/src/posts/
├── posts.module.ts          # تعريف الـ Module
├── posts.service.ts         # منطق الأعمال (CRUD)
├── posts.controller.ts      # API Endpoints
└── dto/
    └── post.dto.ts          # Data Transfer Objects
```

### Webhooks Module

```
api/src/webhooks/
├── webhooks.module.ts       # تعريف الـ Module
├── webhooks.service.ts      # معالجة Webhooks
└── webhooks.controller.ts   # استقبال Webhooks
```

### Database

```
api/prisma/migrations/
├── create_posts_table.sql   # إنشاء جدول posts
└── sample_posts_data.sql    # بيانات تجريبية
```

### Configuration

```
api/src/
└── app.module.ts            # تسجيل Modules (محدث)
```

---

## 📱 ملفات Frontend (React Native)

### Services

```
app/src/services/
└── posts.ts                 # API Client للمنشورات
```

### Screens

```
app/app/posts/
├── index.tsx                # قائمة المنشورات
└── [slug].tsx               # تفاصيل المنشور
```

### Components

```
app/components/mycomponent/
└── PromotionBanner.tsx      # بنرات ترويجية (محدث)
```

---

## 💻 ملفات Admin Panel (Next.js)

### Pages

```
admin/app/posts/
└── page.tsx                 # صفحة إدارة المنشورات
```

### Components

```
admin/components/
└── app-sidebar.tsx          # القائمة الجانبية (محدث)
```

---

## 🧪 ملفات الاختبار

```
test-create-posts.js         # سكريبت لإنشاء منشورات تجريبية
```

---

## 📊 جدول الملفات حسب الأهمية

| الملف                      | الأهمية    | الوصف                |
| -------------------------- | ---------- | -------------------- |
| `CMS_START_HERE.md`        | ⭐⭐⭐⭐⭐ | ابدأ من هنا!         |
| `create_posts_table.sql`   | ⭐⭐⭐⭐⭐ | ضروري لإنشاء الجدول  |
| `posts.service.ts`         | ⭐⭐⭐⭐   | منطق الأعمال الرئيسي |
| `posts.controller.ts`      | ⭐⭐⭐⭐   | API Endpoints        |
| `app/app/posts/[slug].tsx` | ⭐⭐⭐⭐   | عرض المنشورات        |
| `admin/app/posts/page.tsx` | ⭐⭐⭐⭐   | إدارة المنشورات      |
| `webhooks.service.ts`      | ⭐⭐⭐     | إشعارات تلقائية      |
| `sample_posts_data.sql`    | ⭐⭐       | بيانات تجريبية       |
| `test-create-posts.js`     | ⭐⭐       | اختبار سريع          |

---

## 🎯 ملفات حسب المهمة

### إعداد قاعدة البيانات

1. `api/prisma/migrations/create_posts_table.sql`
2. `api/prisma/migrations/sample_posts_data.sql` (اختياري)

### تطوير Backend

1. `api/src/posts/posts.service.ts`
2. `api/src/posts/posts.controller.ts`
3. `api/src/posts/dto/post.dto.ts`
4. `api/src/webhooks/webhooks.service.ts`

### تطوير Frontend

1. `app/src/services/posts.ts`
2. `app/app/posts/index.tsx`
3. `app/app/posts/[slug].tsx`
4. `app/components/mycomponent/PromotionBanner.tsx`

### تطوير Admin Panel

1. `admin/app/posts/page.tsx`
2. `admin/components/app-sidebar.tsx`

### الاختبار

1. `test-create-posts.js`

---

## 🔍 كيفية العثور على ملف معين

### أريد تعديل API Endpoints

📁 `api/src/posts/posts.controller.ts`

### أريد تعديل منطق الأعمال

📁 `api/src/posts/posts.service.ts`

### أريد تعديل واجهة المنشورات

📁 `app/app/posts/index.tsx`

### أريد تعديل صفحة تفاصيل المنشور

📁 `app/app/posts/[slug].tsx`

### أريد تعديل Admin Panel

📁 `admin/app/posts/page.tsx`

### أريد تعديل البنرات

📁 `app/components/mycomponent/PromotionBanner.tsx`

### أريد تعديل Webhooks

📁 `api/src/webhooks/webhooks.service.ts`

### أريد إضافة بيانات تجريبية

📁 `api/prisma/migrations/sample_posts_data.sql`  
أو  
📁 `test-create-posts.js`

---

## 📝 ملاحظات مهمة

### الملفات المحدثة (ليست جديدة)

- ✏️ `api/src/app.module.ts` - تم إضافة PostsModule و WebhooksModule
- ✏️ `app/components/mycomponent/PromotionBanner.tsx` - تم إضافة دعم `post:` links
- ✏️ `admin/components/app-sidebar.tsx` - تم إضافة رابط "إدارة المحتوى"

### الملفات الجديدة (تم إنشاؤها)

- ✨ جميع الملفات في `api/src/posts/`
- ✨ جميع الملفات في `api/src/webhooks/`
- ✨ جميع الملفات في `app/app/posts/`
- ✨ `app/src/services/posts.ts`
- ✨ `admin/app/posts/page.tsx`
- ✨ جميع ملفات SQL في `api/prisma/migrations/`
- ✨ جميع الملفات التوثيقية (CMS\_\*.md)

---

## 🚀 الملفات الضرورية للتشغيل

### الحد الأدنى للتشغيل:

1. ✅ `create_posts_table.sql` - تشغيل في Supabase
2. ✅ جميع ملفات `api/src/posts/`
3. ✅ `api/src/app.module.ts` - التحديث
4. ✅ `app/src/services/posts.ts`
5. ✅ `app/app/posts/[slug].tsx`

### للحصول على التجربة الكاملة:

- ✅ جميع الملفات المذكورة أعلاه
- ✅ `admin/app/posts/page.tsx`
- ✅ `api/src/webhooks/` (للإشعارات)
- ✅ `sample_posts_data.sql` (للبيانات التجريبية)

---

## 📞 الدعم

إذا كنت تبحث عن ملف معين ولا تجده، راجع:

- **[CMS_IMPLEMENTATION_SUMMARY.md](./CMS_IMPLEMENTATION_SUMMARY.md)** - قائمة كاملة بجميع الملفات

---

**نصيحة**: ابدأ من `CMS_START_HERE.md` للحصول على تجربة سريعة! 🚀
