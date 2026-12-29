# دليل تشغيل ونشر تطبيق أبو يمن على VPS (مع الأندرويد الأصلي وإعدادات الشاشة الرئيسية)

## 1. نشر الخادم (Backend API + Database + Admin Dashboard) على الـ VPS

1. انسخ المستودع على الـ VPS:
   ```bash
   git clone https://github.com/alarhby/Abuyemen.Antigravity.git
   cd Abuyemen.Antigravity
   ```
2. أنشئ ملف البيئة وعدّل عنوان الـ VPS وكلمة مرور قاعدة البيانات:
   ```bash
   cp .env.vps.example .env
   nano .env
   ```
3. شغّل جميع الخدمات بأمر واحد (PostgreSQL + NestJS API + Next.js Admin + Nginx):
   ```bash
   chmod +x vps/deploy.sh
   ./vps/deploy.sh
   ```
4. تأكد أن الـ API يعمل:
   ```bash
   curl http://YOUR_VPS_IP:3001/health
   ```

---

## 2. ربط تطبيق الأندرويد مباشرة بالـ VPS وبناء APK

المشروع الآن **أندرويد أصلي فقط (Native Android)** والمجلد `app/android/` مضمّن مباشرة في المستودع (يمكن فتحه مباشرة في Android Studio أو البناء عبر Gradle).

1. ضع رابط الـ API الخاص بالـ VPS داخل `app/.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://YOUR_VPS_IP:3001
   # أو عند تفعيل الدومين و SSL:
   # EXPO_PUBLIC_API_URL=https://api.yourdomain.com
   ```
2. ابنِ ملف الـ APK مباشرة:
   ```bash
   cd app
   npm install
   npm run android:build
   ```
   سيُحفظ الملف في:
   `app/android/app/build/outputs/apk/release/app-release.apk`

---

## 3. التحكم في الشاشة الرئيسية للتطبيق من الخادم ولوحة التحكم

- افتح لوحة التحكم (`http://YOUR_VPS_IP:3000`) -> **الإعدادات** -> **الشاشة الرئيسية للتطبيق** (`/settings/home-screen`).
- فعّل خيار **تفعيل التوجيه من الخادم** واختر أي قسم ليصبح شاشة البداية للتطبيق (مثل: الرئيسية الشاملة `/`، أخبار اليمن `/news`، الإعلانات `/ads`، رفيق `/rafeeq`، شي إن `/shein`، المعقب `/mueaqib`، دليل الأماكن `/place`، المنح `/learning`، الدورات `/lms`، المنشورات `/posts`، السفارة `/embassy`).
- نقاط الـ API المستخدمة:
  - `GET /settings/home-screen` — يقرأها تطبيق الأندرويد تلقائياً عند التشغيل.
  - `PUT /settings` — لتحديث `homeScreenEnabled` و `homeScreenPage`.
