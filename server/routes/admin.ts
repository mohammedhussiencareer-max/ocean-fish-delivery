import { Router, Request, Response } from 'express';
import { db } from '../database.js';
import { EventEmitter } from 'events';
import { emitOrderStatusUpdate } from '../socketInstance.js';
import {
    hashPassword,
    verifyPassword,
    generateTokens,
    checkLoginAttempts,
    recordLoginAttempt,
    authenticate,
    authorize,
    refreshTokenHandler,
    logoutHandler,
    AuthenticatedRequest
} from '../middleware/auth.js';
import { loginLimiter } from '../middleware/security.js';

const router = Router();

// Event emitter for real-time updates
export const orderEvents = new EventEmitter();

// =====================
// ADMIN AUTH
// =====================

// Login with rate limiting and account lockout
router.post('/login', loginLimiter, async (req: Request, res: Response) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.status(400).json({
                error: 'Phone and password are required',
                error_ar: 'رقم الهاتف وكلمة السر مطلوبين'
            });
        }

        // Check login attempts
        const attemptCheck = checkLoginAttempts(phone);
        if (!attemptCheck.allowed) {
            const remainingMinutes = Math.ceil((attemptCheck.lockedUntil! - Date.now()) / 60000);
            return res.status(429).json({
                error: `Account locked. Try again in ${remainingMinutes} minutes`,
                error_ar: `الحساب مغلق. حاول مرة أخرى بعد ${remainingMinutes} دقيقة`
            });
        }

        const staff = db.prepare(`
            SELECT * FROM staff WHERE phone = ? AND is_active = 1
        `).get(phone) as any;

        if (!staff) {
            recordLoginAttempt(phone, false);
            return res.status(401).json({
                error: 'Invalid credentials',
                error_ar: 'بيانات الدخول غير صحيحة',
                remainingAttempts: attemptCheck.remainingAttempts - 1
            });
        }

        // Check password (support both hashed and legacy plain text)
        let isValidPassword = false;
        if (staff.password_hash.startsWith('$2')) {
            // Bcrypt hash
            isValidPassword = await verifyPassword(password, staff.password_hash);
        } else {
            // Legacy plain text (temporary, for migration)
            isValidPassword = staff.password_hash === password;

            // If valid, hash the password for next time
            if (isValidPassword) {
                const hashedPassword = await hashPassword(password);
                db.prepare('UPDATE staff SET password_hash = ? WHERE id = ?').run(hashedPassword, staff.id);
                console.log(`🔐 Password migrated to bcrypt for user: ${phone}`);
            }
        }

        if (!isValidPassword) {
            recordLoginAttempt(phone, false);
            return res.status(401).json({
                error: 'Invalid credentials',
                error_ar: 'بيانات الدخول غير صحيحة',
                remainingAttempts: attemptCheck.remainingAttempts - 1
            });
        }

        // Successful login
        recordLoginAttempt(phone, true);

        // Generate JWT tokens
        const tokens = generateTokens({
            userId: staff.id,
            role: staff.role,
            phone: staff.phone
        });

        // Set refresh token as HttpOnly cookie
        res.cookie('refreshToken', tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.json({
            success: true,
            accessToken: tokens.accessToken,
            user: {
                id: staff.id,
                name: staff.name,
                role: staff.role,
                phone: staff.phone
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed', error_ar: 'فشل تسجيل الدخول' });
    }
});

// Refresh token endpoint
router.post('/refresh', refreshTokenHandler);

// Logout endpoint
router.post('/logout', authenticate, logoutHandler);

// Check auth status
router.get('/me', authenticate, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.user });
});

// =====================
// ANALYTICS
// =====================

