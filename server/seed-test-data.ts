/**
 * Seed Test Data Script
 * Adds realistic sample data for testing the system
 * Run with: npx tsx server/seed-test-data.ts
 */

import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '..', 'data', 'ocean.db');
const db = new Database(dbPath);

// Helper to generate random tracking number
function generateTrackingNumber(): string {
    const prefix = 'OCN';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
}

// Helper to get random date in the past N days
function randomDate(daysBack: number): string {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * daysBack));
    date.setHours(Math.floor(Math.random() * 12) + 8); // 8 AM - 8 PM
    date.setMinutes(Math.floor(Math.random() * 60));
    return date.toISOString();
}

// Sample data arrays
const customerNames = [
    'أحمد محمد علي',
    'محمد إبراهيم حسن',
    'فاطمة أحمد محمود',
    'سارة خالد يوسف',
    'عمر عبدالله سالم',
    'مريم حسين فؤاد',
    'يوسف محمد عادل',
    'نورا سعيد كمال',
    'خالد أحمد رشدي',
    'هدى محمد صالح',
    'إبراهيم عادل منصور',
    'سمية حسن علي',
    'طارق محمود عمر',
    'رنا محمد فاروق',
    'وليد سامي أحمد'
];

const phoneNumbers = [
    '01001234567',
    '01012345678',
    '01112345678',
    '01223456789',
    '01023456789',
    '01123456789',
    '01234567890',
    '01034567890',
    '01134567890',
    '01245678901',
    '01045678901',
    '01145678901',
    '01256789012',
    '01056789012',
    '01156789012'
];

const addresses = [
    'شارع الجيش، سموحة، الإسكندرية',
    'شارع خالد ابن الوليد، الإبراهيمية، الإسكندرية',
    'شارع أبو قير، سيدي بشر، الإسكندرية',
    'شارع 45، سموحة، الإسكندرية',
    'شارع السلطان حسين، رشدي، الإسكندرية',
    'شارع فؤاد، محطة الرمل، الإسكندرية',
    'شارع جمال عبد الناصر، ميامي، الإسكندرية',
    'شارع مصطفى كامل، ستانلي، الإسكندرية',
    'كورنيش الإسكندرية، المنشية، الإسكندرية',
    'شارع الترعة، العجمي، الإسكندرية',
    'شارع الإسكندر الأكبر، الشاطبي، الإسكندرية',
    'شارع البحرية، بحري، الإسكندرية',
    'المعمورة البلد، المعمورة، الإسكندرية',
    'شارع الحرية، المندرة، الإسكندرية',
    'شارع جمال عبد الناصر، جليم، الإسكندرية'
];

const products = [
    { name: 'سمك بلطي', price: 85 },
    { name: 'سمك بوري', price: 120 },
    { name: 'جمبري جامبو', price: 280 },
    { name: 'كاليماري طازج', price: 180 },
    { name: 'سمك دنيس', price: 220 },
    { name: 'سمك قاروص', price: 250 },
    { name: 'سمك مكرونة', price: 95 },
    { name: 'فسيخ وبطارخ', price: 350 },
    { name: 'سردين طازج', price: 60 },
    { name: 'سمك تونة', price: 200 }
];

const statuses = ['pending', 'confirmed', 'preparing', 'shipping', 'delivered'];
const paymentMethods = ['cash', 'card', 'wallet'];

console.log('🌊 Starting Ocean Fish Delivery Test Data Seeding...\n');

// Clear existing test data (optional - comment out if you want to keep existing data)
console.log('🗑️  Clearing existing orders and customers...');
db.exec('DELETE FROM order_items');
db.exec('DELETE FROM orders');
db.exec('DELETE FROM customers');

// Insert customers
console.log('👥 Creating customers...');
const insertCustomer = db.prepare(`
    INSERT INTO customers (name, phone, email, total_orders, total_spent, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
`);

const customers: { id: number; name: string; phone: string }[] = [];

for (let i = 0; i < customerNames.length; i++) {
    const totalOrders = Math.floor(Math.random() * 10) + 1;
    const totalSpent = totalOrders * (Math.random() * 300 + 100);
    const email = i % 3 === 0 ? `customer${i + 1}@example.com` : null;
    const createdAt = randomDate(60); // Created in the last 60 days

    try {
        const result = insertCustomer.run(
            customerNames[i],
            phoneNumbers[i],
            email,
            totalOrders,
            Math.round(totalSpent * 100) / 100,
            createdAt
        );
        customers.push({
            id: result.lastInsertRowid as number,
            name: customerNames[i],
            phone: phoneNumbers[i]
        });
        console.log(`   ✓ Added customer: ${customerNames[i]}`);
    } catch (error: any) {
        console.log(`   ⚠ Customer ${customerNames[i]} already exists, skipping...`);
    }
}

