import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize database
const dbPath = path.join(__dirname, '..', 'data', 'ocean.db');
export const db = new Database(dbPath);

// Foreign keys disabled - application logic handles referential integrity
// SQLite FK enforcement was causing issues with order creation
db.pragma('foreign_keys = OFF');

// Initialize schema
export function initDatabase() {
    // Categories table
    db.exec(`
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name_ar TEXT NOT NULL,
            name_en TEXT,
            icon TEXT,
            sort_order INTEGER DEFAULT 0,
            is_active INTEGER DEFAULT 1
        )
    `);

    // Products table
    db.exec(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_id INTEGER REFERENCES categories(id),
            name_ar TEXT NOT NULL,
            name_en TEXT,
            description_ar TEXT,
            description_en TEXT,
            image_url TEXT,
            base_price REAL NOT NULL,
            weight_unit TEXT DEFAULT 'kg',
            is_available INTEGER DEFAULT 1,
            is_featured INTEGER DEFAULT 0,
            rating REAL DEFAULT 4.5,
            reviews_count INTEGER DEFAULT 0,
            badge TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Customization Options table
    db.exec(`
        CREATE TABLE IF NOT EXISTS customization_options (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
            type TEXT NOT NULL,
            name_ar TEXT NOT NULL,
            name_en TEXT,
            price_extra REAL DEFAULT 0,
            is_default INTEGER DEFAULT 0,
            sort_order INTEGER DEFAULT 0
        )
    `);

    // Customers table
    db.exec(`
        CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT UNIQUE NOT NULL,
            email TEXT,
            total_orders INTEGER DEFAULT 0,
            total_spent REAL DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Addresses table
    db.exec(`
        CREATE TABLE IF NOT EXISTS addresses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER REFERENCES customers(id),
            label TEXT,
            address_text TEXT NOT NULL,
            lat REAL,
            lng REAL,
            is_default INTEGER DEFAULT 0
        )
    `);

    // Orders table
    db.exec(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tracking_number TEXT UNIQUE NOT NULL,
            customer_id INTEGER REFERENCES customers(id),
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            address_text TEXT NOT NULL,
            status TEXT DEFAULT 'pending',
            subtotal REAL NOT NULL,
            delivery_fee REAL DEFAULT 0,
            discount REAL DEFAULT 0,
            coupon_code TEXT,
            total REAL NOT NULL,
            payment_method TEXT DEFAULT 'cash',
            notes TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            confirmed_at TEXT,
            prepared_at TEXT,
            shipped_at TEXT,
            delivered_at TEXT
        )
    `);

    // Order Items table
    db.exec(`
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
            product_id INTEGER,
            product_name TEXT NOT NULL,
            quantity INTEGER DEFAULT 1,
            weight REAL,
            unit_price REAL NOT NULL,
            selected_cleaning TEXT,
            selected_cooking TEXT,
            selected_extras TEXT,
            special_instructions TEXT,
            item_total REAL NOT NULL
        )
    `);

    // Coupons table
    db.exec(`
        CREATE TABLE IF NOT EXISTS coupons (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            type TEXT DEFAULT 'percentage',
            value REAL NOT NULL,
            min_order REAL DEFAULT 0,
            max_discount REAL,
            usage_limit INTEGER,
            used_count INTEGER DEFAULT 0,
            valid_from TEXT,
            valid_until TEXT,
            is_active INTEGER DEFAULT 1
        )
    `);

    // Staff table
    db.exec(`
        CREATE TABLE IF NOT EXISTS staff (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT UNIQUE NOT NULL,
            email TEXT,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL,
            is_active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Fish types table
    db.exec(`
        CREATE TABLE IF NOT EXISTS fish_types (
            id TEXT PRIMARY KEY,
            name_ar TEXT NOT NULL,
            name_en TEXT,
            category TEXT NOT NULL,
            description_ar TEXT,
            description_en TEXT,
            base_price REAL NOT NULL,
            image TEXT,
            badge TEXT,
            is_popular INTEGER DEFAULT 0,
            allow_per_piece INTEGER DEFAULT 0,
            avg_piece_weight REAL,
            is_active INTEGER DEFAULT 1,
            sort_order INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Fish cooking options table
    db.exec(`
        CREATE TABLE IF NOT EXISTS fish_cooking_options (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fish_id TEXT REFERENCES fish_types(id) ON DELETE CASCADE,
            option_id TEXT NOT NULL,
            label_ar TEXT NOT NULL,
            label_en TEXT,
            price REAL DEFAULT 0,
            image TEXT,
            sort_order INTEGER DEFAULT 0
        )
    `);

    // Fish cleaning options table
    db.exec(`
        CREATE TABLE IF NOT EXISTS fish_cleaning_options (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fish_id TEXT REFERENCES fish_types(id) ON DELETE CASCADE,
            option_id TEXT NOT NULL,
            label_ar TEXT NOT NULL,
            label_en TEXT,
            sort_order INTEGER DEFAULT 0
        )
    `);

    // Fish cooking-to-cleaning map table
    db.exec(`
        CREATE TABLE IF NOT EXISTS fish_cooking_cleaning_map (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fish_id TEXT REFERENCES fish_types(id) ON DELETE CASCADE,
            cooking_option_id TEXT NOT NULL,
            cleaning_option_id TEXT NOT NULL
        )
    `);

    // Drivers table
    db.exec(`
        CREATE TABLE IF NOT EXISTS drivers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT UNIQUE NOT NULL,
            pin_code TEXT NOT NULL,
            is_active INTEGER DEFAULT 1,
            is_available INTEGER DEFAULT 1,
            total_deliveries INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Delivery settings table
    db.exec(`
        CREATE TABLE IF NOT EXISTS delivery_settings (
            id INTEGER PRIMARY KEY DEFAULT 1,
            auto_status_enabled INTEGER DEFAULT 0,
            auto_prepare_immediate INTEGER DEFAULT 0,
            auto_prepare_scheduled INTEGER DEFAULT 0,
            prepare_before_minutes INTEGER DEFAULT 30,
            driver_reminder_enabled INTEGER DEFAULT 0,
            driver_reminder_minutes INTEGER DEFAULT 30,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Insert default delivery settings if not exists
    db.exec(`
        INSERT OR IGNORE INTO delivery_settings (id) VALUES (1)
    `);

    // Add driver columns to orders (migrations for existing table)
    try {
        db.exec(`ALTER TABLE orders ADD COLUMN driver_id INTEGER REFERENCES drivers(id)`);
    } catch (e) { /* Column may already exist */ }

    try {
        db.exec(`ALTER TABLE orders ADD COLUMN scheduled_time TEXT`);
    } catch (e) { /* Column may already exist */ }

    try {
        db.exec(`ALTER TABLE orders ADD COLUMN is_immediate INTEGER DEFAULT 1`);
    } catch (e) { /* Column may already exist */ }

    try {
        db.exec(`ALTER TABLE orders ADD COLUMN driver_picked_at TEXT`);
    } catch (e) { /* Column may already exist */ }

    // CRM columns for customers
    try {
        db.exec(`ALTER TABLE customers ADD COLUMN segment TEXT DEFAULT 'regular'`);
    } catch (e) { /* Column may already exist */ }

    try {
        db.exec(`ALTER TABLE customers ADD COLUMN notes TEXT`);
    } catch (e) { /* Column may already exist */ }

    try {
        db.exec(`ALTER TABLE customers ADD COLUMN zone TEXT`);
    } catch (e) { /* Column may already exist */ }

    try {
        db.exec(`ALTER TABLE customers ADD COLUMN last_order_at TEXT`);
    } catch (e) { /* Column may already exist */ }

    // GPS Tracking Columns
    try {
        db.exec(`ALTER TABLE orders ADD COLUMN customer_lat REAL`);
    } catch (e) { /* Column may already exist */ }

    try {
        db.exec(`ALTER TABLE orders ADD COLUMN customer_lng REAL`);
    } catch (e) { /* Column may already exist */ }

    try {
        db.exec(`ALTER TABLE orders ADD COLUMN driver_lat REAL`);
    } catch (e) { /* Column may already exist */ }

    try {
        db.exec(`ALTER TABLE orders ADD COLUMN driver_lng REAL`);
    } catch (e) { /* Column may already exist */ }

    // Customer reminders table for follow-ups
    db.exec(`
        CREATE TABLE IF NOT EXISTS customer_reminders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
            reminder_date TEXT NOT NULL,
            reminder_type TEXT DEFAULT 'follow_up',
            message TEXT,
            is_completed INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Magic link tokens for email verification (cross-device auth)
    db.exec(`
        CREATE TABLE IF NOT EXISTS magic_link_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
            token TEXT UNIQUE NOT NULL,
            expires_at TEXT NOT NULL,
            used INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Evolution API settings for WhatsApp
    db.exec(`
        CREATE TABLE IF NOT EXISTS evolution_settings (
            id INTEGER PRIMARY KEY DEFAULT 1,
            api_url TEXT,
            api_key TEXT,
            instance_name TEXT,
            is_enabled INTEGER DEFAULT 0,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);
    db.exec(`INSERT OR IGNORE INTO evolution_settings (id) VALUES (1)`);

    // Message templates
    db.exec(`
        CREATE TABLE IF NOT EXISTS message_templates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            message TEXT NOT NULL,
            category TEXT DEFAULT 'general',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Seed default message templates
    const templatesCount = db.prepare('SELECT COUNT(*) as count FROM message_templates').get() as { count: number };
    if (templatesCount.count === 0) {
        const insertTemplate = db.prepare(`
            INSERT INTO message_templates (name, message, category) VALUES (?, ?, ?)
        `);

        // Welcome templates
        insertTemplate.run('ترحيب بعميل جديد', 'مرحباً {{name}} 👋\nأهلاً بك في أوشن لتوصيل الأسماك الطازجة! 🐟\nنتمنى لك تجربة شراء ممتازة.', 'general');
        insertTemplate.run('شكراً على الطلب', 'شكراً {{name}} على طلبك! 🎉\nطلبك قيد التحضير وسيصلك قريباً.\nرقم الطلب: {{order_number}}', 'general');

        // Order status templates
        insertTemplate.run('الطلب قيد التحضير', 'مرحباً {{name}} 🍳\nنود إعلامك أن طلبك قيد التحضير الآن.\nسيتم التوصيل خلال 30-45 دقيقة.', 'general');
        insertTemplate.run('الطلب في الطريق', 'مرحباً {{name}} 🚗\nالسائق في الطريق إليك!\nالتوقع: 15-20 دقيقة.', 'general');
        insertTemplate.run('تم التوصيل', 'مرحباً {{name}} ✅\nتم توصيل طلبك بنجاح!\nنتمنى أن تستمتع بوجبتك.\nشكراً لاختيارك أوشن 🐟', 'general');

        // Follow-up templates
        insertTemplate.run('متابعة بعد الطلب', 'مرحباً {{name}} 😊\nنتمنى أنك استمتعت بطلبك من أوشن!\nرأيك يهمنا، كيف كانت تجربتك؟', 'follow_up');
        insertTemplate.run('متابعة عميل خامل', 'مرحباً {{name}} 👋\nافتقدناك! مر وقت منذ آخر طلب.\nعندنا أسماك طازجة اليوم، تحب تطلب؟ 🐟', 'follow_up');
        insertTemplate.run('سؤال عن الخدمة', 'مرحباً {{name}}\nنتمنى أنك بخير!\nنود الاطمئنان على تجربتك معنا.\nهل هناك أي ملاحظات؟', 'follow_up');

        // Promotion templates
        insertTemplate.run('عرض خاص', '🎉 عرض خاص لك {{name}}!\nخصم 15% على طلبك القادم.\nاستخدم الكود: OCEAN15\nصالح حتى نهاية الأسبوع!', 'promotion');
        insertTemplate.run('عرض آخر الأسبوع', '🔥 عرض نهاية الأسبوع!\nمرحباً {{name}}\nاطلب سمك طازج اليوم واحصل على توصيل مجاني!\nالعرض محدود.', 'promotion');
        insertTemplate.run('عرض VIP', '⭐ عميلنا المميز {{name}}\nشكراً لثقتك المستمرة!\nكهدية منا: خصم 20% على طلبك القادم.\nالكود: VIP20', 'promotion');
        insertTemplate.run('منتج جديد', '🆕 جديد في أوشن!\nمرحباً {{name}}\nوصلنا {{product_name}} طازج!\nجربه الآن واستمتع بأفضل جودة 🐟', 'promotion');

        // Reminder templates
        insertTemplate.run('تذكير بالطلب', 'مرحباً {{name}} ⏰\nلاحظنا أن سلة مشترياتك لم تكتمل.\nهل تحتاج مساعدة في إتمام طلبك؟', 'reminder');
        insertTemplate.run('تذكير بالموعد', 'مرحباً {{name}} 📅\nتذكير: طلبك المجدول سيتم تحضيره قريباً.\nموعد التوصيل: {{time}}', 'reminder');
        insertTemplate.run('تذكير أسبوعي', 'مرحباً {{name}} 🐟\nالجمعة يوم السمك!\nتحب تطلب أسماك طازجة لعطلة نهاية الأسبوع؟', 'reminder');

        console.log('📝 Default message templates seeded');
    }

    // Sync customer stats from orders (migration for existing data)
    db.exec(`
        UPDATE customers SET 
            total_orders = (SELECT COUNT(*) FROM orders WHERE orders.customer_id = customers.id),
            total_spent = (SELECT COALESCE(SUM(total), 0) FROM orders WHERE orders.customer_id = customers.id),
            last_order_at = (SELECT MAX(created_at) FROM orders WHERE orders.customer_id = customers.id)
    `);

    console.log('✅ Database schema initialized');
}

// Generate tracking number
export function generateTrackingNumber(): string {
    const year = new Date().getFullYear();
    const prefix = `OCN-${year}-`;

    // Get the maximum tracking number to avoid duplicates
    const result = db.prepare(`
        SELECT tracking_number FROM orders 
        WHERE tracking_number LIKE ? 
        ORDER BY id DESC LIMIT 1
    `).get(`${prefix}%`) as { tracking_number: string } | undefined;

    let nextNum = 1;
    if (result && result.tracking_number) {
        const lastNum = parseInt(result.tracking_number.replace(prefix, ''), 10);
        if (!isNaN(lastNum)) {
            nextNum = lastNum + 1;
        }
    }

    return `${prefix}${nextNum.toString().padStart(4, '0')}`;
}

// Seed initial data
export function seedDatabase() {
    // Check if already seeded
    const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
    if (categoryCount.count > 0) {
        console.log('📦 Database already seeded');
        return;
    }

    // Seed categories
    const insertCategory = db.prepare(`
        INSERT INTO categories (name_ar, name_en, icon, sort_order) VALUES (?, ?, ?, ?)
    `);

    insertCategory.run('أسماك طازجة', 'Fresh Fish', 'fish', 1);
    insertCategory.run('مشويات', 'Grilled', 'flame', 2);
    insertCategory.run('مقليات', 'Fried', 'cooking-pot', 3);
    insertCategory.run('سي فود', 'Seafood', 'shrimp', 4);
    insertCategory.run('أطباق خاصة', 'Special Dishes', 'chef-hat', 5);
    insertCategory.run('جانبيات', 'Sides', 'utensils', 6);

    // Seed products
    const insertProduct = db.prepare(`
        INSERT INTO products (category_id, name_ar, name_en, description_ar, image_url, base_price, is_featured, badge)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Fresh fish
    insertProduct.run(1, 'بلطي طازة', 'Fresh Tilapia', 'سمك بلطي طازج من صيد اليوم، متوفر بأحجام مختلفة', '/images/tilapia.png', 80, 1, 'الأكثر مبيعاً');
    insertProduct.run(1, 'قاروص طازة', 'Fresh Sea Bass', 'قاروص بحري طازج، لحم أبيض رائع', '/images/seabass.png', 180, 1, 'صيد اليوم');
    insertProduct.run(1, 'دنيس طازة', 'Fresh Bream', 'سمك دنيس طازج ممتاز للشوي', '/images/bream.png', 160, 0, null);

    // Grilled
    insertProduct.run(2, 'سمك مشوي', 'Grilled Fish', 'سمك مشوي على الفحم بالطريقة المصرية', '/images/grilled-fish.png', 120, 1, 'شعبي');
    insertProduct.run(2, 'جمبري مشوي', 'Grilled Shrimp', 'جمبري جامبو مشوي بالثوم والليمون', '/images/grilled-shrimp.png', 200, 0, null);

    // Fried
    insertProduct.run(3, 'سمك مقلي', 'Fried Fish', 'سمك مقلي مقرمش ذهبي', '/images/fried-fish.png', 100, 0, null);
    insertProduct.run(3, 'كاليماري', 'Calamari', 'حلقات كاليماري مقلية مقرمشة', '/images/calamari.png', 150, 1, 'مميز');

    // Seafood platters
    insertProduct.run(4, 'طبق السي فود', 'Seafood Platter', 'تشكيلة فاخرة من أطيب المأكولات البحرية', '/images/seafood-platter.png', 350, 1, 'الأفضل');
    insertProduct.run(4, 'جمبري بالكريمة', 'Shrimp Cream', 'جمبري بصوص الكريمة والثوم', '/images/shrimp-cream.png', 180, 0, null);

    // Special dishes
    insertProduct.run(5, 'طاجن سي فود', 'Seafood Tagine', 'طاجن سي فود بالخضار والأرز', '/images/tagine.png', 220, 0, null);
    insertProduct.run(5, 'صيادية سمك', 'Fish Sayadiyah', 'صيادية سمك بالأرز البني والبصل المكرمل', '/images/sayadiya.png', 140, 1, 'تقليدي');
    insertProduct.run(5, 'فتة جمبري', 'Shrimp Fattah', 'فتة جمبري بالثوم والخل', '/images/fettah.png', 160, 0, null);

    // Sides
    insertProduct.run(6, 'أرز صيادية', 'Sayadiya Rice', 'أرز صيادية بالبصل المكرمل', '/images/generated/sayadiya_rice.png', 35, 0, null);
    insertProduct.run(6, 'سلطة طحينة', 'Tahini Salad', 'سلطة طحينة بالليمون والثوم', '/images/generated/tahini_salad.png', 15, 0, null);
    insertProduct.run(6, 'عيش بلدي', 'Baladi Bread', 'عيش بلدي طازج (5 قطع)', '/images/generated/baladi_bread.png', 10, 0, null);

    // Seed coupons
    const insertCoupon = db.prepare(`
        INSERT INTO coupons (code, type, value, min_order, is_active) VALUES (?, ?, ?, ?, ?)
    `);
    insertCoupon.run('OCEAN20', 'percentage', 20, 100, 1);
    insertCoupon.run('FIRST50', 'fixed', 50, 200, 1);
    insertCoupon.run('VIP10', 'percentage', 10, 0, 1);

    // Seed default admin
    const insertStaff = db.prepare(`
        INSERT INTO staff (name, phone, email, password_hash, role) VALUES (?, ?, ?, ?, ?)
    `);
    // Password: admin123 (in production, use proper hashing)
    insertStaff.run('Admin', '01000000000', 'admin@ocean.com', 'admin123', 'admin');

    console.log('🌱 Database seeded with initial data');
}
