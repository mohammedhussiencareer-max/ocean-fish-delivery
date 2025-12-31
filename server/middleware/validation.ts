import { Request, Response, NextFunction } from 'express';

// =====================
// VALIDATION HELPERS
// =====================

// Phone number validation (Egyptian format)
export const isValidPhone = (phone: string): boolean => {
    // Egyptian phone: 01xxxxxxxxx (11 digits starting with 01)
    const phoneRegex = /^01[0-9]{9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
};

// Email validation
export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Password strength validation
export const isStrongPassword = (password: string): { valid: boolean; message: string } => {
    if (password.length < 8) {
        return { valid: false, message: 'Password must be at least 8 characters' };
    }
    if (!/[A-Z]/.test(password)) {
        return { valid: false, message: 'Password must contain at least one uppercase letter' };
    }
    if (!/[a-z]/.test(password)) {
        return { valid: false, message: 'Password must contain at least one lowercase letter' };
    }
    if (!/[0-9]/.test(password)) {
        return { valid: false, message: 'Password must contain at least one number' };
    }
    return { valid: true, message: 'Password is strong' };
};

// Sanitize string input
export const sanitizeString = (input: string, maxLength: number = 500): string => {
    if (typeof input !== 'string') return '';
    return input
        .slice(0, maxLength)
        .replace(/[<>]/g, '') // Remove HTML tags
        .replace(/javascript:/gi, '')
        .replace(/on\w+=/gi, '')
        .trim();
};

// Sanitize number
export const sanitizeNumber = (input: any, defaultValue: number = 0): number => {
    const num = Number(input);
    return isNaN(num) ? defaultValue : num;
};

// Sanitize ID (must be positive integer)
export const sanitizeId = (input: any): number | null => {
    const num = parseInt(input, 10);
    return isNaN(num) || num <= 0 ? null : num;
};

// =====================
// VALIDATION SCHEMAS
// =====================

interface ValidationRule {
    required?: boolean;
    type?: 'string' | 'number' | 'boolean' | 'array' | 'object';
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: RegExp;
    custom?: (value: any) => boolean;
    message?: string;
}

interface ValidationSchema {
    [key: string]: ValidationRule;
}

// Validate object against schema
export const validateSchema = (data: any, schema: ValidationSchema): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];

    for (const [field, rules] of Object.entries(schema)) {
        const value = data[field];

        // Required check
        if (rules.required && (value === undefined || value === null || value === '')) {
            errors.push(rules.message || `${field} is required`);
            continue;
        }

        // Skip validation if not required and empty
        if (!rules.required && (value === undefined || value === null || value === '')) {
            continue;
        }

        // Type check
        if (rules.type) {
            const actualType = Array.isArray(value) ? 'array' : typeof value;
            if (actualType !== rules.type) {
                errors.push(`${field} must be a ${rules.type}`);
                continue;
            }
        }

        // String validations
        if (typeof value === 'string') {
            if (rules.minLength && value.length < rules.minLength) {
                errors.push(`${field} must be at least ${rules.minLength} characters`);
            }
            if (rules.maxLength && value.length > rules.maxLength) {
                errors.push(`${field} must be at most ${rules.maxLength} characters`);
            }
            if (rules.pattern && !rules.pattern.test(value)) {
                errors.push(rules.message || `${field} has invalid format`);
            }
        }

        // Number validations
        if (typeof value === 'number') {
            if (rules.min !== undefined && value < rules.min) {
                errors.push(`${field} must be at least ${rules.min}`);
            }
            if (rules.max !== undefined && value > rules.max) {
                errors.push(`${field} must be at most ${rules.max}`);
            }
        }

        // Custom validation
        if (rules.custom && !rules.custom(value)) {
            errors.push(rules.message || `${field} is invalid`);
        }
    }

    return { valid: errors.length === 0, errors };
};

// =====================
// COMMON VALIDATION SCHEMAS
// =====================

export const loginSchema: ValidationSchema = {
    phone: {
        required: true,
        type: 'string',
        pattern: /^01[0-9]{9}$/,
        message: 'Invalid phone number format',
    },
    password: {
        required: true,
        type: 'string',
        minLength: 4,
        maxLength: 100,
    },
};

export const orderSchema: ValidationSchema = {
    customer_name: {
        required: true,
        type: 'string',
        minLength: 2,
        maxLength: 100,
    },
    customer_phone: {
        required: true,
        type: 'string',
        pattern: /^01[0-9]{9}$/,
        message: 'Invalid phone number',
    },
    delivery_address: {
        required: true,
        type: 'string',
        minLength: 10,
        maxLength: 500,
    },
    total: {
        required: true,
        type: 'number',
        min: 1,
        max: 100000,
    },
};

export const productSchema: ValidationSchema = {
    name_ar: {
        required: true,
        type: 'string',
        minLength: 2,
        maxLength: 200,
    },
    base_price: {
        required: true,
        type: 'number',
        min: 1,
        max: 100000,
    },
};

// =====================
// MIDDLEWARE: Validate Request
// =====================
export const validate = (schema: ValidationSchema, target: 'body' | 'query' | 'params' = 'body') => {
    return (req: Request, res: Response, next: NextFunction) => {
        const data = req[target];
        const result = validateSchema(data, schema);

        if (!result.valid) {
            return res.status(400).json({
                error: 'Validation failed',
                error_ar: 'بيانات غير صحيحة',
                details: result.errors,
            });
        }

        next();
    };
};

// =====================
// MIDDLEWARE: Sanitize Request
// =====================
export const sanitizeRequest = (req: Request, res: Response, next: NextFunction) => {
    const sanitize = (obj: any): any => {
        if (typeof obj === 'string') return sanitizeString(obj);
        if (Array.isArray(obj)) return obj.map(sanitize);
        if (obj && typeof obj === 'object') {
            const result: any = {};
            for (const [key, value] of Object.entries(obj)) {
                result[sanitizeString(key, 50)] = sanitize(value);
            }
            return result;
        }
        return obj;
    };

    if (req.body) req.body = sanitize(req.body);
    if (req.query) req.query = sanitize(req.query) as any;

    next();
};

// =====================
// MIDDLEWARE: Validate ID Parameter
// =====================
export const validateIdParam = (paramName: string = 'id') => {
    return (req: Request, res: Response, next: NextFunction) => {
        const id = sanitizeId(req.params[paramName]);

        if (id === null) {
            return res.status(400).json({
                error: 'Invalid ID',
                error_ar: 'معرف غير صحيح',
            });
        }

        req.params[paramName] = id.toString();
        next();
    };
};
