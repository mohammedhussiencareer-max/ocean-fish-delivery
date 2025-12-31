import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from '../database.js';

// =====================
// CONFIGURATION
// =====================
const JWT_SECRET = process.env.JWT_SECRET || 'ocean-fish-super-secret-key-change-in-production-2024';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'ocean-fish-refresh-secret-key-change-in-production-2024';
const ACCESS_TOKEN_EXPIRY = '15m'; // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d'; // 7 days
const BCRYPT_ROUNDS = 12;

// Token blacklist (in production, use Redis)
const tokenBlacklist = new Set<string>();

// Login attempt tracking
const loginAttempts = new Map<string, { count: number; lastAttempt: number; lockedUntil?: number }>();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

// =====================
// INTERFACES
// =====================
export interface TokenPayload {
    userId: number;
    role: 'admin' | 'driver' | 'customer';
    phone: string;
}

export interface AuthenticatedRequest extends Request {
    user?: TokenPayload;
}

// =====================
// PASSWORD HASHING
// =====================
export const hashPassword = async (password: string): Promise<string> => {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
    return bcrypt.compare(password, hash);
};

// =====================
// TOKEN GENERATION
// =====================
export const generateAccessToken = (payload: TokenPayload): string => {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
};

export const generateRefreshToken = (payload: TokenPayload): string => {
    return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });
};

export const generateTokens = (payload: TokenPayload) => {
    return {
        accessToken: generateAccessToken(payload),
        refreshToken: generateRefreshToken(payload),
    };
};

// =====================
// TOKEN VERIFICATION
// =====================
export const verifyAccessToken = (token: string): TokenPayload | null => {
    try {
        if (tokenBlacklist.has(token)) {
            return null;
        }
        return jwt.verify(token, JWT_SECRET) as TokenPayload;
    } catch {
        return null;
    }
};

export const verifyRefreshToken = (token: string): TokenPayload | null => {
    try {
        if (tokenBlacklist.has(token)) {
            return null;
        }
        return jwt.verify(token, JWT_REFRESH_SECRET) as TokenPayload;
    } catch {
        return null;
    }
};

// =====================
// TOKEN BLACKLIST (Logout)
// =====================
export const blacklistToken = (token: string): void => {
    tokenBlacklist.add(token);
    // Clean up expired tokens periodically
    setTimeout(() => tokenBlacklist.delete(token), 24 * 60 * 60 * 1000); // 24 hours
};

// =====================
// LOGIN ATTEMPT TRACKING
// =====================
export const checkLoginAttempts = (identifier: string): { allowed: boolean; remainingAttempts: number; lockedUntil?: number } => {
    const attempts = loginAttempts.get(identifier);

    if (!attempts) {
        return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS };
    }

    // Check if locked
    if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
        return {
            allowed: false,
            remainingAttempts: 0,
            lockedUntil: attempts.lockedUntil
        };
    }

    // Reset if lockout expired
    if (attempts.lockedUntil && Date.now() >= attempts.lockedUntil) {
        loginAttempts.delete(identifier);
        return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS };
    }

    return {
        allowed: attempts.count < MAX_LOGIN_ATTEMPTS,
        remainingAttempts: MAX_LOGIN_ATTEMPTS - attempts.count
    };
};

export const recordLoginAttempt = (identifier: string, success: boolean): void => {
    if (success) {
        loginAttempts.delete(identifier);
        return;
    }

    const attempts = loginAttempts.get(identifier) || { count: 0, lastAttempt: 0 };
    attempts.count++;
    attempts.lastAttempt = Date.now();

    if (attempts.count >= MAX_LOGIN_ATTEMPTS) {
        attempts.lockedUntil = Date.now() + LOCKOUT_DURATION;
        console.warn(`🔒 Account locked for ${identifier} due to too many failed login attempts`);
    }

    loginAttempts.set(identifier, attempts);
};

// =====================
// MIDDLEWARE: Authenticate
// =====================
export const authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Authentication required',
            error_ar: 'يجب تسجيل الدخول'
        });
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);

    if (!payload) {
        return res.status(401).json({
            error: 'Invalid or expired token',
            error_ar: 'الجلسة انتهت، سجل دخولك مرة أخرى'
        });
    }

    req.user = payload;
    next();
};

// =====================
// MIDDLEWARE: Authorize Roles
// =====================
export const authorize = (...allowedRoles: string[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Authentication required',
                error_ar: 'يجب تسجيل الدخول'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Insufficient permissions',
                error_ar: 'ليس لديك صلاحية للوصول'
            });
        }

        next();
    };
};

// =====================
// MIDDLEWARE: Optional Auth
// =====================
export const optionalAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const payload = verifyAccessToken(token);
        if (payload) {
            req.user = payload;
        }
    }

    next();
};

// =====================
// REFRESH TOKEN HANDLER
// =====================
export const refreshTokenHandler = (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({
            error: 'Refresh token required',
            error_ar: 'الجلسة انتهت'
        });
    }

    const payload = verifyRefreshToken(refreshToken);

    if (!payload) {
        return res.status(401).json({
            error: 'Invalid refresh token',
            error_ar: 'الجلسة انتهت، سجل دخولك مرة أخرى'
        });
    }

    // Generate new tokens
    const newPayload: TokenPayload = {
        userId: payload.userId,
        role: payload.role,
        phone: payload.phone,
    };

    const tokens = generateTokens(newPayload);

    // Set refresh token as HttpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
        accessToken: tokens.accessToken,
    });
};

// =====================
// LOGOUT HANDLER
// =====================
export const logoutHandler = (req: AuthenticatedRequest, res: Response) => {
    const authHeader = req.headers.authorization;
    const refreshToken = req.cookies?.refreshToken;

    // Blacklist access token
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        blacklistToken(token);
    }

    // Blacklist refresh token
    if (refreshToken) {
        blacklistToken(refreshToken);
    }

    // Clear refresh token cookie
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    });

    res.json({
        success: true,
        message: 'Logged out successfully',
        message_ar: 'تم تسجيل الخروج بنجاح'
    });
};
