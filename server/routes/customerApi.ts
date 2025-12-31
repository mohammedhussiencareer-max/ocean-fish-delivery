import express from 'express';
import crypto from 'crypto';
import { db } from '../database.js';
import { sendEmail } from '../services/emailService.js';

const router = express.Router();

// =====================
// TYPES
// =====================

interface Customer {
    id: number;
    name: string;
    phone: string;
    email: string | null;
    total_orders: number;
    total_spent: number;
    created_at: string;
}

interface Address {
    id: number;
    customer_id: number;
    label: string | null;
    address_text: string;
    is_default: number;
}

interface MagicLinkToken {
    id: number;
    customer_id: number;
    token: string;
    expires_at: string;
    used: number;
}

// =====================
// CUSTOMER LOOKUP (Public - returns minimal info)
// =====================

// GET - Lookup customer by phone (query param)
router.get('/customer/lookup', (req, res) => {
    try {
        const phone = req.query.phone as string;

        if (!phone) {
            return res.status(400).json({
                error: 'Phone number is required',
                error_ar: 'رقم الموبايل مطلوب'
            });
        }

        const customer = db.prepare(`
            SELECT id, name, phone, email FROM customers WHERE phone = ?
        `).get(phone) as { id: number; name: string; phone: string; email: string | null } | undefined;

        if (!customer) {
            return res.json({ customer: null });
        }

        return res.json({
            customer: {
                name: customer.name,
                phone: customer.phone,
                hasEmail: !!customer.email
            }
        });
    } catch (error) {
        console.error('Customer lookup error:', error);
        return res.status(500).json({
            error: 'Failed to lookup customer',
            error_ar: 'فشل البحث عن العميل'
        });
    }
});

// GET - Get customer orders by phone (query param)
router.get('/customer/orders', (req, res) => {
    try {
        const phone = req.query.phone as string;

        if (!phone) {
            return res.status(400).json({
                error: 'Phone number is required',
                error_ar: 'رقم الموبايل مطلوب'
            });
        }

        const customer = db.prepare(`
            SELECT id FROM customers WHERE phone = ?
        `).get(phone) as { id: number } | undefined;

        if (!customer) {
            return res.json({ orders: [] });
        }

        // Get orders with items
        const orders = db.prepare(`
            SELECT 
                o.id,
                o.tracking_number,
                o.customer_name,
                o.customer_phone,
                o.address_text,
                o.status,
                o.total,
                o.created_at
            FROM orders o
            WHERE o.customer_id = ?
            ORDER BY o.created_at DESC
            LIMIT 20
        `).all(customer.id) as any[];

        // Get items for each order
        const ordersWithItems = orders.map(order => {
            const items = db.prepare(`
                SELECT product_name, quantity, item_total
                FROM order_items
                WHERE order_id = ?
            `).all(order.id);
            return { ...order, items };
        });

        return res.json({ orders: ordersWithItems });
    } catch (error) {
        console.error('Get customer orders error:', error);
        return res.status(500).json({
            error: 'Failed to get orders',
            error_ar: 'فشل جلب الطلبات'
        });
    }
});

// POST - Lookup customer by phone (body)
router.post('/customer/lookup', (req, res) => {
    try {
        const { phone } = req.body;

        if (!phone) {
            return res.status(400).json({
                error: 'Phone number is required',
                error_ar: 'رقم الموبايل مطلوب'
            });
        }

        const customer = db.prepare(`
            SELECT id, name, email FROM customers WHERE phone = ?
        `).get(phone) as { id: number; name: string; email: string | null } | undefined;

        if (!customer) {
            return res.json({
                found: false,
                message: 'Customer not found'
            });
        }

        // Only return name (no sensitive data)
        return res.json({
            found: true,
            name: customer.name,
            hasEmail: !!customer.email
        });
    } catch (error) {
        console.error('Customer lookup error:', error);
        return res.status(500).json({
            error: 'Failed to lookup customer',
            error_ar: 'فشل البحث عن العميل'
        });
    }
});

// =====================
// MAGIC LINK
// =====================

