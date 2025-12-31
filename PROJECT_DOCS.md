# 🐟 Ocean Fish Delivery - Project Documentation

> **آخر تحديث:** 2025-12-27

## 📋 نظرة عامة

موقع لتوصيل الأسماك الطازجة يتضمن:
- واجهة عملاء (طلب، تتبع، سلة)
- لوحة تحكم إدارية (منتجات، طلبات، عملاء CRM)
- لوحة سائقين (PWA)

---

## 🛠 Tech Stack

| المكون | التقنية |
|--------|---------|
| Frontend | React + Vite + TypeScript |
| Styling | TailwindCSS + shadcn/ui |
| Backend | Express.js + TypeScript |
| Database | SQLite (better-sqlite3) |
| Routing | Wouter |
| State | React Context |
| i18n | react-i18next (AR/EN) |

---

## 📁 هيكل المشروع

```
ocean-fish-delivery/
├── client/                  # Frontend
│   ├── src/
│   │   ├── components/      # UI Components
│   │   ├── contexts/        # React Contexts
│   │   ├── hooks/           # Custom Hooks
│   │   ├── pages/           # Pages
│   │   │   ├── admin/       # Admin pages
│   │   │   └── driver/      # Driver PWA
│   │   ├── locales/         # Translations
│   │   └── App.tsx
│   └── index.html
├── server/                  # Backend
│   ├── routes/
│   │   ├── api.ts           # Public API
│   │   ├── admin.ts         # Admin API
│   │   ├── fishApi.ts       # Fish CRUD
│   │   ├── driverApi.ts     # Driver management
│   │   └── crmApi.ts        # CRM API
│   ├── database.ts          # SQLite schema
│   └── index.ts             # Express server
└── public/                  # Static files
```

---

## 🗄 Database Schema

### customers
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| name | TEXT | اسم العميل |
| phone | TEXT | رقم التليفون (unique) |
| email | TEXT | البريد الإلكتروني |
| segment | TEXT | التصنيف (vip/regular/new) |
| notes | TEXT | ملاحظات CRM |
| zone | TEXT | منطقة التوصيل |
| total_orders | INTEGER | عدد الطلبات |
| total_spent | REAL | إجمالي الإنفاق |
| last_order_at | TEXT | آخر طلب |
| created_at | TEXT | تاريخ الإنشاء |

### orders
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| tracking_number | TEXT | رقم التتبع (OCN-YYYY-XXXX) |
| customer_id | INTEGER | العميل |
| customer_name/phone | TEXT | معلومات العميل |
| address_text | TEXT | العنوان |
| subtotal | REAL | المجموع الفرعي |
| delivery_fee | REAL | رسوم التوصيل |
| discount | REAL | الخصم |
| coupon_code | TEXT | كود الخصم |
| total | REAL | الإجمالي |
| status | TEXT | الحالة |
| payment_method | TEXT | طريقة الدفع |
| notes | TEXT | ملاحظات |
| driver_id | INTEGER | السائق |
| scheduled_time | TEXT | موعد محدد |
| is_immediate | INTEGER | طلب فوري |
| driver_picked_at | TEXT | وقت استلام السائق |
| created_at | TEXT | تاريخ الإنشاء |

### drivers
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| name | TEXT | اسم السائق |
| phone | TEXT | رقم التليفون (unique) |
| pin_code | TEXT | PIN للدخول |
| is_active | INTEGER | مفعل |
| is_available | INTEGER | متاح للتوصيل |
| total_deliveries | INTEGER | عدد التوصيلات |

### products (أطباق جانبية)
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| name_ar/name_en | TEXT | الاسم |
| description_ar/en | TEXT | الوصف |
| price | REAL | السعر |
| image | TEXT | الصورة |
| category_id | INTEGER | التصنيف |
| is_available | INTEGER | متاح |

### fish_types
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| name_ar/name_en | TEXT | الاسم |
| price_per_kg | REAL | السعر/كجم |
| image | TEXT | الصورة |
| is_available | INTEGER | متاح |

