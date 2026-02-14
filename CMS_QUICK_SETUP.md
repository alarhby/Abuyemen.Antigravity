# دليل الإعداد السريع - نظام CMS

## الخطوة 1: إعداد قاعدة البيانات في Supabase

1. افتح Supabase Dashboard: https://supabase.com/dashboard
2. اختر مشروعك
3. اذهب إلى **SQL Editor**
4. انسخ والصق المحتوى من: `api/prisma/migrations/create_posts_table.sql`
5. اضغط **Run** لتنفيذ الـ SQL

## الخطوة 2: تشغيل الـ Backend

```bash
cd api
npm run start:dev
```

الـ API سيعمل على: http://localhost:3001

## الخطوة 3: تشغيل Admin Panel

```bash
cd admin
npm run dev
```

Admin Panel سيعمل على: http://localhost:3000

## الخطوة 4: تشغيل التطبيق

```bash
cd app
npx expo start
```

## الخطوة 5: إنشاء أول منشور

### عبر Admin Panel:

1. افتح http://localhost:3000/posts
2. اضغط "إضافة منشور"
3. املأ النموذج:
   - **الفئة**: مقالات
   - **العنوان**: مرحباً بكم في أبو يمن
   - **Slug**: (يتم توليده تلقائياً)
   - **المحتوى**:

   ```markdown
   # مرحباً بكم

   هذا أول منشور في نظام إدارة المحتوى.

   ## المميزات

   - دعم Markdown
   - روابط داخلية
   - إشعارات تلقائية
   ```

   - **منشور مميز**: ✓ (لعرضه في البنرات)

4. اضغط "إنشاء"

### عبر API مباشرة:

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "مقالات",
    "title": "مرحباً بكم في أبو يمن",
    "content": "# مرحباً بكم\n\nهذا أول منشور...",
    "internal_slug": "welcome-to-abuyemen",
    "is_featured": true
  }'
```

## الخطوة 6: إنشاء بنر يوجه للمنشور

1. افتح http://localhost:3000/promotions
2. أنشئ بنر جديد:
   - **Title**: اقرأ مقالنا الجديد
   - **Description**: مرحباً بكم في أبو يمن
   - **Link**: `post:welcome-to-abuyemen`
   - **Image URL**: رابط صورة جذابة
   - **Active**: ✓

## الخطوة 7: اختبار في التطبيق

1. افتح التطبيق
2. في الصفحة الرئيسية، ستظهر البنرات
3. اضغط على البنر → سيتم توجيهك لصفحة المقال
4. أو اذهب مباشرة إلى `/posts` لعرض جميع المنشورات

## الخطوة 8 (اختياري): إعداد Webhooks

1. في Supabase Dashboard → Database → Webhooks
2. أنشئ Webhook جديد:
   - **Name**: Post Created Notification
   - **Table**: posts
   - **Events**: INSERT
   - **Type**: HTTP Request
   - **Method**: POST
   - **URL**: `https://your-api.com/webhooks/posts`
   - **HTTP Headers**:
     ```
     x-webhook-secret: your-secret-here
     ```

3. أضف في `.env`:

```env
WEBHOOK_SECRET=your-secret-here
```

## اختبار سريع

### 1. اختبار API:

```bash
# الحصول على جميع المنشورات
curl http://localhost:3001/posts

# الحصول على منشور بواسطة slug
curl http://localhost:3001/posts/slug/welcome-to-abuyemen

# الحصول على المنشورات المميزة
curl http://localhost:3001/posts?featured=true
```

### 2. اختبار في التطبيق:

- افتح التطبيق
- اذهب إلى `/posts`
- يجب أن ترى المنشور الذي أنشأته
- اضغط عليه لعرض التفاصيل

### 3. اختبار Deep Linking:

- أنشئ بنر بالرابط `post:welcome-to-abuyemen`
- اضغط على البنر في الصفحة الرئيسية
- يجب أن يتم توجيهك لصفحة المقال

## استكشاف الأخطاء

### المشكلة: لا تظهر المنشورات في التطبيق

**الحل:**

1. تأكد من تشغيل API على http://localhost:3001
2. تحقق من `EXPO_PUBLIC_API_URL` في `.env`
3. تحقق من Console للأخطاء

### المشكلة: خطأ 500 عند إنشاء منشور

**الحل:**

1. تأكد من تشغيل SQL في Supabase
2. تحقق من متغيرات البيئة:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

### المشكلة: البنرات لا توجه للمقالات

**الحل:**

1. تأكد من استخدام الصيغة `post:slug-name`
2. تحقق من وجود الـ slug في قاعدة البيانات
3. تحقق من Console للأخطاء

## الملفات المهمة

- **Backend**: `api/src/posts/`
- **Frontend**: `app/app/posts/`
- **Admin**: `admin/app/posts/page.tsx`
- **Service**: `app/src/services/posts.ts`
- **SQL**: `api/prisma/migrations/create_posts_table.sql`

## الخطوات التالية

1. ✅ إضافة المزيد من المنشورات
2. ✅ إنشاء فعاليات مع تواريخ
3. ✅ إضافة صور للمنشورات
4. ⏳ إعداد FCM للإشعارات
5. ⏳ إضافة نظام التعليقات (اختياري)
6. ⏳ إضافة نظام الإعجابات (اختياري)

## دعم

للمزيد من المعلومات، راجع `CMS_README.md`
