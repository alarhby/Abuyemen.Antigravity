# إعداد Webhooks في Supabase لنظام CMS

## نظرة عامة

الـ Webhooks تسمح لـ Supabase بإرسال إشعار تلقائي إلى الـ API الخاص بك عند إضافة منشور جديد، مما يتيح إرسال Push Notifications للمستخدمين.

---

## الخطوات التفصيلية

### 1. الوصول إلى Webhooks في Supabase

1. افتح [Supabase Dashboard](https://supabase.com/dashboard)
2. اختر مشروعك
3. من القائمة الجانبية، اذهب إلى **Database**
4. اضغط على **Webhooks** (في الأسفل)

### 2. إنشاء Webhook جديد

اضغط على **Create a new hook** أو **Enable Webhooks**

### 3. تكوين الـ Webhook

املأ النموذج بالمعلومات التالية:

#### أ) معلومات أساسية

- **Name**: `post_created_notification`
- **Table**: `posts`
- **Events**: حدد `Insert` فقط

#### ب) HTTP Request Configuration

- **Type**: `HTTP Request`
- **Method**: `POST`
- **URL**:
  - للتطوير المحلي: `http://localhost:3001/webhooks/posts`
  - للإنتاج: `https://your-api-domain.com/webhooks/posts`

#### ج) HTTP Headers

أضف Header للأمان:

```
x-webhook-secret: your-secure-secret-key-here
```

**مهم**: استخدم مفتاح سري قوي وفريد!

#### د) Payload Template (اختياري)

يمكنك ترك هذا فارغاً، سيتم إرسال البيانات الكاملة تلقائياً.

### 4. حفظ الـ Webhook

اضغط **Create webhook** أو **Confirm**

---

## إعداد Backend للاستقبال

### 1. إضافة المتغير البيئي

في ملف `.env` الخاص بالـ API:

```env
WEBHOOK_SECRET=your-secure-secret-key-here
```

**ملاحظة**: يجب أن يكون نفس المفتاح المستخدم في Supabase!

### 2. التحقق من الكود

الكود موجود بالفعل في:

- `api/src/webhooks/webhooks.controller.ts`
- `api/src/webhooks/webhooks.service.ts`

### 3. إعادة تشغيل الـ API

```bash
cd api
npm run start:dev
```

---

## اختبار الـ Webhook

### الطريقة 1: إنشاء منشور عبر Admin Panel

1. افتح http://localhost:3000/posts
2. أنشئ منشور جديد
3. تحقق من console الـ API، يجب أن ترى:
   ```
   Received webhook: { type: 'INSERT', table: 'posts', ... }
   Sending notification for new post: عنوان المنشور
   ```

### الطريقة 2: إنشاء منشور عبر SQL

في Supabase SQL Editor:

```sql
INSERT INTO posts (category, title, content, internal_slug, is_featured)
VALUES ('أخبار', 'اختبار Webhook', '# اختبار', 'test-webhook', true);
```

### الطريقة 3: اختبار يدوي

في Supabase Dashboard → Database → Webhooks:

- اضغط على الـ Webhook الذي أنشأته
- اضغط **Send test webhook**

---

## استكشاف الأخطاء

### المشكلة 1: Webhook لا يصل للـ API

**الحلول**:

1. تأكد من أن الـ API يعمل
2. تحقق من الـ URL في Supabase
3. للتطوير المحلي، استخدم [ngrok](https://ngrok.com/) لعمل tunnel:
   ```bash
   ngrok http 3001
   # استخدم الـ URL الذي يظهر في Supabase
   ```

### المشكلة 2: خطأ 401 Unauthorized

**الحل**: تأكد من أن `WEBHOOK_SECRET` في `.env` يطابق الـ Header في Supabase

### المشكلة 3: الـ Webhook يصل لكن لا يعمل

**الحل**: تحقق من console الـ API للأخطاء

---

## هيكل Payload المستلم

عند إضافة منشور جديد، سيتم إرسال:

```json
{
  "type": "INSERT",
  "table": "posts",
  "record": {
    "id": "uuid-here",
    "category": "مقالات",
    "title": "عنوان المنشور",
    "content": "المحتوى...",
    "internal_slug": "article-slug",
    "is_featured": true,
    "created_at": "2026-02-13T19:00:00Z",
    "updated_at": "2026-02-13T19:00:00Z"
  },
  "schema": "public",
  "old_record": null
}
```

---

## إضافة FCM للإشعارات الفعلية

حالياً، الكود يطبع الإشعار في console. لإرسال إشعارات فعلية:

### 1. تثبيت Firebase Admin SDK

```bash
cd api
npm install firebase-admin
```

### 2. إضافة Firebase Configuration

في `.env`:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@...
```

### 3. تحديث Webhooks Service

في `api/src/webhooks/webhooks.service.ts`:

```typescript
import * as admin from "firebase-admin";

// في constructor
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  }),
});

// في sendPostNotification
await admin.messaging().sendToTopic("all-users", {
  notification: {
    title: "محتوى جديد في أبو يمن",
    body: post.title,
  },
  data: {
    type: "post",
    slug: post.internal_slug,
  },
});
```

---

## نصائح للإنتاج

1. **استخدم HTTPS**: لا تستخدم HTTP في الإنتاج
2. **مفتاح سري قوي**: استخدم مفتاح معقد وطويل
3. **Rate Limiting**: أضف حماية ضد الطلبات الكثيرة
4. **Logging**: سجل جميع الـ Webhooks المستلمة
5. **Retry Logic**: أضف منطق لإعادة المحاولة في حال الفشل

---

## الخلاصة

بعد إعداد الـ Webhooks:

- ✅ سيتم إرسال إشعار تلقائي عند إضافة منشور
- ✅ يمكن إرسال Push Notifications للمستخدمين
- ✅ النظام يعمل بشكل تلقائي بالكامل

---

## المراجع

- [Supabase Webhooks Documentation](https://supabase.com/docs/guides/database/webhooks)
- [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging)
- [ngrok Documentation](https://ngrok.com/docs)