### customer_reminders
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| customer_id | INTEGER | العميل |
| reminder_date | TEXT | تاريخ التذكير |
| reminder_type | TEXT | نوع التذكير |
| message | TEXT | الرسالة |
| is_completed | INTEGER | تم |

### delivery_settings
| Column | Type | Description |
|--------|------|-------------|
| auto_status_enabled | INTEGER | تفعيل Auto-Status |
| prepare_before_minutes | INTEGER | دقائق قبل التحضير |
| driver_reminder_enabled | INTEGER | تذكير السائق |

---

## 🔗 API Endpoints

### Public API (`/api`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | قائمة المنتجات |
| GET | `/products/:id` | تفاصيل منتج |
| GET | `/fish` | قائمة الأسماك |
| POST | `/orders` | إنشاء طلب |
| GET | `/orders/track/:tracking` | تتبع طلب |
| GET | `/orders/phone/:phone` | طلبات العميل |
| POST | `/coupons/validate` | التحقق من كوبون |

### Admin API (`/api/admin`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| **Products** |
| GET | `/products` | كل المنتجات |
| POST | `/products` | إضافة منتج |
| PUT | `/products/:id` | تعديل منتج |
| DELETE | `/products/:id` | حذف منتج |
| **Fish** |
| GET | `/fish` | كل الأسماك |
| POST | `/fish` | إضافة سمكة |
| PUT | `/fish/:id` | تعديل سمكة |
| DELETE | `/fish/:id` | حذف سمكة |
| **Orders** |
| GET | `/orders` | كل الطلبات |
| GET | `/orders/:id` | تفاصيل طلب |
| PATCH | `/orders/:id/status` | تغيير الحالة |
| **Drivers** |
| GET | `/drivers` | كل السائقين |
| POST | `/drivers` | إضافة سائق |
| PUT | `/drivers/:id` | تعديل سائق |
| DELETE | `/drivers/:id` | حذف سائق |
| PATCH | `/drivers/:id/toggle-availability` | تبديل التوفر |
| **CRM** |
| GET | `/customers` | كل العملاء |
| GET | `/customers/:id` | تفاصيل عميل |
| PUT | `/customers/:id` | تعديل عميل |
| GET | `/customers/stats/overview` | إحصائيات |
| GET | `/customers/inactive/list` | العملاء الخاملين |
| GET | `/customers/top/spend` | أفضل العملاء |
| **Reminders** |
| GET | `/reminders` | التذكيرات |
| POST | `/reminders` | إضافة تذكير |
| PATCH | `/reminders/:id/complete` | إتمام تذكير |
| DELETE | `/reminders/:id` | حذف تذكير |
| **Settings** |
| GET | `/settings` | الإعدادات |
| PUT | `/settings` | تحديث الإعدادات |

### Driver API (`/api`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/driver/login` | تسجيل دخول السائق |
| GET | `/orders/available` | الطلبات المتاحة |
| GET | `/driver/:id/orders` | طلبات السائق |
| PATCH | `/orders/:id/pickup` | استلام طلب |
| PATCH | `/driver/orders/:id/status` | تحديث حالة الطلب |

---

## 📱 Frontend Pages

### Public Pages
| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Home | الصفحة الرئيسية |
| `/menu` | Menu | قائمة المنتجات |
| `/fish` | FishMenu | قائمة الأسماك |
| `/product/:id` | ProductDetails | تفاصيل المنتج |
| `/fish/:id` | FishDetails | تفاصيل السمكة |
| `/sides` | SideDishes | الأطباق الجانبية |
| `/checkout` | Checkout | إتمام الطلب |
| `/track` | OrderTracking | تتبع الطلب |
| `/my-account` | MyAccount | حسابي |

