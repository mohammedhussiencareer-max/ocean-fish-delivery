import { Router, Request, Response } from 'express';
import { db } from '../database.js';

const router = Router();

// =====================
// DRIVER MANAGEMENT (Admin)
// =====================

// Get all drivers
router.get('/drivers', (req: Request, res: Response) => {
    try {
        const drivers = db.prepare(`
            SELECT id, name, phone, is_active, is_available, total_deliveries, created_at
            FROM drivers ORDER BY created_at DESC
        `).all();
        res.json(drivers);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب السائقين' });
    }
});

// Get single driver
router.get('/drivers/:id', (req: Request, res: Response) => {
    try {
        const driver = db.prepare(`
            SELECT id, name, phone, is_active, is_available, total_deliveries, created_at
            FROM drivers WHERE id = ?
        `).get(req.params.id);

        if (!driver) {
            return res.status(404).json({ error: 'السائق غير موجود' });
        }
        res.json(driver);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب السائق' });
    }
});

// Create driver
router.post('/drivers', (req: Request, res: Response) => {
    try {
        const { name, phone, pin_code } = req.body;

        if (!name || !phone || !pin_code) {
            return res.status(400).json({ error: 'الاسم ورقم التليفون والـ PIN مطلوبين' });
        }

        if (pin_code.length !== 4 || !/^\d{4}$/.test(pin_code)) {
            return res.status(400).json({ error: 'PIN يجب أن يكون 4 أرقام' });
        }

        const result = db.prepare(`
            INSERT INTO drivers (name, phone, pin_code) VALUES (?, ?, ?)
        `).run(name, phone, pin_code);

        res.status(201).json({ success: true, id: result.lastInsertRowid });
    } catch (error: any) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(400).json({ error: 'رقم التليفون موجود بالفعل' });
        }
        res.status(500).json({ error: 'فشل في إنشاء السائق' });
    }
});

// Update driver
router.put('/drivers/:id', (req: Request, res: Response) => {
    try {
        const { name, phone, pin_code, is_active, is_available } = req.body;

        const updates: string[] = [];
        const params: any[] = [];

        if (name !== undefined) { updates.push('name = ?'); params.push(name); }
        if (phone !== undefined) { updates.push('phone = ?'); params.push(phone); }
        if (pin_code !== undefined) { updates.push('pin_code = ?'); params.push(pin_code); }
        if (is_active !== undefined) { updates.push('is_active = ?'); params.push(is_active ? 1 : 0); }
        if (is_available !== undefined) { updates.push('is_available = ?'); params.push(is_available ? 1 : 0); }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'لا توجد بيانات للتحديث' });
        }

        params.push(req.params.id);
        db.prepare(`UPDATE drivers SET ${updates.join(', ')} WHERE id = ?`).run(...params);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تحديث السائق' });
    }
});

