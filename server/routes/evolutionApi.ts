import { Router, Request, Response } from 'express';
import { db } from '../database.js';

const router = Router();

// =====================
// EVOLUTION SETTINGS
// =====================

// Get Evolution API settings
router.get('/evolution/settings', (req: Request, res: Response) => {
    try {
        const settings = db.prepare('SELECT * FROM evolution_settings WHERE id = 1').get();
        res.json(settings || {});
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب الإعدادات' });
    }
});

// Update Evolution API settings
router.put('/evolution/settings', (req: Request, res: Response) => {
    try {
        const { api_url, api_key, instance_name, is_enabled } = req.body;

        db.prepare(`
            UPDATE evolution_settings 
            SET api_url = ?, api_key = ?, instance_name = ?, is_enabled = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = 1
        `).run(api_url, api_key, instance_name, is_enabled ? 1 : 0);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تحديث الإعدادات' });
    }
});

// Test Evolution API connection
router.post('/evolution/test', async (req: Request, res: Response) => {
    try {
        const settings = db.prepare('SELECT * FROM evolution_settings WHERE id = 1').get() as any;

        if (!settings?.api_url || !settings?.api_key || !settings?.instance_name) {
            return res.status(400).json({ error: 'إعدادات الـ API غير مكتملة' });
        }

        // Test connection by checking instance status
        const response = await fetch(`${settings.api_url}/instance/connectionState/${settings.instance_name}`, {
            method: 'GET',
            headers: {
                'apikey': settings.api_key,
            },
        });

        if (!response.ok) {
            const errorText = await response.text();
            return res.status(400).json({ error: `فشل الاتصال: ${errorText}` });
        }

        const data = await response.json();
        res.json({ success: true, state: data });
    } catch (error: any) {
        res.status(500).json({ error: `فشل الاتصال: ${error.message}` });
    }
});

// =====================
// SEND MESSAGES
// =====================

// Send WhatsApp text message
router.post('/evolution/send', async (req: Request, res: Response) => {
    try {
        const { phone, message, customer_id } = req.body;

        if (!phone || !message) {
            return res.status(400).json({ error: 'رقم التليفون والرسالة مطلوبين' });
        }

        const settings = db.prepare('SELECT * FROM evolution_settings WHERE id = 1').get() as any;

        if (!settings?.is_enabled) {
            return res.status(400).json({ error: 'Evolution API غير مفعل' });
        }

        if (!settings?.api_url || !settings?.api_key || !settings?.instance_name) {
            return res.status(400).json({ error: 'إعدادات الـ API غير مكتملة' });
        }

        // Format phone number (remove leading 0, add country code if needed)
        let formattedPhone = phone.replace(/\s/g, '').replace(/^0/, '');
        if (!formattedPhone.startsWith('2')) {
            formattedPhone = '2' + formattedPhone; // Egypt country code
        }

        // Send message via Evolution API
        const response = await fetch(`${settings.api_url}/message/sendText/${settings.instance_name}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': settings.api_key,
            },
            body: JSON.stringify({
                number: formattedPhone,
                text: message,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            return res.status(400).json({ error: errorData.message || 'فشل في إرسال الرسالة' });
        }

        const data = await response.json();
        res.json({ success: true, messageId: data.key?.id });
    } catch (error: any) {
        console.error('Evolution API error:', error);
        res.status(500).json({ error: `فشل في إرسال الرسالة: ${error.message}` });
    }
});

// =====================
// MESSAGE TEMPLATES
// =====================

// Get all templates
router.get('/evolution/templates', (req: Request, res: Response) => {
    try {
        const templates = db.prepare('SELECT * FROM message_templates ORDER BY category, name').all();
        res.json(templates);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب القوالب' });
    }
});

// Create template
router.post('/evolution/templates', (req: Request, res: Response) => {
    try {
        const { name, message, category } = req.body;

        if (!name || !message) {
            return res.status(400).json({ error: 'الاسم والرسالة مطلوبين' });
        }

        const result = db.prepare(`
            INSERT INTO message_templates (name, message, category)
            VALUES (?, ?, ?)
        `).run(name, message, category || 'general');

        res.status(201).json({ success: true, id: result.lastInsertRowid });
    } catch (error) {
        res.status(500).json({ error: 'فشل في إنشاء القالب' });
    }
});

// Update template
router.put('/evolution/templates/:id', (req: Request, res: Response) => {
    try {
        const { name, message, category } = req.body;

        db.prepare(`
            UPDATE message_templates SET name = ?, message = ?, category = ? WHERE id = ?
        `).run(name, message, category || 'general', req.params.id);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تحديث القالب' });
    }
});

// Delete template
router.delete('/evolution/templates/:id', (req: Request, res: Response) => {
    try {
        db.prepare('DELETE FROM message_templates WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في حذف القالب' });
    }
});

export default router;
