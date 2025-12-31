import { Router, Request, Response } from 'express';
import { db } from '../database.js';

const router = Router();

// CRM Settings
const CRM_SETTINGS = {
    INACTIVE_DAYS: 10,  // العميل خامل بعد 10 أيام
    VIP_WEEKLY_SPEND: 1000,  // VIP = 1000 جنيه/أسبوع
};

// =====================
// CUSTOMERS
// =====================

// Get all customers with CRM data
router.get('/customers', (req: Request, res: Response) => {
    try {
        const { segment, zone, search, inactive } = req.query;

        let query = `
            SELECT 
                c.*,
                COUNT(o.id) as order_count,
                MAX(o.created_at) as last_order_date,
                COALESCE(SUM(o.total), 0) as lifetime_value
            FROM customers c
            LEFT JOIN orders o ON c.id = o.customer_id
        `;

        const conditions: string[] = [];
        const params: any[] = [];

        if (search) {
            conditions.push(`(c.name LIKE ? OR c.phone LIKE ?)`);
            params.push(`%${search}%`, `%${search}%`);
        }

        if (segment && segment !== 'all') {
            conditions.push(`c.segment = ?`);
            params.push(segment);
        }

        if (zone && zone !== 'all') {
            conditions.push(`c.zone = ?`);
            params.push(zone);
        }

        // Inactive customers (no order in last 10 days)
        if (inactive === 'true') {
            conditions.push(`(c.last_order_at IS NULL OR date(c.last_order_at) < date('now', '-${CRM_SETTINGS.INACTIVE_DAYS} days'))`);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' GROUP BY c.id ORDER BY c.created_at DESC';

        const customers = db.prepare(query).all(...params);
        res.json(customers);
    } catch (error) {
        console.error('Failed to fetch customers:', error);
        res.status(500).json({ error: 'فشل في جلب العملاء' });
    }
});

// Get customer by ID with full details
router.get('/customers/:id', (req: Request, res: Response) => {
    try {
        const customer = db.prepare(`
            SELECT 
                c.*,
                COUNT(o.id) as order_count,
                COALESCE(SUM(o.total), 0) as lifetime_value
            FROM customers c
            LEFT JOIN orders o ON c.id = o.customer_id
            WHERE c.id = ?
            GROUP BY c.id
        `).get(req.params.id);

        if (!customer) {
            return res.status(404).json({ error: 'العميل غير موجود' });
        }

        // Get customer orders
        const orders = db.prepare(`
            SELECT id, tracking_number, total, status, created_at
            FROM orders WHERE customer_id = ?
            ORDER BY created_at DESC LIMIT 20
        `).all(req.params.id);

        // Get favorite products
        const favorites = db.prepare(`
            SELECT oi.product_name, COUNT(*) as count, SUM(oi.item_total) as total
            FROM order_items oi
            JOIN orders o ON oi.order_id = o.id
            WHERE o.customer_id = ?
            GROUP BY oi.product_name
            ORDER BY count DESC LIMIT 5
        `).all(req.params.id);

        // Get reminders
        const reminders = db.prepare(`
            SELECT * FROM customer_reminders
            WHERE customer_id = ? AND is_completed = 0
            ORDER BY reminder_date ASC
        `).all(req.params.id);

        res.json({ ...(customer as object), orders, favorites, reminders });
    } catch (error) {
        console.error('Failed to fetch customer:', error);
        res.status(500).json({ error: 'فشل في جلب بيانات العميل' });
    }
});

// Update customer
router.put('/customers/:id', (req: Request, res: Response) => {
    try {
        const { segment, notes, zone, name, phone, email } = req.body;

        const updates: string[] = [];
        const params: any[] = [];

        if (name !== undefined) { updates.push('name = ?'); params.push(name); }
        if (phone !== undefined) { updates.push('phone = ?'); params.push(phone); }
        if (email !== undefined) { updates.push('email = ?'); params.push(email); }
        if (segment !== undefined) { updates.push('segment = ?'); params.push(segment); }
        if (notes !== undefined) { updates.push('notes = ?'); params.push(notes); }
        if (zone !== undefined) { updates.push('zone = ?'); params.push(zone); }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'لا توجد بيانات للتحديث' });
        }

        params.push(req.params.id);
        db.prepare(`UPDATE customers SET ${updates.join(', ')} WHERE id = ?`).run(...params);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تحديث العميل' });
    }
});