// Send magic link to customer's email
router.post('/customer/magic-link', async (req, res) => {
    try {
        const { phone } = req.body;

        if (!phone) {
            return res.status(400).json({
                error: 'Phone number is required',
                error_ar: 'رقم الموبايل مطلوب'
            });
        }

        const customer = db.prepare(`
            SELECT id, name, email FROM customers WHERE phone = ?
        `).get(phone) as Customer | undefined;

        if (!customer) {
            return res.status(404).json({
                error: 'Customer not found',
                error_ar: 'العميل غير موجود'
            });
        }

        if (!customer.email) {
            return res.status(400).json({
                error: 'No email registered for this phone number',
                error_ar: 'لا يوجد إيميل مسجل لهذا الرقم'
            });
        }

        // Generate secure token
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

        // Save token to database
        db.prepare(`
            INSERT INTO magic_link_tokens (customer_id, token, expires_at)
            VALUES (?, ?, ?)
        `).run(customer.id, token, expiresAt);

        // Send email with magic link
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const magicLink = `${frontendUrl}/verify/${token}`;

        const emailHtml = `
            <!DOCTYPE html>
            <html dir="rtl" lang="ar">
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f6f8f8; }
                    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
                    .header { background: linear-gradient(135deg, #0A6E7D 0%, #003D5C 100%); padding: 30px; text-align: center; }
                    .header h1 { color: white; margin: 0; font-size: 28px; }
                    .content { padding: 30px; }
                    .footer { background: #f6f8f8; padding: 20px; text-align: center; color: #7F8C8D; font-size: 12px; }
                    .button { display: inline-block; background: #0A6E7D; color: white !important; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 20px 0; font-size: 18px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div style="font-size: 40px;">🔐</div>
                        <h1>OCEAN</h1>
                    </div>
                    <div class="content">
                        <h2>مرحباً ${customer.name}! 👋</h2>
                        <p>طلبت تسجيل الدخول لحسابك في أوشن. اضغط على الزر أدناه:</p>
                        
                        <div style="text-align: center;">
                            <a href="${magicLink}" class="button">
                                دخول حسابي 🔓
                            </a>
                        </div>
                        
                        <p style="color: #7F8C8D; font-size: 14px;">
                            ⚠️ هذا الرابط صالح لمدة ساعة واحدة فقط.<br>
                            إذا لم تطلب تسجيل الدخول، يمكنك تجاهل هذا البريد.
                        </p>
                    </div>
                    <div class="footer">
                        <p>أوشن لتوصيل الأسماك الطازجة 🐟</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const sent = await sendEmail({
            to: customer.email,
            subject: '🔐 رابط الدخول - أوشن',
            html: emailHtml
        });

        if (!sent) {
            return res.status(500).json({
                error: 'Failed to send magic link email',
                error_ar: 'فشل إرسال رابط الدخول'
            });
        }

        // Mask email for privacy (show only first 2 chars + domain)
        const maskedEmail = customer.email.replace(/(.{2})(.*)(@.*)/, '$1***$3');

        return res.json({
            success: true,
            message: 'Magic link sent',
            message_ar: 'تم إرسال رابط الدخول',
            email: maskedEmail
        });
    } catch (error) {
        console.error('Magic link error:', error);
        return res.status(500).json({
            error: 'Failed to send magic link',
            error_ar: 'فشل إرسال رابط الدخول'
        });
    }
});

// Verify magic link token
router.get('/customer/verify/:token', (req, res) => {
    try {
        const { token } = req.params;

        const tokenRecord = db.prepare(`
            SELECT t.*, c.id as customer_id, c.name, c.phone, c.email
            FROM magic_link_tokens t
            JOIN customers c ON c.id = t.customer_id
            WHERE t.token = ? AND t.used = 0
        `).get(token) as (MagicLinkToken & { name: string; phone: string; email: string }) | undefined;

        if (!tokenRecord) {
            return res.status(400).json({
                error: 'Invalid or expired token',
                error_ar: 'رابط غير صالح أو منتهي الصلاحية'
            });
        }

        // Check if expired
        if (new Date(tokenRecord.expires_at) < new Date()) {
            return res.status(400).json({
                error: 'Token has expired',
                error_ar: 'انتهت صلاحية الرابط'
            });
        }

        // Mark token as used
        db.prepare(`UPDATE magic_link_tokens SET used = 1 WHERE id = ?`).run(tokenRecord.id);

        // Get customer addresses
        const addresses = db.prepare(`
            SELECT id, label, address_text, is_default
            FROM addresses
            WHERE customer_id = ?
            ORDER BY is_default DESC, id DESC
        `).all(tokenRecord.customer_id) as Address[];

        return res.json({
            success: true,
            customer: {
                id: tokenRecord.customer_id,
                name: tokenRecord.name,
                phone: tokenRecord.phone,
                email: tokenRecord.email,
                addresses: addresses
            }
        });
    } catch (error) {
        console.error('Token verification error:', error);
        return res.status(500).json({
            error: 'Failed to verify token',
            error_ar: 'فشل التحقق من الرابط'
        });
    }
});

// =====================
// ORDER HISTORY (requires verified session via localStorage phone)
// =====================

// Get orders by phone
router.get('/customer/:phone/orders', (req, res) => {
    try {
        const { phone } = req.params;

        const customer = db.prepare(`
            SELECT id FROM customers WHERE phone = ?
        `).get(phone) as { id: number } | undefined;

        if (!customer) {
            return res.status(404).json({
                error: 'Customer not found',
                error_ar: 'العميل غير موجود'
            });
        }

        const orders = db.prepare(`
            SELECT 
                o.id,
                o.tracking_number,
                o.status,
                o.total,
                o.created_at,
                o.address_text,
                (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as items_count
            FROM orders o
            WHERE o.customer_id = ?
            ORDER BY o.created_at DESC
            LIMIT 20
        `).all(customer.id);

        return res.json({
            success: true,
            orders
        });
    } catch (error) {
        console.error('Get orders error:', error);
        return res.status(500).json({
            error: 'Failed to get orders',
            error_ar: 'فشل جلب الطلبات'
        });
    }
});

// Get single order details
router.get('/customer/:phone/orders/:trackingNumber', (req, res) => {
    try {
        const { phone, trackingNumber } = req.params;

        const customer = db.prepare(`
            SELECT id FROM customers WHERE phone = ?
        `).get(phone) as { id: number } | undefined;

        if (!customer) {
            return res.status(404).json({
                error: 'Customer not found',
                error_ar: 'العميل غير موجود'
            });
        }

        const order = db.prepare(`
            SELECT * FROM orders
            WHERE tracking_number = ? AND customer_id = ?
        `).get(trackingNumber, customer.id);

        if (!order) {
            return res.status(404).json({
                error: 'Order not found',
                error_ar: 'الطلب غير موجود'
            });
        }

        const items = db.prepare(`
            SELECT * FROM order_items WHERE order_id = ?
        `).all((order as any).id);

        return res.json({
            success: true,
            order: {
                ...order,
                items
            }
        });
    } catch (error) {
        console.error('Get order details error:', error);
        return res.status(500).json({
            error: 'Failed to get order details',
            error_ar: 'فشل جلب تفاصيل الطلب'
        });
    }
});

// =====================
// SAVE/UPDATE CUSTOMER ADDRESS
// =====================

router.post('/customer/address', (req, res) => {
    try {
        const { phone, address, label } = req.body;

        if (!phone || !address) {
            return res.status(400).json({
                error: 'Phone and address are required',
                error_ar: 'رقم الموبايل والعنوان مطلوبين'
            });
        }

        const customer = db.prepare(`
            SELECT id FROM customers WHERE phone = ?
        `).get(phone) as { id: number } | undefined;

        if (!customer) {
            return res.status(404).json({
                error: 'Customer not found',
                error_ar: 'العميل غير موجود'
            });
        }

        // Check if this address already exists
        const existingAddress = db.prepare(`
            SELECT id FROM addresses WHERE customer_id = ? AND address_text = ?
        `).get(customer.id, address);

        if (existingAddress) {
            return res.json({
                success: true,
                message: 'Address already saved',
                addressId: (existingAddress as any).id
            });
        }

        // Save new address
        const result = db.prepare(`
            INSERT INTO addresses (customer_id, address_text, label, is_default)
            VALUES (?, ?, ?, 0)
        `).run(customer.id, address, label || null);

        return res.json({
            success: true,
            message: 'Address saved',
            addressId: result.lastInsertRowid
        });
    } catch (error) {
        console.error('Save address error:', error);
        return res.status(500).json({
            error: 'Failed to save address',
            error_ar: 'فشل حفظ العنوان'
        });
    }
});

export default router;