// Delete driver
router.delete('/drivers/:id', (req: Request, res: Response) => {
    try {
        const result = db.prepare('DELETE FROM drivers WHERE id = ?').run(req.params.id);
        if (result.changes === 0) {
            return res.status(404).json({ error: 'السائق غير موجود' });
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في حذف السائق' });
    }
});

// Toggle driver availability
router.patch('/drivers/:id/toggle-availability', (req: Request, res: Response) => {
    try {
        db.prepare(`UPDATE drivers SET is_available = NOT is_available WHERE id = ?`).run(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تحديث حالة السائق' });
    }
});

// =====================
// DELIVERY SETTINGS
// =====================

// Get delivery settings
router.get('/delivery-settings', (req: Request, res: Response) => {
    try {
        const settings = db.prepare('SELECT * FROM delivery_settings WHERE id = 1').get();
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب الإعدادات' });
    }
});

// Update delivery settings
router.put('/delivery-settings', (req: Request, res: Response) => {
    try {
        const {
            auto_status_enabled,
            auto_prepare_immediate,
            auto_prepare_scheduled,
            prepare_before_minutes,
            driver_reminder_enabled,
            driver_reminder_minutes
        } = req.body;

        db.prepare(`
            UPDATE delivery_settings SET
                auto_status_enabled = ?,
                auto_prepare_immediate = ?,
                auto_prepare_scheduled = ?,
                prepare_before_minutes = ?,
                driver_reminder_enabled = ?,
                driver_reminder_minutes = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = 1
        `).run(
            auto_status_enabled ? 1 : 0,
            auto_prepare_immediate ? 1 : 0,
            auto_prepare_scheduled ? 1 : 0,
            prepare_before_minutes || 30,
            driver_reminder_enabled ? 1 : 0,
            driver_reminder_minutes || 30
        );

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تحديث الإعدادات' });
    }
});

// =====================
// ORDER-DRIVER ASSIGNMENT
// =====================

// Assign driver to order
router.patch('/orders/:orderId/assign-driver', (req: Request, res: Response) => {
    try {
        const { driver_id } = req.body;

        db.prepare(`
            UPDATE orders SET driver_id = ?, driver_picked_at = CURRENT_TIMESTAMP WHERE id = ?
        `).run(driver_id, req.params.orderId);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تعيين السائق' });
    }
});

// Get orders for a driver
router.get('/driver/:driverId/orders', (req: Request, res: Response) => {
    try {
        const orders = db.prepare(`
            SELECT * FROM orders 
            WHERE driver_id = ? AND status IN ('confirmed', 'preparing', 'shipping')
            ORDER BY created_at DESC
        `).all(req.params.driverId);
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب الطلبات' });
    }
});

// Get available orders (not assigned)
router.get('/orders/available', (req: Request, res: Response) => {
    try {
        const orders = db.prepare(`
            SELECT * FROM orders 
            WHERE driver_id IS NULL AND status IN ('confirmed', 'preparing')
            ORDER BY created_at ASC
        `).all();
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب الطلبات المتاحة' });
    }
});

// Driver picks up an order
router.patch('/orders/:orderId/pickup', (req: Request, res: Response) => {
    try {
        const { driver_id } = req.body;

        // Check if order is still available
        const order = db.prepare('SELECT driver_id FROM orders WHERE id = ?').get(req.params.orderId) as any;

        if (order?.driver_id) {
            return res.status(400).json({ error: 'الطلب محجوز لسائق آخر' });
        }

        db.prepare(`
            UPDATE orders SET 
                driver_id = ?, 
                driver_picked_at = CURRENT_TIMESTAMP,
                status = 'shipping',
                shipped_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(driver_id, req.params.orderId);

        // Increment driver deliveries count
        db.prepare('UPDATE drivers SET total_deliveries = total_deliveries + 1 WHERE id = ?').run(driver_id);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في استلام الطلب' });
    }
});

// =====================
// DRIVER AUTHENTICATION
// =====================

// Driver login
router.post('/driver/login', (req: Request, res: Response) => {
    try {
        const { phone, pin_code } = req.body;

        if (!phone || !pin_code) {
            return res.status(400).json({ error: 'رقم التليفون والـ PIN مطلوبين' });
        }

        const driver = db.prepare(`
            SELECT id, name, phone, is_active, is_available FROM drivers 
            WHERE phone = ? AND pin_code = ?
        `).get(phone, pin_code) as any;

        if (!driver) {
            return res.status(401).json({ error: 'رقم التليفون أو الـ PIN غير صحيح' });
        }

        if (!driver.is_active) {
            return res.status(403).json({ error: 'حسابك غير مفعل. تواصل مع الإدارة.' });
        }

        res.json({
            success: true,
            driver: {
                id: driver.id,
                name: driver.name,
                phone: driver.phone,
                is_available: driver.is_available
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تسجيل الدخول' });
    }
});

// Driver update order status
router.patch('/driver/orders/:orderId/status', (req: Request, res: Response) => {
    try {
        const { status, driver_id } = req.body;

        // Verify driver owns this order
        const order = db.prepare('SELECT driver_id FROM orders WHERE id = ?').get(req.params.orderId) as any;

        if (order?.driver_id !== driver_id) {
            return res.status(403).json({ error: 'غير مصرح لك بتعديل هذا الطلب' });
        }

        const timestampField = status === 'delivered' ? 'delivered_at' : null;

        if (timestampField) {
            db.prepare(`UPDATE orders SET status = ?, ${timestampField} = CURRENT_TIMESTAMP WHERE id = ?`)
                .run(status, req.params.orderId);
        } else {
            db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.orderId);
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تحديث حالة الطلب' });
    }
});

export default router;
