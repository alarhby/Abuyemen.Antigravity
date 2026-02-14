# نظام إدارة المحتوى (CMS) - تطبيق أبو يمن

## نظرة عامة

تم إضافة نظام إدارة محتوى مصغر يتيح نشر المقالات والأخبار والفعاليات مع دعم الروابط الداخلية (Deep Linking) للبنرات الترويجية.

## 1️⃣ هيكلة قاعدة البيانات

### جدول `posts` في Supabase

```sql
-- تشغيل هذا الملف في Supabase SQL Editor
-- الموقع: api/prisma/migrations/create_posts_table.sql
```

الحقول:

- `id`: UUID (Primary Key)
- `category`: String (مقالات، أخبار، فعاليات)
- `title`: String (عنوان المنشور)
- `content`: Text (بصيغة Markdown)
- `thumbnail_url`: Text (رابط الصورة من Supabase Storage)
- `internal_slug`: String (Unique) - معرف الرابط الداخلي
- `event_date`: Timestamp (للفعاليات)
- `is_featured`: Boolean (للظهور في البنرات)
- `created_at`: Timestamp
- `updated_at`: Timestamp

### خطوات التنفيذ في Supabase:

1. افتح Supabase Dashboard
2. اذهب إلى SQL Editor
3. انسخ محتوى الملف `api/prisma/migrations/create_posts_table.sql`
4. قم بتشغيل الـ SQL

## 2️⃣ API Endpoints (NestJS)

### إنشاء منشور جديد

```http
POST /posts
Content-Type: application/json

{
  "category": "مقالات",
  "title": "عنوان المقال",
  "content": "# محتوى بصيغة Markdown\n\nهذا مثال...",
  "thumbnail_url": "https://...",
  "internal_slug": "article-slug-2026",
  "is_featured": true
}
```

### الحصول على جميع المنشورات

```http
GET /posts
GET /posts?category=أخبار
GET /posts?featured=true
```

### الحصول على منشور بواسطة Slug

```http
GET /posts/slug/article-slug-2026
```

### تحديث منشور

```http
PATCH /posts/{id}
Content-Type: application/json

{
  "title": "عنوان محدث"
}
```

### حذف منشور

```http
DELETE /posts/{id}
```

## 3️⃣ واجهة التطبيق (React Native)

### الصفحات المتاحة:

1. **قائمة المنشورات**: `/posts`
   - عرض جميع المنشورات
   - فلترة حسب الفئة
   - Pull to refresh

2. **تفاصيل المنشور**: `/posts/[slug]`
   - عرض المحتوى بصيغة Markdown
   - زر المشاركة
   - زر إضافة للتقويم (للفعاليات)
   - دعم الوضع الليلي

### استخدام الـ Service:

```typescript
import { postsService } from "@/src/services/posts";

// الحصول على جميع المنشورات
const posts = await postsService.getPosts();

// الحصول على منشورات مميزة
const featured = await postsService.getFeaturedPosts();

// الحصول على منشور بواسطة slug
const post = await postsService.getPostBySlug("article-slug-2026");
```

## 4️⃣ نظام الروابط الداخلية (Deep Linking)

### ربط البنرات بالمقالات:

عند إنشاء بنر ترويجي في لوحة الإدارة، استخدم الصيغة التالية في حقل الرابط:

```
post:article-slug-2026
```

سيتم تحويل المستخدم تلقائياً إلى صفحة تفاصيل المقال عند الضغط على البنر.

### أمثلة على الروابط الداخلية:

- `post:event-riyadh-2026` → `/posts/event-riyadh-2026`
- `post:news-update-jan` → `/posts/news-update-jan`
- `/shein/sandryla` → صفحة عادية في التطبيق

## 5️⃣ نظام الإشعارات (Webhooks)

### إعداد Webhook في Supabase:

1. اذهب إلى Database → Webhooks في Supabase
2. أنشئ Webhook جديد:
   - **Name**: Post Created Notification
   - **Table**: posts
   - **Events**: INSERT
   - **Type**: HTTP Request
   - **Method**: POST
   - **URL**: `https://your-api.com/webhooks/posts`
   - **HTTP Headers**:
     ```
     x-webhook-secret: your-webhook-secret
     ```

