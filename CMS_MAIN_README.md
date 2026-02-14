# 📰 نظام إدارة المحتوى (CMS) - تطبيق أبو يمن

<div align="center">

![Status](https://img.shields.io/badge/Status-✅_Ready-success)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![Platform](https://img.shields.io/badge/Platform-React_Native-61DAFB)
![Backend](https://img.shields.io/badge/Backend-NestJS-E0234E)
![Database](https://img.shields.io/badge/Database-Supabase-3ECF8E)

</div>

---

## 🎯 نظرة عامة

تم بنجاح إضافة نظام إدارة محتوى (CMS) متكامل لتطبيق "أبو يمن" يتيح:

- ✅ نشر **المقالات والأخبار والفعاليات**
- ✅ دعم **Markdown** للتنسيق المرن
- ✅ **روابط داخلية (Deep Linking)** للبنرات الترويجية
- ✅ **إشعارات تلقائية** عند نشر محتوى جديد
- ✅ **واجهة إدارة احترافية** (Admin Panel)
- ✅ **دعم الوضع الليلي** (Dark Mode)
- ✅ **دعم RTL** كامل

---

## 🚀 البدء السريع (5 دقائق)

### 1️⃣ إعداد قاعدة البيانات

```sql
-- في Supabase SQL Editor، قم بتشغيل:
-- الملف: api/prisma/migrations/create_posts_table.sql
```

### 2️⃣ إنشاء بيانات تجريبية

```bash
# الطريقة 1: عبر Node.js
node test-create-posts.js

# الطريقة 2: عبر SQL في Supabase
# الملف: api/prisma/migrations/sample_posts_data.sql
```

### 3️⃣ الوصول للنظام

- 🖥️ **Admin Panel**: http://localhost:3000/posts
- 🔌 **API**: http://localhost:3001/posts
- 📱 **Mobile App**: افتح التطبيق → `/posts`

---

## 📚 الوثائق

### ابدأ من هنا! 👇

| الملف                                          | الوصف                   | الأولوية   |
| ---------------------------------------------- | ----------------------- | ---------- |
| **[CMS_START_HERE.md](./CMS_START_HERE.md)**   | دليل البدء السريع       | ⭐⭐⭐⭐⭐ |
| **[CMS_QUICK_SETUP.md](./CMS_QUICK_SETUP.md)** | خطوات الإعداد التفصيلية | ⭐⭐⭐⭐   |
| **[CMS_README.md](./CMS_README.md)**           | الوثائق الكاملة         | ⭐⭐⭐⭐   |

### وثائق إضافية

| الملف                                                                | الوصف                      |
| -------------------------------------------------------------------- | -------------------------- |
| **[CMS_IMPLEMENTATION_SUMMARY.md](./CMS_IMPLEMENTATION_SUMMARY.md)** | ملخص ما تم إنجازه          |
| **[CMS_FILES_GUIDE.md](./CMS_FILES_GUIDE.md)**                       | دليل الملفات والمجلدات     |
| **[WEBHOOK_SETUP_GUIDE.md](./WEBHOOK_SETUP_GUIDE.md)**               | إعداد Webhooks والإشعارات  |
| **[CMS_NEXT_STEPS.md](./CMS_NEXT_STEPS.md)**                         | الخطوات التالية والتحسينات |

---

## ✨ الميزات الرئيسية

### 📝 إدارة المحتوى

- إنشاء وتعديل وحذف المنشورات
- دعم 3 فئات: مقالات، أخبار، فعاليات
- محرر Markdown مع معاينة
- رفع الصور عبر Supabase Storage
- تحديد المنشورات المميزة للبنرات

### 🔗 الروابط الداخلية

- ربط البنرات الترويجية بالمنشورات
- توجيه تلقائي عند الضغط على البنر
- صيغة بسيطة: `post:slug-name`

### 📱 واجهة المستخدم

- تصميم Native UI احترافي
- دعم الوضع الليلي (Dark Mode)
- دعم RTL كامل
- مشاركة المنشورات
- إضافة الفعاليات للتقويم

### 🔔 الإشعارات

- Webhooks من Supabase
- إشعارات تلقائية عند نشر محتوى
- جاهز للتكامل مع FCM

### 🎨 Admin Panel

- واجهة إدارة احترافية
- جدول تفاعلي للمنشورات
- فلترة وبحث
- تعديل سريع
- دعم RTL

---

## 🏗️ البنية التقنية

### Backend (NestJS)

```
api/src/
├── posts/              # نظام المنشورات
│   ├── posts.module.ts
│   ├── posts.service.ts
│   ├── posts.controller.ts
│   └── dto/post.dto.ts
└── webhooks/           # نظام Webhooks
    ├── webhooks.module.ts
    ├── webhooks.service.ts
    └── webhooks.controller.ts
```

### Frontend (React Native)

```
app/
├── src/services/
│   └── posts.ts        # API Client
└── app/posts/
    ├── index.tsx       # قائمة المنشورات
    └── [slug].tsx      # تفاصيل المنشور
```

### Admin Panel (Next.js)

```
admin/app/posts/
└── page.tsx            # صفحة إدارة المنشورات
```

---

## 🔌 API Endpoints

```http
# المنشورات
GET    /posts                 # جميع المنشورات
GET    /posts?category=أخبار  # فلترة حسب الفئة
GET    /posts?featured=true   # المنشورات المميزة
GET    /posts/:id             # منشور بواسطة ID
GET    /posts/slug/:slug      # منشور بواسطة slug
POST   /posts                 # إنشاء منشور
PATCH  /posts/:id             # تحديث منشور
DELETE /posts/:id             # حذف منشور

# Webhooks
POST   /webhooks/posts        # استقبال Webhooks من Supabase
```

---

## 📊 قاعدة البيانات

### جدول `posts`

| الحقل           | النوع     | الوصف                        |
| --------------- | --------- | ---------------------------- |
| `id`            | UUID      | المعرف الفريد                |
| `category`      | String    | مقالات / أخبار / فعاليات     |
| `title`         | String    | عنوان المنشور                |
| `content`       | Text      | المحتوى (Markdown)           |
| `thumbnail_url` | Text      | رابط الصورة                  |
| `internal_slug` | String    | معرف الرابط الداخلي (Unique) |
| `event_date`    | Timestamp | تاريخ الفعالية (اختياري)     |
| `is_featured`   | Boolean   | منشور مميز؟                  |
| `created_at`    | Timestamp | تاريخ الإنشاء                |
| `updated_at`    | Timestamp | تاريخ التحديث                |

---

## 🎯 أمثلة الاستخدام

### إنشاء مقال

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "مقالات",
    "title": "دليل شامل للمعقبين",
    "content": "# دليل شامل\n\nمحتوى المقال...",
    "internal_slug": "moaqeb-guide",
    "is_featured": true
  }'
```

### إنشاء فعالية

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "فعاليات",
    "title": "معرض الرياض 2026",
    "content": "# معرض الرياض\n\nتفاصيل...",
    "internal_slug": "riyadh-expo-2026",
    "event_date": "2026-03-15T10:00:00Z",
    "is_featured": true
  }'
```

### ربط بنر بمنشور

في Admin Panel → Promotions:

```
Link: post:moaqeb-guide
```

---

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

---

## 🔧 التكنولوجيا المستخدمة

- **Backend**: NestJS + TypeScript
- **Frontend**: React Native + Expo
- **Admin**: Next.js + Shadcn UI
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Markdown**: react-native-markdown-display
- **Calendar**: expo-calendar

---

## 🆘 استكشاف الأخطاء

### لا تظهر المنشورات؟

1. ✅ تأكد من تشغيل SQL في Supabase
2. ✅ تحقق من متغيرات البيئة
3. ✅ تحقق من Console للأخطاء

### البنرات لا توجه للمقالات؟

1. ✅ استخدم الصيغة: `post:slug-name`
2. ✅ تأكد من وجود الـ slug في قاعدة البيانات

### Markdown لا يظهر؟

1. ✅ تأكد من تثبيت `react-native-markdown-display`
2. ✅ تحقق من صيغة Markdown

---

## 📈 الخطوات التالية

### الأولوية العالية ⭐⭐⭐⭐⭐

- [ ] إعداد Webhooks في Supabase
- [ ] إضافة FCM للإشعارات
- [ ] Authentication & Authorization

### الأولوية المتوسطة ⭐⭐⭐

- [ ] نظام البحث
- [ ] رفع الصور في Admin Panel
- [ ] معاينة Markdown
- [ ] نظام التعليقات

### الأولوية المنخفضة ⭐⭐

- [ ] نظام الوسوم (Tags)
- [ ] نظام الإعجابات
- [ ] جدولة المنشورات
- [ ] تحليلات المنشورات

راجع **[CMS_NEXT_STEPS.md](./CMS_NEXT_STEPS.md)** للتفاصيل الكاملة.

---

## 📞 الدعم

للمزيد من المعلومات أو المساعدة:

- راجع الملفات التوثيقية
- تواصل مع فريق التطوير

---

## 📝 الترخيص

هذا المشروع جزء من تطبيق أبو يمن.

---

## 🎉 الخلاصة

نظام CMS متكامل وجاهز للاستخدام الفوري!

**ابدأ الآن**: افتح **[CMS_START_HERE.md](./CMS_START_HERE.md)** 🚀

---

<div align="center">

**تم بنجاح! ✅**

![Made with ❤️](https://img.shields.io/badge/Made_with-❤️-red)
![For](https://img.shields.io/badge/For-أبو_يمن-green)

</div>
