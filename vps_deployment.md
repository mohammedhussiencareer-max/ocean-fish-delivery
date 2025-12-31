# 🚀 دليل رفع مشروع جديد على نفس الـ VPS (Multi-App Hosting)

هذا الملف مخصص للـ AI أو المطور قبل رفع أي مشروع جديد على السيرفر الحالي (`195.35.3.229`) لتجنب تضارب الخدمات (Conflicts).

---

## ⛔ تحذيرات حرجة (Critical Warnings - Docker & n8n)

السيرفر يحتوي بالفعل على خدمات حيوية تعمل داخل **Docker Containers**. أي خطأ قد يوقف الموقع الرئيسي أو الـ n8n.

### 🛑 ممنوعات:
1.  **لا تلمس الـ Docker**: ❌ **ممنوع نهائياً** تشغيل `docker compose down` أو `docker system prune` في مجلد `/root`. هذا سيوقف `Traefik` و `n8n` فوراً.
2.  **لا ترفع `docker-compose.yml`**: إذا رفعت ملف `docker-compose` جديد، تأكد أنه لا يتعارض مع الملف الرئيسي في `/root/docker-compose.yml`.

### 🤖 الخدمات الموجودة حالياً (Running Services):
| الخدمة | البورت المحجوز | ملاحظات |
|--------|----------------|---------|
| **n8n Automation** | `5678` | ممنوع استخدام هذا البورت |
| **Prestige App** | `5000` | ممنوع استخدام هذا البورت |
| **Ocean Fish** | `5001` | توصيل أسماك - الإسكندرية |
| **Traefik Proxy** | `80`, `443` | يدير كل التوجيهات (Routing) |
| **Evolution API** | `8080` | WhatsApp API |
| **Postgres/Redis** | `5432`, `6379` | Databases |

---

## ⚠️ قائمة التحقق قبل الرفع (Pre-Deployment Checklist)

### 1. 🛑 تغيير البورت (Port)
- [ ] اختر بورت جديد غير موجود في الجدول أعلاه (مثلاً: `5002`, `5003`...).
- [ ] **في ملف `.env` للمشروع الجديد:**
  ```env
  PORT=5001
  ```

### 2. 📂 اختيار مسار المجلد (Directory Path)
- [ ] لا ترفع الملفات في `/var/www/prestige-akademy`.
- [ ] اختر اسماً جديداً للمجلد، مثل: `/var/www/my-new-project`.

### 3. 📛 اسم عملية PM2 (Process Name)
- [ ] اختر اسماً مميزاً للمشروع الجديد (غير `prestige`).
  ```bash
  pm2 start "npx tsx server/index.ts" --name new-app
  ```

---

## 🚦 إعدادات Traefik (على السيرفر)

المشاريع الجديدة تضاف **فقط** بتعديل ملف `dynamic.yml`، وليس بتشغيل Docker containers جديدة (إلا إذا كنت تعرف ماذا تفعل).

**المسار:** `/root/traefik/dynamic.yml`

### الكود المطلوب إضافته في `dynamic.yml`:

```yaml
http:
  routers:
    # ... (Prestige & n8n routers are here)

    # ✅ إعدادات المشروع الجديد
    new-app-router:
      rule: "Host(`new-project-domain.com`)"
      entrypoints:
        - web
        - websecure
      service: new-app-service
      tls:
        certResolver: mytlschallenge

  services:
    # ... (Prestige & n8n services are here)

    # ✅ ربط المشروع الجديد
    new-app-service:
      loadBalancer:
        servers:
          - url: "http://172.17.0.1:5001"  # ⚠️ نفس البورت الذي اخترته
```

---

## 📝 خطوات الرفع بالتفصيل (Detailed Deployment Steps)

### 1. تجهيز المشروع (Local Machine)
افتح التيرمنال في مجلد مشروعك الجديد وقم ببناء النسخة النهائية:

```powershell
# تأكد إنك في مجلد المشروع الجديد
npm run build
```

### 2. نقل الملفات للسيرفر (SCP)
استخدم هذه الأوامر لنقل الملفات بدلاً من رفعها يدوياً.
*استبدل `your-new-project` باسم المجلد الجديد الذي اخترته.*

```powershell
# 1. إنشاء المجلدات على السيرفر (Folder Creation)
ssh -o PreferredAuthentications=password -o PubkeyAuthentication=no root@195.35.3.229 "mkdir -p /var/www/ocean-fish/server/routes && mkdir -p /var/www/ocean-fish/data"

# 2. رفع ملفات البناء (Build Files & Configs)
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no -r dist package.json package-lock.json root@195.35.3.229:/var/www/ocean-fish/

# 3. رفع ملفات السيرفر الأساسية (Server Files)
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no server/index.ts server/database.ts root@195.35.3.229:/var/www/ocean-fish/server/

# 4. رفع ملفات الـ Routes (API & Admin)
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no server/routes/api.ts server/routes/admin.ts root@195.35.3.229:/var/www/ocean-fish/server/routes/

# 5. رفع ملف .env (هام جداً!)
# تأكد إن ملف .env فيه PORT=5001
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no .env root@195.35.3.229:/var/www/ocean-fish/
```