### Admin Pages (`/admin`)
| Route | Component | Description |
|-------|-----------|-------------|
| `/admin` | Dashboard | لوحة التحكم |
| `/admin/login` | AdminLogin | تسجيل الدخول |
| `/admin/fish` | FishManager | إدارة الأسماك |
| `/admin/products` | Products | إدارة المنتجات |
| `/admin/orders` | Orders | إدارة الطلبات |
| `/admin/drivers` | DriversManager | إدارة السائقين |
| `/admin/customers` | CustomersManager | إدارة العملاء (CRM) |
| `/admin/settings` | Settings | الإعدادات |

### Driver Pages (`/driver`)
| Route | Component | Description |
|-------|-----------|-------------|
| `/driver/login` | DriverLogin | تسجيل دخول السائق |
| `/driver` | DriverDashboard | لوحة السائق |

---

## ✅ الميزات المنجزة

### واجهة العملاء
- [x] الصفحة الرئيسية مع Hero + عروض
- [x] قائمة الأسماك مع فلترة
- [x] قائمة الأطباق الجانبية
- [x] تفاصيل المنتج/السمكة
- [x] سلة التسوق (محفوظة في localStorage)
- [x] صفحة Checkout
- [x] تتبع الطلب (auto-refresh كل 10 ثواني)
- [x] دعم اللغتين (AR/EN)
- [x] Push Notifications

### لوحة التحكم (Admin)
- [x] تسجيل دخول آمن
- [x] Dashboard إحصائيات
- [x] إدارة الأسماك (CRUD)
- [x] إدارة المنتجات (CRUD)
- [x] إدارة الطلبات (تغيير الحالة، طباعة)
- [x] إدارة السائقين
- [x] إدارة العملاء (CRM)
- [x] الإعدادات

### CRM (إدارة العملاء)
- [x] تصنيف العملاء (VIP/عادي/جديد)
- [x] ملاحظات على العميل
- [x] إحصائيات العملاء
- [x] العملاء الخاملين (10+ أيام)
- [x] أفضل العملاء
- [x] المنتجات المفضلة لكل عميل

### المتابعات والتذكيرات
- [x] صفحة `/admin/follow-ups`
- [x] تذكيرات اليوم
- [x] تذكيرات قادمة
- [x] قائمة العملاء الخاملين
- [x] اتصال سريع / واتساب
- [ ] ربط Evolution API مباشر

### التحليلات
- [x] صفحة `/admin/analytics`
- [x] إحصائيات شاملة (عملاء، طلبات، إيرادات)
- [x] أفضل 10 عملاء
- [x] المنتجات الأكثر طلباً
- [x] رسم بياني للمبيعات اليومية (7 أيام)

### نظام التوصيل
- [x] إدارة السائقين
- [x] تسجيل دخول السائق (PIN)
- [x] لوحة السائق (PWA)
- [x] استلام الطلبات
- [x] تحديث حالة الطلب
- [x] الاتصال بالعميل / فتح الخريطة
- [ ] Auto-Status (اختياري)

---

## 🔮 الميزات القادمة

1. **CRM Phase 2**: صفحة المتابعات والتذكيرات
2. **WhatsApp**: ربط Evolution API
3. **Analytics**: تقارير وإحصائيات متقدمة
4. **Scheduled Orders**: اختيار موعد التوصيل
5. **SMS Notifications**: إشعارات SMS

---

## ⚙️ CRM Settings

```javascript
const CRM_SETTINGS = {
    INACTIVE_DAYS: 10,      // العميل خامل بعد 10 أيام
    VIP_WEEKLY_SPEND: 1000, // VIP = 1000 جنيه/أسبوع
};
```

---

## 🚀 Running the Project

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start
```

---

## 📞 Integration APIs (مخطط)

| Service | API | Status |
|---------|-----|--------|
| WhatsApp | Evolution API | 🟡 قريباً |
| SMS | (TBD) | 🔴 لاحقاً |
| Maps | Google Maps | ✅ مدمج |
| Push | Web Push API | ✅ مدمج |