// Get customer stats (for dashboard)
router.get('/customers/stats/overview', (req: Request, res: Response) => {
    try {
        const totalCustomers = db.prepare('SELECT COUNT(*) as count FROM customers').get() as { count: number };

        const newThisMonth = db.prepare(`
            SELECT COUNT(*) as count FROM customers 
            WHERE date(created_at) >= date('now', 'start of month')
        `).get() as { count: number };

        const vipCustomers = db.prepare(`
            SELECT COUNT(*) as count FROM customers WHERE segment = 'vip'
        `).get() as { count: number };

        const inactiveCustomers = db.prepare(`
            SELECT COUNT(*) as count FROM customers 
            WHERE last_order_at IS NULL 
            OR date(last_order_at) < date('now', '-${CRM_SETTINGS.INACTIVE_DAYS} days')
        `).get() as { count: number };

        res.json({
            total: totalCustomers.count,
            newThisMonth: newThisMonth.count,
            vip: vipCustomers.count,
            inactive: inactiveCustomers.count,
        });
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب الإحصائيات' });
    }
});

// Get zones list
router.get('/customers/zones/list', (req: Request, res: Response) => {
    try {
        const zones = db.prepare(`
            SELECT DISTINCT zone FROM customers WHERE zone IS NOT NULL AND zone != ''
        `).all();
        res.json(zones.map((z: any) => z.zone));
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب المناطق' });
    }
});

// =====================
// REMINDERS
// =====================

// Get all reminders
router.get('/reminders', (req: Request, res: Response) => {
    try {
        const { today, upcoming, overdue } = req.query;

        let query = `
            SELECT r.*, c.name as customer_name, c.phone as customer_phone
            FROM customer_reminders r
            JOIN customers c ON r.customer_id = c.id
            WHERE r.is_completed = 0
        `;

        if (today === 'true') {
            query += ` AND date(r.reminder_date) = date('now')`;
        } else if (upcoming === 'true') {
            query += ` AND date(r.reminder_date) > date('now')`;
        } else if (overdue === 'true') {
            query += ` AND date(r.reminder_date) < date('now')`;
        }

        query += ' ORDER BY r.reminder_date ASC';

        const reminders = db.prepare(query).all();
        res.json(reminders);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب التذكيرات' });
    }
});

// Create reminder
router.post('/reminders', (req: Request, res: Response) => {
    try {
        const { customer_id, reminder_date, reminder_type, message } = req.body;

        if (!customer_id || !reminder_date) {
            return res.status(400).json({ error: 'العميل والتاريخ مطلوبين' });
        }

        const result = db.prepare(`
            INSERT INTO customer_reminders (customer_id, reminder_date, reminder_type, message)
            VALUES (?, ?, ?, ?)
        `).run(customer_id, reminder_date, reminder_type || 'follow_up', message);

        res.status(201).json({ success: true, id: result.lastInsertRowid });
    } catch (error) {
        res.status(500).json({ error: 'فشل في إنشاء التذكير' });
    }
});

// Complete reminder
router.patch('/reminders/:id/complete', (req: Request, res: Response) => {
    try {
        db.prepare('UPDATE customer_reminders SET is_completed = 1 WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تحديث التذكير' });
    }
});

// Delete reminder
router.delete('/reminders/:id', (req: Request, res: Response) => {
    try {
        db.prepare('DELETE FROM customer_reminders WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في حذف التذكير' });
    }
});

