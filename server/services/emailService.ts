import nodemailer from 'nodemailer';

// =====================
// EMAIL CONFIGURATION
// =====================

// Create transporter based on environment
const createTransporter = () => {
    // Check if we have SMTP settings
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = parseInt(process.env.SMTP_PORT || '587');
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (smtpHost && smtpUser && smtpPass) {
        // Production SMTP
        return nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: {
                user: smtpUser,
                pass: smtpPass,
            },
        });
    }

    // Development: Use Ethereal (fake SMTP for testing)
    console.log('📧 Email: Using Ethereal test account (development mode)');
    return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        auth: {
            user: 'ethereal.user@ethereal.email',
            pass: 'ethereal_pass',
        },
    });
};

let transporter: nodemailer.Transporter | null = null;

// Initialize transporter lazily
const getTransporter = () => {
    if (!transporter) {
        transporter = createTransporter();
    }
    return transporter;
};

// =====================
// EMAIL TEMPLATES
// =====================

const emailStyles = `
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f6f8f8; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #0A6E7D 0%, #003D5C 100%); padding: 30px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 28px; }
        .header .logo { font-size: 40px; }
        .content { padding: 30px; }
        .footer { background: #f6f8f8; padding: 20px; text-align: center; color: #7F8C8D; font-size: 12px; }
        .button { display: inline-block; background: #0A6E7D; color: white !important; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 10px 0; }
        .order-details { background: #f6f8f8; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .order-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #E0E0E0; }
        .order-item:last-child { border-bottom: none; }
        .total { font-size: 24px; color: #0A6E7D; font-weight: bold; }
        .status-badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
        .status-pending { background: #FFF3CD; color: #856404; }
        .status-confirmed { background: #D1ECF1; color: #0C5460; }
        .status-preparing { background: #FFE5D0; color: #C35A00; }
        .status-shipping { background: #D4EDDA; color: #155724; }
        .status-delivered { background: #C3E6CB; color: #155724; }
    </style>
`;

// =====================
// EMAIL FUNCTIONS
// =====================

interface OrderEmailData {
    customerName: string;
    customerEmail: string;
    orderNumber: string;
    items: Array<{
        name: string;
        quantity: number;
        price: number;
    }>;
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
    address: string;
    paymentMethod: string;
}

// Order Confirmation Email
export const sendOrderConfirmation = async (data: OrderEmailData): Promise<boolean> => {
    const itemsHtml = data.items.map(item => `
        <div class="order-item">
            <span>${item.name} × ${item.quantity}</span>
            <span>${item.price} جنيه</span>
        </div>
    `).join('');

    const html = `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
            <meta charset="UTF-8">
            ${emailStyles}
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="logo">🐟</div>
                    <h1>OCEAN</h1>
                </div>
                <div class="content">
                    <h2>مرحباً ${data.customerName}! 👋</h2>
                    <p>شكراً لطلبك من أوشن! تم استلام طلبك بنجاح وجاري تحضيره الآن.</p>
                    
                    <div class="order-details">
                        <h3>🐟 تفاصيل الطلب #${data.orderNumber}</h3>
                        ${itemsHtml}
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #E0E0E0;">
                        <div class="order-item">
                            <span>المجموع الفرعي</span>
                            <span>${data.subtotal} جنيه</span>
                        </div>
                        <div class="order-item">
                            <span>رسوم التوصيل</span>
                            <span>${data.deliveryFee} جنيه</span>
                        </div>
                        ${data.discount > 0 ? `
                        <div class="order-item" style="color: #27AE60;">
                            <span>الخصم</span>
                            <span>-${data.discount} جنيه</span>
                        </div>
                        ` : ''}
                        <div class="order-item">
                            <span><strong>الإجمالي</strong></span>
                            <span class="total">${data.total} جنيه</span>
                        </div>
                    </div>
                    
                    <p><strong>📍 عنوان التوصيل:</strong><br>${data.address}</p>
                    <p><strong>💳 طريقة الدفع:</strong> ${data.paymentMethod === 'cash' ? 'الدفع عند الاستلام' : 'بطاقة إلكترونية'}</p>
                    
                    <div style="text-align: center; margin-top: 30px;">
                        <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/track/${data.orderNumber}" class="button">
                            تتبع طلبك 📦
                        </a>
                    </div>
                </div>
                <div class="footer">
                    <p>أوشن لتوصيل الأسماك الطازجة 🐟</p>
                    <p>للاستفسارات: 01000000000</p>
                </div>
            </div>
        </body>
        </html>
    `;

    return sendEmail({
        to: data.customerEmail,
        subject: `✅ تم استلام طلبك #${data.orderNumber} - أوشن`,
        html,
    });
};

