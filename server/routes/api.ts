import { Router, Request, Response } from 'express';
import { db, generateTrackingNumber } from '../database.js';

const router = Router();

// =====================
// PRODUCTS API
// =====================

// Get all products
router.get('/products', (req: Request, res: Response) => {
    try {
        const products = db.prepare(`
            SELECT p.*, c.name_ar as category_name 
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.is_available = 1
            ORDER BY p.is_featured DESC, p.id ASC
        `).all();
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// Get product by ID
router.get('/products/:id', (req: Request, res: Response) => {
    try {
        const product = db.prepare(`
            SELECT p.*, c.name_ar as category_name 
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.id = ?
        `).get(req.params.id);

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        // Get customization options
        const options = db.prepare(`
            SELECT * FROM customization_options WHERE product_id = ? ORDER BY type, sort_order
        `).all(req.params.id);

        res.json({ ...product, customization_options: options });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

// Get categories
router.get('/categories', (req: Request, res: Response) => {
    try {
        const categories = db.prepare(`
            SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order
        `).all();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

// =====================
// FISH API (Dynamic Data)
// =====================

// Get all active fish types
router.get('/fish', (req: Request, res: Response) => {
    try {
        const fish = db.prepare(`
            SELECT * FROM fish_types 
            WHERE is_active = 1 
            ORDER BY sort_order, name_ar
        `).all();

        // Get cooking options for each fish
        const fishWithOptions = fish.map((f: any) => {
            const cookingOptions = db.prepare(`
                SELECT * FROM fish_cooking_options WHERE fish_id = ? ORDER BY sort_order
            `).all(f.id);

            const cleaningOptions = db.prepare(`
                SELECT * FROM fish_cleaning_options WHERE fish_id = ? ORDER BY sort_order
            `).all(f.id);

            const cookingCleaningMap = db.prepare(`
                SELECT * FROM fish_cooking_cleaning_map WHERE fish_id = ?
            `).all(f.id);

            // Build map object
            const mapObj: Record<string, string[]> = {};
            (cookingCleaningMap as any[]).forEach(m => {
                if (!mapObj[m.cooking_option_id]) {
                    mapObj[m.cooking_option_id] = [];
                }
                mapObj[m.cooking_option_id].push(m.cleaning_option_id);
            });

            return {
                ...f,
                nameAr: f.name_ar,
                nameEn: f.name_en,
                description: f.description_ar,
                descriptionEn: f.description_en,
                basePrice: f.base_price,
                popular: f.is_popular === 1,
                allowPerPiece: f.allow_per_piece === 1,
                avgPieceWeight: f.avg_piece_weight,
                cookingOptions: cookingOptions.map((o: any) => ({
                    ...o,
                    label: o.label_ar,
                    labelEn: o.label_en
                })),
                cleaningOptions: cleaningOptions.map((o: any) => ({
                    ...o,
                    label: o.label_ar,
                    labelEn: o.label_en
                })),
                cookingToCleaningMap: mapObj
            };
        });

        res.json(fishWithOptions);
    } catch (error) {
        console.error('Get fish error:', error);
        res.status(500).json({ error: 'Failed to fetch fish' });
    }
});

// Get single fish by ID
router.get('/fish/:id', (req: Request, res: Response) => {
    try {
        const fish = db.prepare(`
            SELECT * FROM fish_types WHERE id = ? AND is_active = 1
        `).get(req.params.id) as any;

        if (!fish) {
            return res.status(404).json({ error: 'Fish not found' });
        }

        const cookingOptions = db.prepare(`
            SELECT * FROM fish_cooking_options WHERE fish_id = ? ORDER BY sort_order
        `).all(fish.id);

        const cleaningOptions = db.prepare(`
            SELECT * FROM fish_cleaning_options WHERE fish_id = ? ORDER BY sort_order
        `).all(fish.id);

        const cookingCleaningMap = db.prepare(`
            SELECT * FROM fish_cooking_cleaning_map WHERE fish_id = ?
        `).all(fish.id);

        const mapObj: Record<string, string[]> = {};
        (cookingCleaningMap as any[]).forEach(m => {
            if (!mapObj[m.cooking_option_id]) {
                mapObj[m.cooking_option_id] = [];
            }
            mapObj[m.cooking_option_id].push(m.cleaning_option_id);
        });

        res.json({
            ...fish,
            nameAr: fish.name_ar,
            nameEn: fish.name_en,
            description: fish.description_ar,
            descriptionEn: fish.description_en,
            basePrice: fish.base_price,
            popular: fish.is_popular === 1,
            allowPerPiece: fish.allow_per_piece === 1,
            avgPieceWeight: fish.avg_piece_weight,
            cookingOptions: cookingOptions.map((o: any) => ({
                ...o,
                label: o.label_ar,
                labelEn: o.label_en
            })),
            cleaningOptions: cleaningOptions.map((o: any) => ({
                ...o,
                label: o.label_ar,
                labelEn: o.label_en
            })),
            cookingToCleaningMap: mapObj
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch fish' });
    }
});

// =====================
// ORDERS API
// =====================

// Create new order
router.post('/orders', (req: Request, res: Response) => {
    try {
        const {
            customer_name,
            customer_phone,
            customer_email,
            address_text,
            items,
            subtotal,
            delivery_fee = 0,
            discount = 0,
            coupon_code,
            total,
            payment_method = 'cash',
            notes,
            customer_lat,
            customer_lng
        } = req.body;

        // Validate required fields
        if (!customer_name || !customer_phone || !address_text || !items || items.length === 0) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Use a transaction for atomic order creation
        const createOrderTransaction = db.transaction(() => {
            // Generate tracking number
            const tracking_number = generateTrackingNumber();

            // Create or get customer
            let customer = db.prepare('SELECT * FROM customers WHERE phone = ?').get(customer_phone) as any;

            if (!customer) {
                // Insert new customer with email if provided
                const customerResult = db.prepare(`
                    INSERT INTO customers (name, phone, email) VALUES (?, ?, ?)
                `).run(customer_name, customer_phone, customer_email || null);
                const customerId = Number(customerResult.lastInsertRowid);
                customer = { id: customerId };
            } else if (customer_email && !customer.email) {
                // Update existing customer's email if they don't have one
                db.prepare('UPDATE customers SET email = ? WHERE id = ?').run(customer_email, customer.id);
            }
            // Customer name stays as originally registered

            // Ensure customer.id is a proper number
            const customerId = Number(customer.id);
            if (!customerId || isNaN(customerId)) {
                throw new Error('Invalid customer ID: ' + customer.id);
            }

            // Create order
            const orderResult = db.prepare(`
                INSERT INTO orders (
                    tracking_number, customer_id, customer_name, customer_phone, 
                    address_text, subtotal, delivery_fee, discount, coupon_code, 
                    total, payment_method, notes, customer_lat, customer_lng
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                tracking_number, customerId, customer_name, customer_phone,
                address_text, subtotal, delivery_fee, discount, coupon_code,
                total, payment_method, notes, customer_lat, customer_lng
            );

            // Ensure orderId is a proper number
            const orderId = Number(orderResult.lastInsertRowid);
            if (!orderId || isNaN(orderId)) {
                throw new Error('Invalid order ID: ' + orderResult.lastInsertRowid);
            }

            // Create order items
            const insertItem = db.prepare(`
                INSERT INTO order_items (
                    order_id, product_id, product_name, quantity, weight,
                    unit_price, selected_cleaning, selected_cooking, 
                    selected_extras, special_instructions, item_total
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);

            for (const item of items) {
                insertItem.run(
                    orderId, item.product_id, item.product_name, item.quantity,
                    item.weight, item.unit_price, item.selected_cleaning,
                    item.selected_cooking, JSON.stringify(item.selected_extras || []),
                    item.special_instructions, item.item_total
                );
            }

            // Update customer stats
            db.prepare(`
                UPDATE customers SET 
                    total_orders = total_orders + 1, 
                    total_spent = total_spent + ?,
                    last_order_at = CURRENT_TIMESTAMP
                WHERE id = ?
            `).run(total, customerId);

            // Update coupon usage if used
            if (coupon_code) {
                db.prepare(`
                    UPDATE coupons SET used_count = used_count + 1 WHERE code = ?
                `).run(coupon_code);
            }

            return { tracking_number, orderId };
        });

        // Execute transaction
        const result = createOrderTransaction();

        res.status(201).json({
            success: true,
            tracking_number: result.tracking_number,
            order_id: result.orderId
        });
    } catch (error: any) {
        console.error('Order creation error:', error?.message);
        console.error('Error stack:', error?.stack);
        console.error('Error code:', error?.code);

        // Specific handling for SQLite errors
        if (error?.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
            return res.status(400).json({
                error: 'Invalid reference in order data',
                details: 'One or more referenced items do not exist'
            });
        }

        res.status(500).json({ error: 'Failed to create order', details: error?.message });
    }
});

// Track order
router.get('/orders/track/:tracking', (req: Request, res: Response) => {
    try {
        const order = db.prepare(`
            SELECT * FROM orders WHERE tracking_number = ?
        `).get(req.params.tracking);

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const items = db.prepare(`
            SELECT * FROM order_items WHERE order_id = ?
        `).all((order as any).id);

        res.json({ ...order, items });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

// Track order by phone
router.get('/orders/phone/:phone', (req: Request, res: Response) => {
    try {
        const orders = db.prepare(`
            SELECT * FROM orders WHERE customer_phone = ? ORDER BY created_at DESC LIMIT 10
        `).all(req.params.phone);

        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// =====================
// COUPONS API
// =====================

// Validate coupon
router.post('/coupons/validate', (req: Request, res: Response) => {
    try {
        const { code, order_total } = req.body;

        const coupon = db.prepare(`
            SELECT * FROM coupons WHERE code = ? AND is_active = 1
        `).get(code) as any;

        if (!coupon) {
            return res.status(404).json({ valid: false, error: 'كود الخصم غير صالح' });
        }

        // Check validity date
        const now = new Date().toISOString();
        if (coupon.valid_from && now < coupon.valid_from) {
            return res.status(400).json({ valid: false, error: 'كود الخصم لم يبدأ بعد' });
        }
        if (coupon.valid_until && now > coupon.valid_until) {
            return res.status(400).json({ valid: false, error: 'كود الخصم منتهي الصلاحية' });
        }

        // Check usage limit
        if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
            return res.status(400).json({ valid: false, error: 'تم استخدام هذا الكود الحد الأقصى من المرات' });
        }

        // Check minimum order
        if (order_total < coupon.min_order) {
            return res.status(400).json({
                valid: false,
                error: `الحد الأدنى للطلب ${coupon.min_order} جنيه`
            });
        }

        // Calculate discount
        let discount = coupon.type === 'percentage'
            ? (order_total * coupon.value / 100)
            : coupon.value;

        // Apply max discount if set
        if (coupon.max_discount && discount > coupon.max_discount) {
            discount = coupon.max_discount;
        }

        res.json({
            valid: true,
            discount,
            coupon: {
                code: coupon.code,
                type: coupon.type,
                value: coupon.value
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to validate coupon' });
    }
});

// =====================
// DELIVERY ETA API
// =====================

// Store location (Alexandria - Ocean Fish)
const STORE_LAT = 31.2001;
const STORE_LNG = 29.9187;

// Get real-time delivery ETA using Google Distance Matrix API
router.get('/eta', async (req: Request, res: Response) => {
    try {
        const { customer_lat, customer_lng, driver_lat, driver_lng } = req.query;

        if (!customer_lat || !customer_lng) {
            return res.status(400).json({ error: 'Customer coordinates required' });
        }

        // Use driver location if available, otherwise use store location
        const originLat = driver_lat ? Number(driver_lat) : STORE_LAT;
        const originLng = driver_lng ? Number(driver_lng) : STORE_LNG;
        const destLat = Number(customer_lat);
        const destLng = Number(customer_lng);

        // Google Maps API Key (use environment variable or fallback)
        const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '';

        if (!apiKey) {
            console.warn('Google Maps API key not configured');
            return res.json({
                duration_text: '30-45 دقيقة',
                duration_seconds: 2100, // 35 minutes fallback
                distance_text: 'غير متاح',
                distance_meters: 0,
                is_estimate: true
            });
        }

        const url = `https://maps.googleapis.com/maps/api/distancematrix/json?` +
            `origins=${originLat},${originLng}` +
            `&destinations=${destLat},${destLng}` +
            `&mode=driving` +
            `&departure_time=now` + // Use current traffic conditions
            `&traffic_model=best_guess` +
            `&language=ar` +
            `&key=${apiKey}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.status === 'OK' && data.rows?.[0]?.elements?.[0]?.status === 'OK') {
            const element = data.rows[0].elements[0];

            // Use duration_in_traffic if available (includes real traffic data)
            const duration = element.duration_in_traffic || element.duration;

            res.json({
                duration_text: duration.text,
                duration_seconds: duration.value,
                distance_text: element.distance.text,
                distance_meters: element.distance.value,
                is_estimate: false
            });
        } else {
            console.error('Distance Matrix API error:', data.status, data.error_message);
            res.json({
                duration_text: '30-45 دقيقة',
                duration_seconds: 2100,
                distance_text: 'غير متاح',
                distance_meters: 0,
                is_estimate: true
            });
        }
    } catch (error) {
        console.error('ETA calculation error:', error);
        res.json({
            duration_text: '30-45 دقيقة',
            duration_seconds: 2100,
            distance_text: 'غير متاح',
            distance_meters: 0,
            is_estimate: true
        });
    }
});

export default router;
