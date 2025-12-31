import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import { Request, Response, NextFunction } from 'express';

// =====================
// SECURITY HEADERS (Helmet)
// =====================
export const securityHeaders = helmet({
    // Content Security Policy
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: [
                "'self'",
                "'unsafe-inline'",
                "'unsafe-eval'",
                "https://maps.googleapis.com",
                "https://maps.gstatic.com"
            ],
            styleSrc: [
                "'self'",
                "'unsafe-inline'",
                "https://fonts.googleapis.com",
                "https://maps.googleapis.com",
                "https://maps.gstatic.com"
            ],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: [
                "'self'",
                "data:",
                "blob:",
                "https:",
                "https://maps.googleapis.com",
                "https://maps.gstatic.com",
                "https://*.ggpht.com",
                "https://*.googleusercontent.com"
            ],
            connectSrc: [
                "'self'",
                "https:",
                "wss:",
                "https://maps.googleapis.com"
            ],
            frameSrc: [
                "'self'",
                "https://www.google.com",
                "https://maps.google.com"
            ],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: null,
        },
    },
    // Prevent clickjacking
    frameguard: { action: 'deny' },
    // Hide X-Powered-By header
    hidePoweredBy: true,
    // Strict Transport Security (HTTPS)
    // DISABLED: Server doesn't have SSL - re-enable when using Traefik/nginx with SSL
    hsts: false,
    // Prevent MIME type sniffing
    noSniff: true,
    // XSS Protection
    xssFilter: true,
    // Referrer Policy
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
});

// =====================
// RATE LIMITING
// =====================

// General API rate limit: 1000 requests per 15 minutes (increased from 100)
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000,
    message: {
        error: 'Too many requests. Please try again later.',
        error_ar: 'طلبات كثيرة جداً. حاول مرة أخرى لاحقاً.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    // Skip rate limiting for trusted IPs (localhost in dev)
    skip: (req): boolean => {
        if (process.env.NODE_ENV === 'development') {
            const ip = req.ip || req.socket.remoteAddress || '';
            return ip === '127.0.0.1' || ip === '::1' || ip.includes('localhost');
        }
        return false;
    },
});

// Strict rate limit for login: 5 attempts per 15 minutes
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: {
        error: 'Too many login attempts. Please try again in 15 minutes.',
        error_ar: 'محاولات تسجيل دخول كثيرة. حاول مرة أخرى بعد 15 دقيقة.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // Only count failed attempts
});

// Admin API rate limit: 2000 requests per 15 minutes (increased from 200)
export const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 2000,
    message: {
        error: 'Too many admin requests. Please slow down.',
        error_ar: 'طلبات كثيرة. من فضلك أبطئ.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// =====================
// HTTP PARAMETER POLLUTION PROTECTION
// =====================
export const hppProtection = hpp({
    whitelist: ['status', 'category', 'sort', 'limit', 'page'], // Allow these to have multiple values
});

// =====================
// CORS CONFIGURATION
// =====================
export const corsOptions = {
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
        // Allow requests with no origin (mobile apps, curl, etc.)
        if (!origin) {
            callback(null, true);
            return;
        }

        // Whitelist of allowed origins
        const allowedOrigins = [
            'http://localhost:3000',
            'http://localhost:5001',
            'http://localhost:5173',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:5001',
            'http://195.35.3.229:5001', // VPS Deployment
            'https://fresh-oceanfish.com', // Production domain
            'http://fresh-oceanfish.com', // Production domain (non-SSL)
            // Add your production domain here
            process.env.FRONTEND_URL,
            process.env.CORS_ORIGIN,
        ].filter(Boolean);

        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        } else if (process.env.NODE_ENV === 'development') {
            // Allow all origins in development
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true, // Allow cookies
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining'],
    maxAge: 86400, // 24 hours
};

// =====================
// REQUEST SIZE LIMITS
// =====================
export const requestSizeLimit = {
    json: '10kb', // Limit JSON body to 10KB
    urlencoded: { limit: '10kb', extended: true },
};

// =====================
// SECURITY LOGGING
// =====================
export const securityLogger = (req: Request, res: Response, next: NextFunction) => {
    // Log suspicious activity
    const suspiciousPatterns = [
        /(<script|javascript:|on\w+=)/i, // XSS attempts
        /(union\s+select|drop\s+table|insert\s+into)/i, // SQL injection
        /(\.\.\/|\.\.\\)/i, // Path traversal
    ];

    const requestData = JSON.stringify(req.body) + JSON.stringify(req.query);

    for (const pattern of suspiciousPatterns) {
        if (pattern.test(requestData)) {
            console.warn(`🚨 SECURITY: Suspicious request detected from ${req.ip}`, {
                path: req.path,
                method: req.method,
                ip: req.ip,
                userAgent: req.get('user-agent'),
                timestamp: new Date().toISOString(),
            });
            // Don't block, just log (blocking happens via validation)
            break;
        }
    }

    next();
};

// =====================
// SANITIZE INPUT
// =====================
export const sanitizeInput = (input: string): string => {
    if (typeof input !== 'string') return input;

    return input
        .replace(/[<>]/g, '') // Remove < and >
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+=/gi, '') // Remove event handlers
        .trim();
};

export const sanitizeObject = (obj: any): any => {
    if (typeof obj === 'string') return sanitizeInput(obj);
    if (Array.isArray(obj)) return obj.map(sanitizeObject);
    if (obj && typeof obj === 'object') {
        const sanitized: any = {};
        for (const key of Object.keys(obj)) {
            sanitized[sanitizeInput(key)] = sanitizeObject(obj[key]);
        }
        return sanitized;
    }
    return obj;
};

export const sanitizeMiddleware = (req: Request, res: Response, next: NextFunction) => {
    if (req.body) req.body = sanitizeObject(req.body);
    if (req.query) req.query = sanitizeObject(req.query) as any;
    if (req.params) req.params = sanitizeObject(req.params);
    next();
};
