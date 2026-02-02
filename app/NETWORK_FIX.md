# حل مشكلة Network Request Failed

## المشكلة

```
ERROR  Error fetching news: [TypeError: Network request failed]
```

## السبب

التطبيق كان يحاول الاتصال بـ `localhost:3001`، لكن عند تشغيله على هاتف حقيقي أو في المتصفح، `localhost` لا يشير إلى جهاز الكمبيوتر الخاص بك.

## الحل المُطبّق

### 1. تحديث ملف API Configuration

**الملف**: `app/src/services/api.ts`

التغيير:

- استخدام `Constants.expoConfig.hostUri` للحصول تلقائياً على عنوان IP الشبكة
- الكشف التلقائي عن عنوان IP من Expo
- دعم جميع المنصات (iOS, Android, Web)

### 2. عنوان الـ API الجديد

عندما تشغل التطبيق الآن، سيستخدم تلقائياً:

**على جهاز حقيقي/شبكة**:

```
http://192.168.8.200:3001
```

**على Android Emulator**:

```
http://10.0.2.2:3001
```

**على iOS Simulator/Web**:

```
http://localhost:3001
```

## التحقق من الحل

### 1. إعادة تشغيل Metro Bundler

اضغط `R` في terminal للـ reload، أو:

```bash
cd app
npm run start
```

### 2. تحقق من Console

سترى رسالة في الـ console:

```
🔗 API URL: http://192.168.8.200:3001
```

### 3. اختبر الـ API

جرب الوصول لـ API من متصفح الهاتف:

```
http://192.168.8.200:3001/news
```

## متطلبات مهمة

### 1. نفس الشبكة

✅ **تأكد أن:** الهاتف والكمبيوتر على **نفس شبكة WiFi**

### 2. Firewall

إذا استمرت المشكلة، قد تحتاج لإضافة قاعدة Firewall:

**PowerShell (كـ Administrator)**:

```powershell
netsh advfirewall firewall add rule name="Node.js API Server" dir=in action=allow protocol=TCP localport=3001
```

### 3. تحقق من الخادم

تأكد أن الـ API يعمل:

```bash
curl http://192.168.8.200:3001/news?limit=1
```

## الاختبار

### Web (المتصفح)

```
http://localhost:8081
```

### Mobile (Expo Go)

```
exp://192.168.8.200:8081
```

## إذا استمرت المشكلة

### 1. تحقق من IP

تأكد أن عنوان IP صحيح:

```powershell
ipconfig
```

ابحث عن عنوان IPv4 في قسم Wireless LAN adapter WiFi

### 2. أعد تشغيل كل شيء

```bash
# أوقف جميع الخوادم (Ctrl+C في كل terminal)

# ثم ابدأ من جديد:
cd api
npm run start:dev

cd ../app
npm run start
```

### 3. تحقق من CORS

الـ API معدّ للسماح بجميع الطلبات:

```typescript
app.enableCors({
  origin: true,
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
  credentials: true,
});
```

## ملاحظات

- الحل يعمل تلقائياً على جميع المنصات
- لا حاجة لتغيير الكود عند تغيير الشبكة
- Expo يكتشف عنوان IP تلقائياً

## الشبكة الحالية

- **IP Address**: `192.168.8.200`
- **API Port**: `3001`
- **Expo Port**: `8081`