// Order Status Update Email
export const sendOrderStatusUpdate = async (
    email: string,
    customerName: string,
    orderNumber: string,
    status: string
): Promise<boolean> => {
    const statusMessages: Record<string, { emoji: string; message: string; class: string }> = {
        confirmed: { emoji: '✅', message: 'تم تأكيد طلبك', class: 'status-confirmed' },
        preparing: { emoji: '🍳', message: 'جاري تحضير طلبك', class: 'status-preparing' },
        shipping: { emoji: '🚗', message: 'طلبك في الطريق!', class: 'status-shipping' },
        delivered: { emoji: '🎉', message: 'تم توصيل طلبك', class: 'status-delivered' },
    };

    const statusInfo = statusMessages[status] || { emoji: '📦', message: 'تحديث الطلب', class: 'status-pending' };

    const html = `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
            <meta charset="UTF-8">
            ${emailStyles}
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="logo">🐟</div>
                    <h1>OCEAN</h1>
                </div>
                <div class="content">
                    <h2>مرحباً ${customerName}! ${statusInfo.emoji}</h2>
                    <p style="font-size: 18px;">${statusInfo.message}</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <span class="status-badge ${statusInfo.class}" style="font-size: 16px; padding: 10px 20px;">
                            ${statusInfo.emoji} ${statusInfo.message}
                        </span>
                    </div>
                    
                    <p>رقم الطلب: <strong>#${orderNumber}</strong></p>
                    
                    <div style="text-align: center; margin-top: 30px;">
                        <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/track/${orderNumber}" class="button">
                            تتبع طلبك 📦
                        </a>
                    </div>
                </div>
                <div class="footer">
                    <p>أوشن لتوصيل الأسماك الطازجة 🐟</p>
                </div>
            </div>
        </body>
        </html>
    `;

    return sendEmail({
        to: email,
        subject: `${statusInfo.emoji} ${statusInfo.message} - طلب #${orderNumber}`,
        html,
    });
};

// Welcome Email
export const sendWelcomeEmail = async (email: string, name: string): Promise<boolean> => {
    const html = `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
            <meta charset="UTF-8">
            ${emailStyles}
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="logo">🐟</div>
                    <h1>OCEAN</h1>
                </div>
                <div class="content">
                    <h2>أهلاً بك في أوشن! 🎉</h2>
                    <p>مرحباً <strong>${name}</strong>،</p>
                    <p>نحن سعداء بانضمامك لعائلة أوشن! الآن يمكنك الاستمتاع بأطيب الأسماك الطازجة من صيد اليوم.</p>
                    
                    <div style="background: #E8F4F8; border-radius: 12px; padding: 20px; margin: 20px 0; text-align: center;">
                        <p style="font-size: 18px; margin: 0;">🎁 <strong>هديتك الترحيبية</strong></p>
                        <p style="font-size: 28px; color: #0A6E7D; font-weight: bold; margin: 10px 0;">خصم 15%</p>
                        <p style="margin: 0;">على طلبك الأول!</p>
                        <p style="background: #0A6E7D; color: white; display: inline-block; padding: 8px 20px; border-radius: 8px; margin-top: 15px; font-weight: bold;">WELCOME15</p>
                    </div>
                    
                    <div style="text-align: center; margin-top: 30px;">
                        <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/menu" class="button">
                            تصفح المنتجات 🐟
                        </a>
                    </div>
                </div>
                <div class="footer">
                    <p>أوشن لتوصيل الأسماك الطازجة 🐟</p>
                </div>
            </div>
        </body>
        </html>
    `;

    return sendEmail({
        to: email,
        subject: '🎉 أهلاً بك في أوشن! + هديتك الترحيبية',
        html,
    });
};

// Password Reset Email
export const sendPasswordResetEmail = async (email: string, resetToken: string): Promise<boolean> => {
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    const html = `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
            <meta charset="UTF-8">
            ${emailStyles}
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="logo">🔐</div>
                    <h1>OCEAN</h1>
                </div>
                <div class="content">
                    <h2>إعادة تعيين كلمة المرور</h2>
                    <p>تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك.</p>
                    <p>اضغط على الزر أدناه لإعادة تعيين كلمة المرور:</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetLink}" class="button">
                            إعادة تعيين كلمة المرور 🔐
                        </a>
                    </div>
                    
                    <p style="color: #7F8C8D; font-size: 14px;">
                        ⚠️ هذا الرابط صالح لمدة ساعة واحدة فقط.<br>
                        إذا لم تطلب إعادة تعيين كلمة المرور، يمكنك تجاهل هذا البريد.
                    </p>
                </div>
                <div class="footer">
                    <p>أوشن لتوصيل الأسماك الطازجة 🐟</p>
                </div>
            </div>
        </body>
        </html>
    `;

    return sendEmail({
        to: email,
        subject: '🔐 إعادة تعيين كلمة المرور - أوشن',
        html,
    });
};

// Generic Email Sender
interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    from?: string;
}

export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
    try {
        const transport = getTransporter();

        const mailOptions = {
            from: options.from || process.env.EMAIL_FROM || '"أوشن 🐟" <noreply@ocean.com>',
            to: options.to,
            subject: options.subject,
            html: options.html,
        };

        const info = await transport.sendMail(mailOptions);

        console.log(`📧 Email sent to ${options.to}: ${info.messageId}`);

        // In development, log the preview URL
        if (process.env.NODE_ENV !== 'production') {
            console.log(`📧 Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
        }

        return true;
    } catch (error) {
        console.error('📧 Email error:', error);
        return false;
    }
};

// Test email configuration
export const testEmailConnection = async (): Promise<boolean> => {
    try {
        const transport = getTransporter();
        await transport.verify();
        console.log('📧 Email connection verified successfully');
        return true;
    } catch (error) {
        console.error('📧 Email connection failed:', error);
        return false;
    }
};
