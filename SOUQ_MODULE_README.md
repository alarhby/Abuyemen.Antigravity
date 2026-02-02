# سوق أبو يمن (Souq Module)

## نظرة عامة

تم إنشاء نظام تسوق إلكتروني كامل (Souq) ضمن منصة أبو يمن، يتضمن:
- **واجهة المستخدم (Frontend)**: تطبيق React Native (Expo)
- **الواجهة الخلفية (Backend)**: NestJS API
- **لوحة التحكم (Admin)**: Next.js Admin Panel

## المميزات الرئيسية

### 🛍️ للعملاء
- تصفح المنتجات حسب التصنيفات
- البحث والفلترة المتقدمة
- سلة تسوق مع كوبونات خصم
- إتمام الشراء مع خيارات دفع متعددة
- تتبع الطلبات
- تقييم المنتجات

### 👨‍💼 للإدارة
- إدارة المنتجات والمخزون
- إدارة التصنيفات والفئات
- إدارة الطلبات وتحديث الحالات
- إدارة الكوبونات والعروض
- إعدادات المتجر الشاملة
- لوحة تحكم إحصائية

## هيكل الملفات

### Backend (API)
```
api/src/souq/
├── dto/
│   └── souq.dto.ts          # أنواع البيانات وDTOs
├── souq.controller.ts        # نقاط النهاية للـ API
├── souq.service.ts           # منطق العمل والخدمات
├── souq.module.ts            # تعريف الموديول
```

### Frontend (App)
```
app/app/souq/
├── index.tsx                 # الصفحة الرئيسية للسوق
├── cart/
│   └── index.tsx            # صفحة سلة التسوق
├── checkout/
│   └── index.tsx            # صفحة إتمام الشراء
├── orders/
│   └── index.tsx            # صفحة طلباتي
├── products/
│   ├── index.tsx            # قائمة المنتجات
│   └── [id].tsx             # تفاصيل المنتج
└── categories/
    └── index.tsx            # قائمة التصنيفات
```

### Admin Panel
```
admin/app/souq/
├── page.tsx                  # لوحة تحكم السوق
├── products/
│   └── page.tsx             # إدارة المنتجات
├── orders/
│   └── page.tsx             # إدارة الطلبات
├── categories/
│   └── page.tsx             # إدارة التصنيفات
├── coupons/
│   └── page.tsx             # إدارة الكوبونات
└── settings/
    └── page.tsx             # إعدادات المتجر
```

## قاعدة البيانات (Prisma Schema)

### النماذج الرئيسية:

1. **SouqCategory** - تصنيفات المنتجات
2. **SouqProduct** - المنتجات
3. **SouqProductImage** - صور المنتجات
4. **SouqProductAttribute** - خصائص المنتجات
5. **SouqProductVariant** - متغيرات المنتجات
6. **SouqProductReview** - تقييمات المنتجات
7. **SouqCart** - سلة التسوق
8. **SouqCartItem** - عناصر السلة
9. **SouqOrder** - الطلبات
10. **SouqOrderItem** - عناصر الطلبات
11. **SouqCoupon** - الكوبونات
12. **SouqSettings** - إعدادات المتجر

## API Endpoints

### Public Endpoints
```
GET  /souq/categories              # قائمة التصنيفات
GET  /souq/categories/:id          # تفاصيل تصنيف
GET  /souq/products                # قائمة المنتجات
GET  /souq/products/featured       # منتجات مميزة
GET  /souq/products/:id            # تفاصيل منتج
POST /souq/reviews                 # إضافة تقييم
```

### User Endpoints
```
GET  /souq/cart                    # عرض السلة
POST /souq/cart/add                # إضافة للسلة
PATCH /souq/cart/update           # تحديث كمية
DELETE /souq/cart/remove/:id      # حذف من السلة
POST /souq/cart/coupon            # تطبيق كوبون
DELETE /souq/cart/clear           # مسح السلة

POST /souq/orders                 # إنشاء طلب
GET  /souq/orders/my-orders       # طلباتي
GET  /souq/orders/:id             # تفاصيل طلب
GET  /souq/orders/number/:number  # البحث برقم الطلب
```

### Admin Endpoints
```
# Categories
GET    /souq/admin/categories
POST   /souq/admin/categories
PUT    /souq/admin/categories/:id
DELETE /souq/admin/categories/:id

# Products
GET    /souq/admin/products
POST   /souq/admin/products
PUT    /souq/admin/products/:id
DELETE /souq/admin/products/:id

# Orders
GET    /souq/admin/orders
GET    /souq/admin/orders/:id
PATCH  /souq/admin/orders/:id/status
PATCH  /souq/admin/orders/:id/payment
PATCH  /souq/admin/orders/:id/shipping

# Coupons
GET    /souq/admin/coupons
POST   /souq/admin/coupons
PUT    /souq/admin/coupons/:id
DELETE /souq/admin/coupons/:id

# Settings & Dashboard
GET    /souq/admin/settings
PATCH  /souq/admin/settings
GET    /souq/admin/dashboard
```

## الخطوات المطلوبة للتشغيل

### 1. تحديث قاعدة البيانات
```bash
cd api
npx prisma migrate dev --name add_souq_module
npx prisma generate
```

### 2. إضافة البيانات الأولية
```bash
# تشغيل seed للأدوار (لإضافة دور SouqAdmin)
npx prisma db seed
```

### 3. تثبيت التبعيات الإضافية (للـ App)
```bash
cd app
npm install zustand
```

### 4. إضافة متغير البيئة
في ملف `app/.env`:
```
EXPO_PUBLIC_API_URL=http://localhost:3000
```

## الأدوار (Roles)

تم إضافة دور جديد:
- **SouqAdmin**: مدير سوق - صلاحيات كاملة لإدارة المتجر الإلكتروني

## الميزات المستقبلية المقترحة

1. **الدفع الإلكتروني**: ربط مع بوابات دفع (Stripe, PayPal, etc.)
2. **الشحن**: ربط مع شركات الشحن
3. **الإشعارات**: إشعارات فورية للطلبات
4. **المخزون المتقدم**: تنبيهات تلقائية للمخزون المنخفض
5. **التقارير**: تقارير مبيعات وإحصائيات متقدمة
6. **العملات المتعددة**: دعم أكثر من عملة
7. **اللغات المتعددة**: دعم اللغتين العربية والإنجليزية

## ملاحظات هامة

1. **التصميم**: تم اتباع نفس مبادئ التصميم المستخدمة في باقي التطبيق
2. **المصادقة**: يستخدم نفس نظام المصادقة (OTP) المستخدم في التطبيق
3. **التكامل**: تم فصل الموديول بشكل كامل دون التأثير على الموديولات الأخرى
4. **الأمان**: جميع نقاط النهاية للإدارة محمية وتحتاج لصلاحيات مناسبة

## الدعم والمساعدة

لأي استفسارات أو مشاكل، يرجى التواصل مع فريق التطوير.