3. أضف المتغير البيئي في `.env`:

```env
WEBHOOK_SECRET=your-webhook-secret
```

### كيفية عمل الإشعارات:

1. عند إضافة منشور جديد في Supabase
2. يتم إرسال Webhook إلى `/webhooks/posts`
3. يتم إرسال إشعار Push Notification لجميع المستخدمين
4. الإشعار يحتوي على:
   - عنوان المقال
   - رابط داخلي للمقال (slug)
   - نوع المحتوى (category)

## 6️⃣ تنسيق المحتوى (Markdown)

### أمثلة على تنسيق Markdown:

```markdown
# عنوان رئيسي

## عنوان فرعي

هذا **نص عريض** وهذا _نص مائل_.

- قائمة نقطية
- عنصر آخر

1. قائمة مرقمة
2. عنصر آخر

[رابط خارجي](https://example.com)

![صورة](https://example.com/image.jpg)
```

## 7️⃣ الحزم المطلوبة

تم تثبيت الحزم التالية:

```bash
npm install react-native-markdown-display expo-calendar
```

## 8️⃣ أمثلة على الاستخدام

### مثال 1: إنشاء مقال

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "مقالات",
    "title": "دليل شامل للمعقبين في السعودية",
    "content": "# مقدمة\n\nهذا دليل شامل...",
    "thumbnail_url": "https://...",
    "internal_slug": "moaqeb-guide-2026",
    "is_featured": true
  }'
```

### مثال 2: إنشاء فعالية

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "فعاليات",
    "title": "معرض الرياض التقني 2026",
    "content": "# معرض الرياض التقني\n\nانضم إلينا...",
    "thumbnail_url": "https://...",
    "internal_slug": "riyadh-tech-expo-2026",
    "event_date": "2026-03-15T10:00:00Z",
    "is_featured": true
  }'
```

### مثال 3: إنشاء بنر يوجه لمقال

في لوحة الإدارة → Promotions:

- **Title**: اكتشف دليل المعقبين
- **Description**: دليل شامل لجميع خدمات المعقبين
- **Link**: `post:moaqeb-guide-2026`
- **Image**: رفع صورة جذابة

## 9️⃣ الملفات المنشأة

### Backend (NestJS):

- `api/src/posts/posts.module.ts`
- `api/src/posts/posts.service.ts`
- `api/src/posts/posts.controller.ts`
- `api/src/posts/dto/post.dto.ts`
- `api/src/webhooks/webhooks.module.ts`
- `api/src/webhooks/webhooks.service.ts`
- `api/src/webhooks/webhooks.controller.ts`
- `api/prisma/migrations/create_posts_table.sql`

### Frontend (React Native):

- `app/src/services/posts.ts`
- `app/app/posts/index.tsx`
- `app/app/posts/[slug].tsx`
- `app/components/mycomponent/PromotionBanner.tsx` (محدث)

## 🔟 الخطوات التالية

1. ✅ تشغيل SQL في Supabase لإنشاء الجدول
2. ✅ إعادة تشغيل الـ API
3. ✅ تثبيت الحزم في التطبيق
4. ⏳ إعداد Webhook في Supabase
5. ⏳ إضافة FCM للإشعارات (اختياري)
6. ⏳ إنشاء واجهة إدارة في Admin Panel

## 📝 ملاحظات

- المحتوى يدعم RTL بشكل كامل
- الوضع الليلي مدعوم في جميع الصفحات
- الصور يتم رفعها عبر Supabase Storage
- الروابط الداخلية تعمل مع React Navigation
- الفعاليات يمكن إضافتها للتقويم مباشرة

## 🆘 استكشاف الأخطاء

### المشكلة: لا تظهر المنشورات

- تأكد من تشغيل SQL في Supabase
- تحقق من متغيرات البيئة (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
- تحقق من RLS Policies في Supabase

### المشكلة: الروابط الداخلية لا تعمل

- تأكد من استخدام الصيغة `post:slug-name`
- تحقق من وجود الـ slug في قاعدة البيانات

### المشكلة: Markdown لا يظهر بشكل صحيح

- تأكد من تثبيت `react-native-markdown-display`
- تحقق من صيغة Markdown في المحتوى