### 3. التثبيت والتشغيل (On Server)
ادخل على السيرفر وقم بتثبيت المكتبات وتشغيل التطبيق.

```bash
# 1. الدخول للسيرفر
ssh -o PreferredAuthentications=password -o PubkeyAuthentication=no root@195.35.3.229

# 2. الذهاب لمجلد Ocean Fish
cd /var/www/ocean-fish

# 3. تثبيت المكتبات (Install Dependencies)
npm install --legacy-peer-deps

# 4. تشغيل/إعادة تشغيل التطبيق بـ PM2
pm2 restart ocean-fish || pm2 start "npx tsx server/index.ts" --name ocean-fish

# 5. حفظ إعدادات PM2 (عشان يشتغل لو السيرفر رستر)
pm2 save
```

### 4. ربط الدومين (Traefik Configuration)
آخر خطوة هي تعريف Traefik بالمشروع الجديد.

```bash
# افتح ملف إعدادات Traefik
nano /root/traefik/dynamic.yml
```

الآن، قم بإضافة **Router** و **Service** جديدين (انسخ الكود الموجود في قسم "إعدادات Traefik" بالأعلى وضعه في نهاية الملف مع مراعاة المسافات).

بعد الحفظ (`Ctrl+O` ثم `Enter` ثم `Ctrl+X`)، الموقع سيعمل فوراً.

---

## 🔄 كيفية تحديث الموقع (Redeploying Updates)

إذا قمت بتعديل الكود أو **إضافة صور جديدة** (مثل تحديث اللوجو)، اتبع الخطوات التالية:

### 1. إعادة البناء (Rebuild)
ضروري جداً لنسخ الصور الجديدة من `public` إلى `dist`.
```powershell
npm run build
```

### 2. رفع الملفات المحدثة (Upload Updates)
لرفع التعديلات فقط (بدون الاستبدال الكامل للمجلد):
```powershell
# رفع مجلد dist بالكامل (يحتوي على الأكواد والصور الجديدة)
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no -r dist root@195.35.3.229:/var/www/ocean-fish/

# رفع ملفات السيرفر إذا تم تعديلها
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no server/index.ts server/database.ts root@195.35.3.229:/var/www/ocean-fish/server/
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no server/routes/api.ts server/routes/admin.ts root@195.35.3.229:/var/www/ocean-fish/server/routes/

# إعادة تشغيل التطبيق لتطبيق التغييرات
ssh -o PreferredAuthentications=password -o PubkeyAuthentication=no root@195.35.3.229 "pm2 reload ocean-fish"
```

---

## ⚡ Quick Deploy (نسخ ولصق سريع)

### رفع كل الملفات (Full Upload):
```powershell
# 1. Build
npm run build

# 2. Upload dist + package files
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no -r dist package.json package-lock.json root@195.35.3.229:/var/www/ocean-fish/

# 3. Upload server files
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no server/index.ts server/database.ts root@195.35.3.229:/var/www/ocean-fish/server/
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no server/routes/api.ts server/routes/admin.ts root@195.35.3.229:/var/www/ocean-fish/server/routes/

# 4. Upload database (optional - only if you want to sync local data)
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no data/ocean.db root@195.35.3.229:/var/www/ocean-fish/data/

# 5. Restart on server
ssh -o PreferredAuthentications=password -o PubkeyAuthentication=no root@195.35.3.229 "cd /var/www/ocean-fish && npm install --legacy-peer-deps && pm2 reload ocean-fish"
```

### رفع Frontend فقط (UI Changes):
```powershell
npm run build
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no -r dist root@195.35.3.229:/var/www/ocean-fish/
```

### رفع Backend فقط (API Changes):
```powershell
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no server/index.ts server/database.ts root@195.35.3.229:/var/www/ocean-fish/server/
scp -o PreferredAuthentications=password -o PubkeyAuthentication=no server/routes/api.ts server/routes/admin.ts root@195.35.3.229:/var/www/ocean-fish/server/routes/
ssh -o PreferredAuthentications=password -o PubkeyAuthentication=no root@195.35.3.229 "pm2 reload ocean-fish"
```

---

##  SSH Key Authentication (طريقة بدون Password)

إذا أردت الاتصال بالسيرفر بدون إدخال الـ password في كل مرة، اتبع الخطوات التالية:

### إعداد SSH Key (مرة واحدة فقط)

```powershell
# 1. توليد مفتاح SSH جديد بدون passphrase
cd C:\Users\UTD\.ssh
ssh-keygen -t ed25519 -C "your-email@gmail.com"
# اضغط Enter 3 مرات (استخدم الإعدادات الافتراضية)

# 2. إضافة المفتاح للـ ssh-agent (كـ Administrator)
Set-Service -Name ssh-agent -StartupType Automatic
Start-Service ssh-agent
ssh-add C:\Users\UTD\.ssh\id_ed25519

# 3. إضافة المفتاح العام للسيرفر
type C:\Users\UTD\.ssh\id_ed25519.pub | ssh -o PreferredAuthentications=password -o PubkeyAuthentication=no root@195.35.3.229 "cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

### Quick Deploy باستخدام SSH Key:

```powershell
# Build
npm run build