router.get('/analytics/today', (req: Request, res: Response) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        // Today's stats
        const todayStats = db.prepare(`
            SELECT 
                COUNT(*) as orders_count,
                COALESCE(SUM(total), 0) as total_sales,
                COALESCE(AVG(total), 0) as avg_order
            FROM orders 
            WHERE DATE(created_at) = ?
        `).get(today) as any;

        // Orders by status
        const ordersByStatus = db.prepare(`
            SELECT status, COUNT(*) as count
            FROM orders
            WHERE DATE(created_at) = ?
            GROUP BY status
        `).all(today);

        // Pending orders count
        const pendingOrders = db.prepare(`
            SELECT COUNT(*) as count FROM orders WHERE status IN ('pending', 'confirmed', 'preparing', 'shipping')
        `).get() as any;

        res.json({
            today_sales: todayStats.total_sales,
            today_orders: todayStats.orders_count,
            avg_order_value: Math.round(todayStats.avg_order),
            pending_orders: pendingOrders.count,
            orders_by_status: ordersByStatus
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

router.get('/analytics/week', (req: Request, res: Response) => {
    try {
        const weekData = db.prepare(`
            SELECT 
                DATE(created_at) as date,
                COUNT(*) as orders_count,
                COALESCE(SUM(total), 0) as total_sales
            FROM orders
            WHERE created_at >= DATE('now', '-7 days')
            GROUP BY DATE(created_at)
            ORDER BY date ASC
        `).all();

        res.json(weekData);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch week analytics' });
    }
});

router.get('/analytics/top-products', (req: Request, res: Response) => {
    try {
        const topProducts = db.prepare(`
            SELECT 
                oi.product_name,
                SUM(oi.quantity) as total_quantity,
                SUM(oi.item_total) as total_sales
            FROM order_items oi
            JOIN orders o ON oi.order_id = o.id
            WHERE o.created_at >= DATE('now', '-30 days')
            GROUP BY oi.product_name
            ORDER BY total_quantity DESC
            LIMIT 5
        `).all();

        res.json(topProducts);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch top products' });
    }
});

// =====================
// ORDERS MANAGEMENT
// =====================

router.get('/orders', (req: Request, res: Response) => {
    try {
        const { status, limit = 50 } = req.query;

        let query = `SELECT * FROM orders`;
        const params: any[] = [];

        if (status && status !== 'all') {
            query += ` WHERE status = ?`;
            params.push(status);
        }

        query += ` ORDER BY created_at DESC LIMIT ?`;
        params.push(limit);

        const orders = db.prepare(query).all(...params);
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

router.get('/orders/:id', (req: Request, res: Response) => {
    try {
        const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(req.params.id);

        res.json({ ...order, items });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

router.patch('/orders/:id/status', (req: Request, res: Response) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'preparing', 'shipping', 'delivered', 'cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        // Update timestamp based on status
        const timestampField: Record<string, string> = {
            confirmed: 'confirmed_at',
            preparing: 'prepared_at',
            shipping: 'shipped_at',
            delivered: 'delivered_at'
        };

        let query = `UPDATE orders SET status = ?`;
        const params: any[] = [status];

        if (timestampField[status]) {
            query += `, ${timestampField[status]} = CURRENT_TIMESTAMP`;
        }

        query += ` WHERE id = ?`;
        params.push(req.params.id);

        db.prepare(query).run(...params);

        // Get updated order
        const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as any;

        // Emit event for SSE real-time updates (admin dashboard)
        orderEvents.emit('order-update', order);

        // Emit Socket.io event for customer tracking page
        if (order?.tracking_number) {
            emitOrderStatusUpdate(order.tracking_number, status, order);
        }

        res.json({ success: true, order });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update order status' });
    }
});

// =====================
// PRODUCTS MANAGEMENT
// =====================

router.get('/products', (req: Request, res: Response) => {
    try {
        const products = db.prepare(`
            SELECT p.*, c.name_ar as category_name 
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            ORDER BY p.id DESC
        `).all();
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

router.post('/products', (req: Request, res: Response) => {
    try {
        const {
            category_id, name_ar, name_en, description_ar, description_en,
            image_url, base_price, is_available = 1, is_featured = 0, badge
        } = req.body;

        const result = db.prepare(`
            INSERT INTO products (category_id, name_ar, name_en, description_ar, description_en, image_url, base_price, is_available, is_featured, badge)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(category_id, name_ar, name_en, description_ar, description_en, image_url, base_price, is_available, is_featured, badge);

        res.status(201).json({ success: true, id: result.lastInsertRowid });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create product' });
    }
});

router.put('/products/:id', (req: Request, res: Response) => {
    try {
        const {
            category_id, name_ar, name_en, description_ar, description_en,
            image_url, base_price, is_available, is_featured, badge
        } = req.body;

        db.prepare(`
            UPDATE products SET 
                category_id = ?, name_ar = ?, name_en = ?, description_ar = ?, description_en = ?,
                image_url = ?, base_price = ?, is_available = ?, is_featured = ?, badge = ?
            WHERE id = ?
        `).run(category_id, name_ar, name_en, description_ar, description_en, image_url, base_price, is_available, is_featured, badge, req.params.id);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update product' });
    }
});

router.patch('/products/:id/toggle', (req: Request, res: Response) => {
    try {
        db.prepare(`
            UPDATE products SET is_available = NOT is_available WHERE id = ?
        `).run(req.params.id);

        const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
        res.json({ success: true, product });
    } catch (error) {
        res.status(500).json({ error: 'Failed to toggle product' });
    }
});

router.delete('/products/:id', (req: Request, res: Response) => {
    try {
        db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

// =====================
// COUPONS MANAGEMENT
// =====================

router.get('/coupons', (req: Request, res: Response) => {
    try {
        const coupons = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all();
        res.json(coupons);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch coupons' });
    }
});

router.post('/coupons', (req: Request, res: Response) => {
    try {
        const { code, type, value, min_order, max_discount, usage_limit, valid_from, valid_until } = req.body;

        const result = db.prepare(`
            INSERT INTO coupons (code, type, value, min_order, max_discount, usage_limit, valid_from, valid_until)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(code.toUpperCase(), type, value, min_order, max_discount, usage_limit, valid_from, valid_until);

        res.status(201).json({ success: true, id: result.lastInsertRowid });
    } catch (error: any) {
        if (error.message?.includes('UNIQUE')) {
            return res.status(400).json({ error: 'Coupon code already exists' });
        }
        res.status(500).json({ error: 'Failed to create coupon' });
    }
});

router.patch('/coupons/:id/toggle', (req: Request, res: Response) => {
    try {
        db.prepare('UPDATE coupons SET is_active = NOT is_active WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to toggle coupon' });
    }
});

router.delete('/coupons/:id', (req: Request, res: Response) => {
    try {
        db.prepare('DELETE FROM coupons WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete coupon' });
    }
});

// =====================
// CUSTOMERS
// =====================

router.get('/customers', (req: Request, res: Response) => {
    try {
        const customers = db.prepare(`
            SELECT * FROM customers ORDER BY total_spent DESC LIMIT 100
        `).all();
        res.json(customers);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
});

// =====================
// REAL-TIME EVENTS (SSE)
// =====================

router.get('/orders/stream', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Send heartbeat every 30 seconds
    const heartbeat = setInterval(() => {
        res.write(': heartbeat\n\n');
    }, 30000);

    // Listen for order events
    const onOrderUpdate = (order: any) => {
        res.write(`event: order-update\n`);
        res.write(`data: ${JSON.stringify(order)}\n\n`);
    };

    const onNewOrder = (order: any) => {
        res.write(`event: new-order\n`);
        res.write(`data: ${JSON.stringify(order)}\n\n`);
    };

    orderEvents.on('order-update', onOrderUpdate);
    orderEvents.on('new-order', onNewOrder);

    // Cleanup on close
    req.on('close', () => {
        clearInterval(heartbeat);
        orderEvents.off('order-update', onOrderUpdate);
        orderEvents.off('new-order', onNewOrder);
    });
});

// =====================
// DATA EXPORT (CSV)
// =====================

// Export orders as CSV (no auth required as it's accessed from admin page)
router.get('/export/orders', (req: Request, res: Response) => {
    try {
        const orders = db.prepare(`
            SELECT 
                o.id,
                o.tracking_number,
                o.customer_name,
                o.customer_phone,
                o.address_text,
                o.status,
                o.subtotal,
                o.delivery_fee,
                o.discount,
                o.total,
                o.payment_method,
                o.notes,
                o.created_at
            FROM orders o
            ORDER BY o.created_at DESC
        `).all() as any[];

        // Create CSV
        const headers = ['ID', 'Tracking Number', 'Customer Name', 'Phone', 'Address', 'Status', 'Subtotal', 'Delivery Fee', 'Discount', 'Total', 'Payment Method', 'Notes', 'Created At'];
        const csvRows = [headers.join(',')];

        for (const order of orders) {
            const row = [
                order.id,
                order.tracking_number,
                `"${(order.customer_name || '').replace(/"/g, '""')}"`,
                order.customer_phone,
                `"${(order.address_text || '').replace(/"/g, '""')}"`,
                order.status,
                order.subtotal,
                order.delivery_fee,
                order.discount,
                order.total,
                order.payment_method,
                `"${(order.notes || '').replace(/"/g, '""')}"`,
                order.created_at
            ];
            csvRows.push(row.join(','));
        }

        const csv = csvRows.join('\n');

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=orders_${new Date().toISOString().split('T')[0]}.csv`);
        // Add BOM for Excel UTF-8 support
        res.send('\ufeff' + csv);
    } catch (error) {
        console.error('Export orders error:', error);
        res.status(500).json({ error: 'Failed to export orders' });
    }
});

// Export customers as CSV (no auth required as it's accessed from admin page)
router.get('/export/customers', (req: Request, res: Response) => {
    try {
        const customers = db.prepare(`
            SELECT 
                id,
                name,
                phone,
                email,
                total_orders,
                total_spent,
                created_at
            FROM customers
            ORDER BY created_at DESC
        `).all() as any[];

        // Create CSV
        const headers = ['ID', 'Name', 'Phone', 'Email', 'Total Orders', 'Total Spent', 'Created At'];
        const csvRows = [headers.join(',')];

        for (const customer of customers) {
            const row = [
                customer.id,
                `"${(customer.name || '').replace(/"/g, '""')}"`,
                customer.phone,
                customer.email || '',
                customer.total_orders || 0,
                customer.total_spent || 0,
                customer.created_at
            ];
            csvRows.push(row.join(','));
        }

        const csv = csvRows.join('\n');

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=customers_${new Date().toISOString().split('T')[0]}.csv`);
        // Add BOM for Excel UTF-8 support
        res.send('\ufeff' + csv);
    } catch (error) {
        console.error('Export customers error:', error);
        res.status(500).json({ error: 'Failed to export customers' });
    }
});

// =====================
// DATABASE RESET (DANGER ZONE)
// =====================

// Reset all data (requires confirmation code)
router.post('/database/reset', authenticate, (req: Request, res: Response) => {
    try {
        const { confirmCode, resetType } = req.body;

        // Require confirmation code "DELETE-ALL-DATA"
        if (confirmCode !== 'DELETE-ALL-DATA') {
            return res.status(400).json({
                error: 'Invalid confirmation code',
                error_ar: 'كود التأكيد غير صحيح'
            });
        }

        const resetTransaction = db.transaction(() => {
            if (resetType === 'orders' || resetType === 'all') {
                db.prepare('DELETE FROM order_items').run();
                db.prepare('DELETE FROM orders').run();
                db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('orders', 'order_items')").run();
            }

            if (resetType === 'customers' || resetType === 'all') {
                db.prepare('DELETE FROM addresses').run();
                db.prepare('DELETE FROM magic_link_tokens').run();
                db.prepare('DELETE FROM customer_reminders').run();
                db.prepare('DELETE FROM customers').run();
                db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('customers', 'addresses', 'magic_link_tokens', 'customer_reminders')").run();
            }

            if (resetType === 'all') {
                db.prepare('DELETE FROM coupons').run();
                db.prepare("DELETE FROM sqlite_sequence WHERE name = 'coupons'").run();
            }
        });

        resetTransaction();

        res.json({
            success: true,
            message: `Database ${resetType} data has been reset`,
            message_ar: `تم مسح بيانات ${resetType === 'all' ? 'كل' : resetType}`
        });
    } catch (error) {
        console.error('Database reset error:', error);
        res.status(500).json({ error: 'Failed to reset database' });
    }
});

// Get database stats
router.get('/database/stats', authenticate, (req: Request, res: Response) => {
    try {
        const stats = {
            orders: (db.prepare('SELECT COUNT(*) as count FROM orders').get() as any).count,
            customers: (db.prepare('SELECT COUNT(*) as count FROM customers').get() as any).count,
            products: (db.prepare('SELECT COUNT(*) as count FROM products').get() as any).count,
            coupons: (db.prepare('SELECT COUNT(*) as count FROM coupons').get() as any).count,
        };

        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get database stats' });
    }
});

export default router;