// =====================
// INACTIVE CUSTOMERS
// =====================

// Get inactive customers (not ordered in 10+ days)
router.get('/customers/inactive/list', (req: Request, res: Response) => {
    try {
        const customers = db.prepare(`
            SELECT 
                c.*,
                julianday('now') - julianday(c.last_order_at) as days_since_order
            FROM customers c
            WHERE c.last_order_at IS NOT NULL 
            AND date(c.last_order_at) < date('now', '-${CRM_SETTINGS.INACTIVE_DAYS} days')
            ORDER BY c.last_order_at DESC
        `).all();
        res.json(customers);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب العملاء الخاملين' });
    }
});

// =====================
// TOP CUSTOMERS
// =====================

// Get top customers by spend
router.get('/customers/top/spend', (req: Request, res: Response) => {
    try {
        const limit = parseInt(req.query.limit as string) || 10;
        const customers = db.prepare(`
            SELECT 
                c.id, c.name, c.phone, c.segment,
                COUNT(o.id) as order_count,
                COALESCE(SUM(o.total), 0) as total_spent
            FROM customers c
            LEFT JOIN orders o ON c.id = o.customer_id
            GROUP BY c.id
            ORDER BY total_spent DESC
            LIMIT ?
        `).all(limit);
        res.json(customers);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب أفضل العملاء' });
    }
});

// =====================
// ANALYTICS
// =====================

// Get analytics stats
router.get('/analytics/stats', (req: Request, res: Response) => {
    try {
        const totalCustomers = db.prepare('SELECT COUNT(*) as count FROM customers').get() as { count: number };

        const newCustomersThisMonth = db.prepare(`
            SELECT COUNT(*) as count FROM customers 
            WHERE date(created_at) >= date('now', 'start of month')
        `).get() as { count: number };

        const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get() as { count: number };

        const ordersThisMonth = db.prepare(`
            SELECT COUNT(*) as count FROM orders 
            WHERE date(created_at) >= date('now', 'start of month')
        `).get() as { count: number };

        const totalRevenue = db.prepare('SELECT COALESCE(SUM(total), 0) as sum FROM orders WHERE status != ?').get('cancelled') as { sum: number };

        const revenueThisMonth = db.prepare(`
            SELECT COALESCE(SUM(total), 0) as sum FROM orders 
            WHERE date(created_at) >= date('now', 'start of month') AND status != ?
        `).get('cancelled') as { sum: number };

        const avgOrderValue = totalOrders.count > 0 ? totalRevenue.sum / totalOrders.count : 0;

        res.json({
            totalCustomers: totalCustomers.count,
            newCustomersThisMonth: newCustomersThisMonth.count,
            totalOrders: totalOrders.count,
            ordersThisMonth: ordersThisMonth.count,
            totalRevenue: totalRevenue.sum,
            revenueThisMonth: revenueThisMonth.sum,
            avgOrderValue,
        });
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب الإحصائيات' });
    }
});

// Get top products
router.get('/analytics/top-products', (req: Request, res: Response) => {
    try {
        const products = db.prepare(`
            SELECT 
                product_name,
                COUNT(*) as count,
                SUM(item_total) as total
            FROM order_items
            GROUP BY product_name
            ORDER BY count DESC
            LIMIT 10
        `).all();
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب المنتجات الأكثر طلباً' });
    }
});

// Get daily sales (last 7 days)
router.get('/analytics/daily-sales', (req: Request, res: Response) => {
    try {
        const sales = db.prepare(`
            SELECT 
                date(created_at) as date,
                COUNT(*) as orders,
                COALESCE(SUM(total), 0) as revenue
            FROM orders
            WHERE date(created_at) >= date('now', '-7 days')
            AND status != 'cancelled'
            GROUP BY date(created_at)
            ORDER BY date(created_at) ASC
        `).all();
        res.json(sales);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب المبيعات اليومية' });
    }
});

export default router;