// Insert orders with different dates and statuses
console.log('\n📦 Creating orders...');
const insertOrder = db.prepare(`
    INSERT INTO orders (
        tracking_number, customer_id, customer_name, customer_phone,
        address_text, status, subtotal, delivery_fee, discount,
        coupon_code, total, payment_method, notes, created_at,
        confirmed_at, prepared_at, shipped_at, delivered_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertOrderItem = db.prepare(`
    INSERT INTO order_items (
        order_id, product_id, product_name, quantity, weight,
        unit_price, selected_cleaning, selected_cooking, item_total
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

// Create 30 orders with varying dates
for (let i = 0; i < 30; i++) {
    const customer = customers[Math.floor(Math.random() * customers.length)];
    const address = addresses[Math.floor(Math.random() * addresses.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];

    // Generate order items (1-4 items per order)
    const itemCount = Math.floor(Math.random() * 4) + 1;
    let subtotal = 0;
    const orderItems: { product: typeof products[0]; quantity: number; weight: number }[] = [];

    for (let j = 0; j < itemCount; j++) {
        const product = products[Math.floor(Math.random() * products.length)];
        const quantity = Math.floor(Math.random() * 3) + 1;
        const weight = (Math.random() * 2 + 0.5).toFixed(2);
        const itemTotal = product.price * parseFloat(weight);
        subtotal += itemTotal;
        orderItems.push({ product, quantity, weight: parseFloat(weight) });
    }

    const deliveryFee = 25;
    const discount = Math.random() > 0.7 ? Math.floor(subtotal * 0.1) : 0;
    const couponCode = discount > 0 ? 'FISH10' : null;
    const total = subtotal + deliveryFee - discount;

    // Generate timestamps based on status
    const createdAt = randomDate(30);
    const createdDate = new Date(createdAt);

    let confirmedAt = null;
    let preparedAt = null;
    let shippedAt = null;
    let deliveredAt = null;

    if (['confirmed', 'preparing', 'shipping', 'delivered'].includes(status)) {
        confirmedAt = new Date(createdDate.getTime() + 15 * 60000).toISOString(); // 15 min after
    }
    if (['preparing', 'shipping', 'delivered'].includes(status)) {
        preparedAt = new Date(createdDate.getTime() + 45 * 60000).toISOString(); // 45 min after
    }
    if (['shipping', 'delivered'].includes(status)) {
        shippedAt = new Date(createdDate.getTime() + 60 * 60000).toISOString(); // 1 hour after
    }
    if (status === 'delivered') {
        deliveredAt = new Date(createdDate.getTime() + 90 * 60000).toISOString(); // 1.5 hours after
    }

    const notes = Math.random() > 0.7 ? 'الرجاء الاتصال قبل الوصول' : null;

    try {
        const orderResult = insertOrder.run(
            generateTrackingNumber(),
            customer.id,
            customer.name,
            customer.phone,
            address,
            status,
            Math.round(subtotal * 100) / 100,
            deliveryFee,
            discount,
            couponCode,
            Math.round(total * 100) / 100,
            paymentMethod,
            notes,
            createdAt,
            confirmedAt,
            preparedAt,
            shippedAt,
            deliveredAt
        );

        const orderId = orderResult.lastInsertRowid as number;

        // Insert order items
        for (const item of orderItems) {
            const cleaningOptions = ['تنظيف كامل', 'تنظيف جزئي', 'بدون تنظيف'];
            const cookingOptions = ['شوي', 'قلي', 'طاجن', 'بدون طبخ'];

            insertOrderItem.run(
                orderId,
                null,
                item.product.name,
                item.quantity,
                item.weight,
                item.product.price,
                cleaningOptions[Math.floor(Math.random() * cleaningOptions.length)],
                cookingOptions[Math.floor(Math.random() * cookingOptions.length)],
                Math.round(item.product.price * item.weight * 100) / 100
            );
        }

        console.log(`   ✓ Order #${orderId}: ${status} - ${customer.name} - ${Math.round(total)} EGP`);
    } catch (error: any) {
        console.log(`   ⚠ Error creating order: ${error.message}`);
    }
}

// Summary
const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders').get() as { count: number };
const customerCount = db.prepare('SELECT COUNT(*) as count FROM customers').get() as { count: number };
const totalRevenue = db.prepare('SELECT SUM(total) as total FROM orders WHERE status = ?').get('delivered') as { total: number };

console.log('\n✅ Seeding completed!');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`📊 Summary:`);
console.log(`   👥 Customers: ${customerCount.count}`);
console.log(`   📦 Orders: ${orderCount.count}`);
console.log(`   💰 Total Revenue (delivered): ${Math.round(totalRevenue.total || 0)} EGP`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

db.close();
