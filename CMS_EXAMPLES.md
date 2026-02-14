# 💡 أمثلة عملية - نظام CMS

## 📋 فهرس الأمثلة

1. [إنشاء منشور عبر API](#1-إنشاء-منشور-عبر-api)
2. [إنشاء منشور عبر Admin Panel](#2-إنشاء-منشور-عبر-admin-panel)
3. [ربط بنر بمنشور](#3-ربط-بنر-بمنشور)
4. [عرض المنشورات في التطبيق](#4-عرض-المنشورات-في-التطبيق)
5. [إضافة فعالية للتقويم](#5-إضافة-فعالية-للتقويم)
6. [مشاركة منشور](#6-مشاركة-منشور)
7. [استخدام Markdown](#7-استخدام-markdown)

---

## 1. إنشاء منشور عبر API

### مثال 1: مقال بسيط

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "مقالات",
    "title": "كيف تختار المعقب المناسب؟",
    "content": "# كيف تختار المعقب المناسب؟\n\n## المقدمة\n\nاختيار المعقب المناسب أمر مهم...\n\n## النصائح\n\n1. تحقق من الترخيص\n2. اقرأ التقييمات\n3. قارن الأسعار",
    "internal_slug": "how-to-choose-moaqeb",
    "is_featured": false
  }'
```

### مثال 2: خبر مع صورة

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "أخبار",
    "title": "تحديث جديد في نظام أبشر",
    "content": "# تحديث جديد في نظام أبشر\n\nأعلنت وزارة الداخلية...",
    "thumbnail_url": "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800",
    "internal_slug": "absher-update-2026",
    "is_featured": true
  }'
```

### مثال 3: فعالية مع تاريخ

```bash
curl -X POST http://localhost:3001/posts \
  -H "Content-Type: application/json" \
  -d '{
    "category": "فعاليات",
    "title": "ورشة عمل: التحول الرقمي",
    "content": "# ورشة عمل: التحول الرقمي\n\n## عن الفعالية\n\nورشة عمل مجانية...\n\n## التسجيل\n\nسجل الآن!",
    "thumbnail_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
    "internal_slug": "digital-transformation-workshop",
    "event_date": "2026-03-20T14:00:00Z",
    "is_featured": true
  }'
```

---

## 2. إنشاء منشور عبر Admin Panel

### الخطوات:

1. **افتح Admin Panel**

   ```
   http://localhost:3000/posts
   ```

2. **اضغط "إضافة منشور"**

3. **املأ النموذج**:
   - **الفئة**: اختر من القائمة المنسدلة
   - **العنوان**: "دليل شامل لخدمات المعقبين"
   - **Slug**: سيتم توليده تلقائياً → `dlyl-shaml-lkhdmat-almqybn`
   - **رابط الصورة**: `https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800`
   - **المحتوى**:

     ```markdown
     # دليل شامل لخدمات المعقبين

     ## المقدمة

     خدمات المعقبين توفر الوقت والجهد...

     ## أنواع الخدمات

     ### 1. خدمات الجوازات

     - تجديد الجوازات
     - استخراج تأشيرات

     ### 2. خدمات المرور

     - رخص القيادة
     - نقل الملكية
     ```

   - **منشور مميز**: ✓ (إذا أردت ظهوره في البنرات)

4. **اضغط "إنشاء"**

---

## 3. ربط بنر بمنشور

### السيناريو: لديك مقال بـ slug: `moaqeb-guide`

### الخطوات:

1. **افتح صفحة البنرات**

   ```
   http://localhost:3000/promotions
   ```

2. **أنشئ بنر جديد**:
   - **Title**: "اقرأ دليلنا الشامل"
   - **Description**: "كل ما تحتاج معرفته عن المعقبين"
   - **Link**: `post:moaqeb-guide` ⬅️ **مهم!**
   - **Image URL**: رابط صورة جذابة
   - **Active**: ✓

3. **احفظ البنر**

4. **اختبر في التطبيق**:
   - افتح التطبيق
   - في الصفحة الرئيسية، سترى البنر
   - اضغط على البنر → سيتم توجيهك لصفحة المقال مباشرة!

---

## 4. عرض المنشورات في التطبيق

### في الكود (React Native):

```typescript
import { postsService } from '@/src/services/posts';
import { useRouter } from 'expo-router';

function MyComponent() {
  const router = useRouter();
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    // جلب جميع المنشورات
    const allPosts = await postsService.getPosts();
    setPosts(allPosts);

    // أو جلب منشورات فئة معينة
    const articles = await postsService.getPosts('مقالات');

    // أو جلب المنشورات المميزة فقط
    const featured = await postsService.getFeaturedPosts();
  };

  const handlePostPress = (post) => {
    // التوجيه لصفحة تفاصيل المنشور
    router.push(`/posts/${post.internal_slug}`);
  };

  return (
    <FlatList
      data={posts}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => handlePostPress(item)}>
          <Text>{item.title}</Text>
        </TouchableOpacity>
      )}
    />
  );
}
```

### التوجيه المباشر:

```typescript
// التوجيه لمنشور معين
router.push("/posts/moaqeb-guide");

// أو من خلال البنر
const handleBannerPress = (link) => {
  if (link.startsWith("post:")) {
    const slug = link.replace("post:", "");
    router.push(`/posts/${slug}`);
  }
};
```

---

## 5. إضافة فعالية للتقويم

### في صفحة تفاصيل المنشور:

عند عرض فعالية (category === 'فعاليات')، سيظهر زر "إضافة للتقويم":

```typescript
// الكود موجود في: app/app/posts/[slug].tsx

const handleAddToCalendar = async () => {
  // طلب الإذن
  const { status } = await Calendar.requestCalendarPermissionsAsync();

  if (status === "granted") {
    // إضافة الفعالية
    await Calendar.createEventAsync(defaultCalendar.id, {
      title: post.title,
      startDate: new Date(post.event_date),
      endDate: new Date(eventDate.getTime() + 2 * 60 * 60 * 1000),
      notes: post.content.substring(0, 200),
    });
  }
};
```

### التجربة للمستخدم:

1. المستخدم يفتح فعالية
2. يرى زر "إضافة للتقويم"
3. يضغط على الزر
4. يتم طلب الإذن (أول مرة فقط)
5. تتم إضافة الفعالية لتقويم الجهاز
6. يظهر إشعار نجاح

---

## 6. مشاركة منشور

### في صفحة تفاصيل المنشور:

```typescript
// الكود موجود في: app/app/posts/[slug].tsx

const handleShare = async () => {
  try {
    await Share.share({
      message: `${post.title}\n\nاقرأ المزيد في تطبيق أبو يمن`,
      title: post.title,
    });
  } catch (error) {
    console.error("Share Error:", error);
  }
};
```

### التجربة للمستخدم:

1. المستخدم يفتح منشور
2. يضغط على زر "مشاركة"
3. تظهر قائمة المشاركة (WhatsApp, Twitter, إلخ)
4. يختار التطبيق المطلوب
5. يتم مشاركة المنشور

---

## 7. استخدام Markdown

### أمثلة على التنسيق:

#### مثال 1: مقال بسيط

```markdown
# عنوان المقال

## المقدمة

هذا مقال عن **موضوع مهم** يتناول _عدة نقاط_.

## النقاط الرئيسية

1. النقطة الأولى
2. النقطة الثانية
3. النقطة الثالثة

## الخلاصة

في الختام، نستنتج أن...
```

#### مثال 2: مقال مع قوائم وروابط

```markdown
# دليل التسوق الإلكتروني

## المقدمة

التسوق الإلكتروني أصبح **ضرورة** في عصرنا الحالي.

## المميزات

- توفير الوقت
- مقارنة الأسعار بسهولة
- التوصيل للمنزل
- عروض حصرية

## المواقع الموصى بها

1. [أمازون](https://amazon.com)
2. [نون](https://noon.com)
3. [سوق](https://souq.com)

## نصائح الأمان

> **تنبيه**: تأكد دائماً من أمان الموقع قبل الشراء.

### كيف تتحقق؟

- ابحث عن رمز القفل 🔒
- تحقق من رابط الموقع (https)
- اقرأ تقييمات المستخدمين
```

#### مثال 3: مقال مع صور

```markdown
# معرض الصور

## الصورة الرئيسية

![صورة المعرض](https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800)

## التفاصيل

المعرض يحتوي على...

## صور إضافية

![صورة 1](https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400)
![صورة 2](https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=400)
```

#### مثال 4: مقال تقني مع كود

```markdown
# دليل المطورين

## مقدمة

هذا دليل للمطورين...

## مثال على الكود

للحصول على المنشورات:

\`\`\`javascript
const posts = await postsService.getPosts();
console.log(posts);
\`\`\`

## الخلاصة

استخدم الكود أعلاه...
```

---

## 🎯 سيناريوهات كاملة

### السيناريو 1: نشر خبر عاجل

1. **إنشاء الخبر**:

   ```bash
   curl -X POST http://localhost:3001/posts \
     -H "Content-Type: application/json" \
     -d '{
       "category": "أخبار",
       "title": "🔴 عاجل: تحديث مهم في نظام الإقامات",
       "content": "# عاجل\n\nتم الإعلان عن...",
       "internal_slug": "breaking-iqama-update",
       "is_featured": true
     }'
   ```

2. **إنشاء بنر**:
   - Link: `post:breaking-iqama-update`
   - Title: "خبر عاجل!"

3. **النتيجة**:
   - يظهر البنر في الصفحة الرئيسية
   - عند الضغط → توجيه للخبر
   - يتم إرسال إشعار (إذا تم إعداد Webhooks)

### السيناريو 2: الإعلان عن فعالية

1. **إنشاء الفعالية**:

   ```bash
   curl -X POST http://localhost:3001/posts \
     -H "Content-Type: application/json" \
     -d '{
       "category": "فعاليات",
       "title": "ملتقى المعقبين السنوي 2026",
       "content": "# ملتقى المعقبين\n\n## التفاصيل\n\n...",
       "internal_slug": "moaqeb-annual-meetup-2026",
       "event_date": "2026-04-10T09:00:00Z",
       "is_featured": true
     }'
   ```

2. **إنشاء بنر**:
   - Link: `post:moaqeb-annual-meetup-2026`
   - Image: صورة جذابة للفعالية

3. **تجربة المستخدم**:
   - يرى البنر → يضغط عليه
   - يقرأ تفاصيل الفعالية
   - يضغط "إضافة للتقويم"
   - يشارك الفعالية مع أصدقائه

### السيناريو 3: سلسلة مقالات

1. **المقال الأول**:

   ```bash
   curl -X POST http://localhost:3001/posts \
     -d '{
       "title": "دليل المعقبين - الجزء 1: البداية",
       "content": "# الجزء 1\n\n...\n\n[اقرأ الجزء التالي](post:moaqeb-guide-part-2)",
       "internal_slug": "moaqeb-guide-part-1"
     }'
   ```

2. **المقال الثاني**:
   ```bash
   curl -X POST http://localhost:3001/posts \
     -d '{
       "title": "دليل المعقبين - الجزء 2: الخدمات",
       "content": "# الجزء 2\n\n...\n\n[العودة للجزء الأول](post:moaqeb-guide-part-1)",
       "internal_slug": "moaqeb-guide-part-2"
     }'
   ```

---

## 🔧 نصائح عملية

### 1. اختيار Slug جيد

- ✅ `moaqeb-services-guide-2026`
- ❌ `مقال-1` أو `post123`

### 2. كتابة محتوى جيد

- استخدم عناوين واضحة (H1, H2, H3)
- أضف قوائم للنقاط المهمة
- استخدم **التنسيق** لإبراز المهم
- أضف روابط مفيدة

### 3. الصور

- استخدم صور عالية الجودة
- حجم مناسب (800-1200px عرض)
- من مصادر موثوقة (Unsplash, Pexels)

### 4. المنشورات المميزة

- اجعل فقط المحتوى المهم مميزاً
- لا تجعل كل المنشورات مميزة
- حدّث البنرات بانتظام

---

## 📞 الدعم

للمزيد من الأمثلة، راجع:

- **[CMS_README.md](./CMS_README.md)** - الوثائق الكاملة
- **[test-create-posts.js](./test-create-posts.js)** - أمثلة برمجية

---

**بالتوفيق! 🚀**