# Upload dist
scp -r dist root@195.35.3.229:/var/www/ocean-fish/

# Upload server files
scp server/index.ts server/database.ts root@195.35.3.229:/var/www/ocean-fish/server/
scp server/routes/api.ts server/routes/admin.ts root@195.35.3.229:/var/www/ocean-fish/server/routes/

# Restart
ssh root@195.35.3.229 "pm2 restart ocean-fish"
```

> **ملاحظة:** الأوامر أعلاه لا تحتاج `-o PreferredAuthentications=password -o PubkeyAuthentication=no` لأن SSH Key مفعّل.

---

## � rsync Deployment (الأسرع - الملفات المتغيرة فقط)

rsync يرفع **الملفات المتغيرة فقط** بدلاً من كل الملفات، مما يوفر وقتاً كبيراً.

### متطلبات WSL (مرة واحدة فقط):

```powershell
# 1. تثبيت WSL (كـ Admin)
wsl --install

# 2. بعد الإعداد، ثبت rsync داخل WSL
wsl sudo apt update && sudo apt install rsync -y

# 3. انسخ SSH keys لـ WSL
wsl mkdir -p ~/.ssh
wsl cp /mnt/c/Users/UTD/.ssh/id_ed25519 ~/.ssh/
wsl cp /mnt/c/Users/UTD/.ssh/id_ed25519.pub ~/.ssh/
wsl chmod 600 ~/.ssh/id_ed25519
wsl chmod 700 ~/.ssh
```

### Quick Deploy باستخدام rsync:

```bash
# من داخل WSL (اكتب wsl أولاً)
cd /mnt/c/Users/UTD/Desktop/ocean-fish-delivery

# Build (اختياري - من PowerShell)
# npm run build

# رفع dist (الملفات المتغيرة فقط)
rsync -avz --progress -e ssh dist/ root@195.35.3.229:/var/www/ocean-fish/dist/

# رفع server files
rsync -avz --progress -e ssh server/ root@195.35.3.229:/var/www/ocean-fish/server/

# Restart
ssh root@195.35.3.229 "pm2 restart ocean-fish"
```

### Dry-Run (معاينة بدون تنفيذ):
```bash
# أضف -n لمعاينة التغييرات قبل الرفع
rsync -avzn --progress -e ssh dist/ root@195.35.3.229:/var/www/ocean-fish/dist/
```

> **ميزة rsync:** لو عندك 1000 ملف واتغير ملف واحد بس، rsync يرفع ملف واحد فقط بدلاً من الـ 1000!

---

## �🛠️ متطلبات تقنية هامة (Technical Requirements)

لكي يعمل التطبيق بشكل صحيح خلف Traefik، يجب إضافة هذه الإعدادات في كود `server/index.ts`:

### 1. إعداد Trust Proxy (ضروري جداً!)
بدون هذا، لن يتعرف التطبيق على IP المستخدم الحقيقي.
```typescript
const app = express();
app.set('trust proxy', 1); // ✅ Required for Traefik
```

### 2. تحسين الأداء والحماية (Best Practices)
ينصح بتثبيت واستخدام هذه المكتبات كما في المشروع الأصلي:
```bash
npm install compression helmet express-rate-limit
```
وفي الكود:
```typescript
import compression from 'compression';
import helmet from 'helmet';

app.use(compression()); // ✅ For 70% less bandwidth
app.use(helmet());      // ✅ For security headers
```

---

## 🐛 حل مشاكل التطبيق الجديد (New App Troubleshooting)

- **التطبيق لا يعمل؟** تحقق من logs العملية الجديدة:
  ```bash
  pm2 logs new-app-name --lines 50
  ```
- **Traefik يعطي 404؟**
  1. تحقق أنك حفظت ملف `dynamic.yml`.
  2. تأكد أن البورت في `dynamic.yml` يطابق بورت التطبيق.
  3. تأكد أن التطبيق يعمل داخلياً: `curl http://localhost:5001`
- **هل تظهر شاشة بيضاء (White Screen) أو خطأ 500 على ملفات الـ Assets؟**
  - السبب غالباً هو **CORS**. السيرفر يرفض الطلبات القادمة من الـ IP الخارجي.
  - الحل: تأكد من إضافة IP السيرفر (والدومين إذا وجد) إلى ملف `server/middleware/security.ts`:
    ```typescript
    allowedOrigins = [
      'http://localhost:5001',
      'http://195.35.3.229:5001', // ⚠️ مهم جداً للإطلاق
      'https://fresh-oceanfish.com'
    ];
    ```

---

## �💡 نصيحة للـ AI
عندما يُطلب منك رفع المشروع، **اسأل المستخدم**:
1. "ما هو البورت (Port) الجديد؟ (تجنب 5000, 5678, 8080)"
2. "ما هو الدومين (Domain)؟"
3. "هل أنت متأكد أنك لم ترفع أي ملفات Docker قد توقف السيرفر؟"

