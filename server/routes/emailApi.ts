import { Router, Request, Response } from 'express';
import {
    sendEmail,
    sendOrderConfirmation,
    sendOrderStatusUpdate,
    sendWelcomeEmail,
    sendPasswordResetEmail,
    testEmailConnection
} from '../services/emailService.js';
import { authenticate, authorize, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// =====================
// EMAIL SETTINGS (Admin Only)
// =====================

// Test email connection
router.get('/email/test', authenticate, authorize('admin'), async (req: AuthenticatedRequest, res: Response) => {
    try {
        const success = await testEmailConnection();

        if (success) {
            res.json({
                success: true,
                message: 'Email connection successful',
                message_ar: 'تم الاتصال بخدمة الإيميل بنجاح'
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Email connection failed',
                error_ar: 'فشل الاتصال بخدمة الإيميل'
            });
        }
    } catch (error) {
        res.status(500).json({ error: 'Email test failed' });
    }
});

// Send test email
router.post('/email/test-send', authenticate, authorize('admin'), async (req: Request, res: Response) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email address required' });
        }

        const success = await sendEmail({
            to: email,
            subject: '🧪 اختبار إرسال الإيميل - أوشن',
            html: `
                <div style="font-family: Arial; direction: rtl; text-align: center; padding: 40px;">
                    <h1>🐟 اختبار ناجح!</h1>
                    <p>هذا إيميل اختباري من نظام أوشن.</p>
                    <p>إذا وصلك هذا الإيميل، فإن النظام يعمل بشكل صحيح! ✅</p>
                </div>
            `,
        });

        if (success) {
            res.json({
                success: true,
                message: `Test email sent to ${email}`,
                message_ar: `تم إرسال إيميل تجريبي إلى ${email}`
            });
        } else {
            res.status(500).json({ error: 'Failed to send test email' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Email sending failed' });
    }
});

// =====================
// ORDER EMAILS
// =====================

// Send order confirmation email
router.post('/email/order-confirmation', authenticate, authorize('admin'), async (req: Request, res: Response) => {
    try {
        const { order } = req.body;

        if (!order || !order.customerEmail) {
            return res.status(400).json({ error: 'Order data with customer email required' });
        }

        const success = await sendOrderConfirmation({
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            orderNumber: order.trackingNumber,
            items: order.items || [],
            subtotal: order.subtotal,
            deliveryFee: order.deliveryFee || 0,
            discount: order.discount || 0,
            total: order.total,
            address: order.address,
            paymentMethod: order.paymentMethod,
        });

        if (success) {
            res.json({ success: true, message: 'Order confirmation sent' });
        } else {
            res.status(500).json({ error: 'Failed to send order confirmation' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Email sending failed' });
    }
});

// Send order status update email
router.post('/email/order-status', authenticate, authorize('admin'), async (req: Request, res: Response) => {
    try {
        const { email, customerName, orderNumber, status } = req.body;

        if (!email || !orderNumber || !status) {
            return res.status(400).json({ error: 'Email, order number, and status required' });
        }

        const success = await sendOrderStatusUpdate(email, customerName, orderNumber, status);

        if (success) {
            res.json({ success: true, message: 'Status update email sent' });
        } else {
            res.status(500).json({ error: 'Failed to send status update' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Email sending failed' });
    }
});

// =====================
// CUSTOMER EMAILS
// =====================

// Send welcome email
router.post('/email/welcome', async (req: Request, res: Response) => {
    try {
        const { email, name } = req.body;

        if (!email || !name) {
            return res.status(400).json({ error: 'Email and name required' });
        }

        const success = await sendWelcomeEmail(email, name);

        if (success) {
            res.json({ success: true, message: 'Welcome email sent' });
        } else {
            res.status(500).json({ error: 'Failed to send welcome email' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Email sending failed' });
    }
});

// Request password reset
router.post('/email/password-reset', async (req: Request, res: Response) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email required' });
        }

        // Generate a simple reset token (in production, use crypto.randomBytes)
        const resetToken = Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15) +
            Date.now().toString(36);

        // TODO: Store token in database with expiry

        const success = await sendPasswordResetEmail(email, resetToken);

        // Always return success to prevent email enumeration attacks
        res.json({
            success: true,
            message: 'If an account exists with this email, a reset link has been sent',
            message_ar: 'إذا كان هناك حساب مسجل بهذا الإيميل، تم إرسال رابط إعادة التعيين'
        });
    } catch (error) {
        res.status(500).json({ error: 'Request failed' });
    }
});

// =====================
// BULK EMAILS (Admin Only)
// =====================

// Send promotional email
router.post('/email/promotional', authenticate, authorize('admin'), async (req: Request, res: Response) => {
    try {
        const { emails, subject, message } = req.body;

        if (!emails || !Array.isArray(emails) || emails.length === 0) {
            return res.status(400).json({ error: 'Email list required' });
        }

        if (!subject || !message) {
            return res.status(400).json({ error: 'Subject and message required' });
        }

        // Limit to 50 emails per request
        if (emails.length > 50) {
            return res.status(400).json({ error: 'Maximum 50 emails per request' });
        }

        const html = `
            <!DOCTYPE html>
            <html dir="rtl" lang="ar">
            <head><meta charset="UTF-8"></head>
            <body style="font-family: Arial; direction: rtl; padding: 20px;">
                <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden;">
                    <div style="background: linear-gradient(135deg, #0A6E7D 0%, #003D5C 100%); padding: 20px; text-align: center;">
                        <span style="font-size: 40px;">🐟</span>
                        <h1 style="color: white; margin: 0;">OCEAN</h1>
                    </div>
                    <div style="padding: 30px;">
                        ${message}
                    </div>
                    <div style="background: #f6f8f8; padding: 15px; text-align: center; color: #7F8C8D; font-size: 12px;">
                        أوشن لتوصيل الأسماك الطازجة
                    </div>
                </div>
            </body>
            </html>
        `;

        let sent = 0;
        let failed = 0;

        for (const email of emails) {
            const success = await sendEmail({ to: email, subject, html });
            if (success) sent++;
            else failed++;
        }

        res.json({
            success: true,
            sent,
            failed,
            message: `Sent ${sent}/${emails.length} emails`
        });
    } catch (error) {
        res.status(500).json({ error: 'Bulk email failed' });
    }
});

export default router;
