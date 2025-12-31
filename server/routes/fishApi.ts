import { Router, Request, Response } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { db } from '../database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Configure multer for image upload
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('نوع الملف غير مدعوم. استخدم JPG, PNG, WebP, أو GIF'));
        }
    }
});

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '..', '..', 'client', 'public', 'images', 'cooking');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// =====================
// IMAGE UPLOAD API
// =====================

// Upload and convert image to WebP
router.post('/upload-image', upload.single('image'), async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'لم يتم رفع صورة' });
        }

        const { fishId, cookingOptionId } = req.body;

        // Generate filename
        const timestamp = Date.now();
        let filename: string;

        if (cookingOptionId) {
            filename = `${fishId}_${cookingOptionId}_${timestamp}.webp`;
        } else {
            filename = `${fishId}_main_${timestamp}.webp`;
        }

        const outputPath = path.join(uploadDir, filename);

        // Convert to WebP using Sharp
        await sharp(req.file.buffer)
            .resize(800, 600, { fit: 'cover', withoutEnlargement: true })
            .webp({ quality: 85 })
            .toFile(outputPath);

        const imageUrl = `/images/cooking/${filename}`;

        res.json({
            success: true,
            imageUrl,
            filename
        });
    } catch (error) {
        console.error('Image upload error:', error);
        res.status(500).json({ error: 'فشل في رفع الصورة' });
    }
});

// =====================
// FISH TYPES API
// =====================

// Get all fish types
router.get('/fish', (req: Request, res: Response) => {
    try {
        const fish = db.prepare(`
            SELECT * FROM fish_types ORDER BY sort_order, name_ar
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
                cookingOptions,
                cleaningOptions,
                cookingToCleaningMap: mapObj
            };
        });

        res.json(fishWithOptions);
    } catch (error) {
        console.error('Get fish error:', error);
        res.status(500).json({ error: 'فشل في جلب الأسماك' });
    }
});

// Get single fish by ID
router.get('/fish/:id', (req: Request, res: Response) => {
    try {
        const fish = db.prepare(`
            SELECT * FROM fish_types WHERE id = ?
        `).get(req.params.id) as any;

        if (!fish) {
            return res.status(404).json({ error: 'السمكة غير موجودة' });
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
            cookingOptions,
            cleaningOptions,
            cookingToCleaningMap: mapObj
        });
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب السمكة' });
    }
});

// Create new fish
router.post('/fish', (req: Request, res: Response) => {
    try {
        const {
            id,
            name_ar,
            name_en,
            category,
            description_ar,
            description_en,
            base_price,
            image,
            badge,
            is_popular,
            allow_per_piece,
            avg_piece_weight,
            cookingOptions = [],
            cleaningOptions = [],
            cookingToCleaningMap = {}
        } = req.body;

        // Validate required fields
        if (!id || !name_ar || !category || !base_price) {
            return res.status(400).json({ error: 'الحقول المطلوبة ناقصة' });
        }

        // Insert fish
        db.prepare(`
            INSERT INTO fish_types (
                id, name_ar, name_en, category, description_ar, description_en,
                base_price, image, badge, is_popular, allow_per_piece, avg_piece_weight
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            id, name_ar, name_en, category, description_ar, description_en,
            base_price, image, badge, is_popular ? 1 : 0, allow_per_piece ? 1 : 0, avg_piece_weight
        );

        // Insert cooking options
        const insertCooking = db.prepare(`
            INSERT INTO fish_cooking_options (fish_id, option_id, label_ar, label_en, price, image, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        cookingOptions.forEach((opt: any, index: number) => {
            insertCooking.run(id, opt.id, opt.label, opt.labelEn, opt.price, opt.image, index);
        });

        // Insert cleaning options
        const insertCleaning = db.prepare(`
            INSERT INTO fish_cleaning_options (fish_id, option_id, label_ar, label_en, sort_order)
            VALUES (?, ?, ?, ?, ?)
        `);
        cleaningOptions.forEach((opt: any, index: number) => {
            insertCleaning.run(id, opt.id, opt.label, opt.labelEn, index);
        });

        // Insert cooking-to-cleaning map
        const insertMap = db.prepare(`
            INSERT INTO fish_cooking_cleaning_map (fish_id, cooking_option_id, cleaning_option_id)
            VALUES (?, ?, ?)
        `);
        Object.entries(cookingToCleaningMap).forEach(([cookingId, cleaningIds]) => {
            (cleaningIds as string[]).forEach(cleaningId => {
                insertMap.run(id, cookingId, cleaningId);
            });
        });

        res.status(201).json({ success: true, id });
    } catch (error: any) {
        console.error('Create fish error:', error);
        if (error.code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
            return res.status(400).json({ error: 'معرف السمكة موجود بالفعل' });
        }
        res.status(500).json({ error: 'فشل في إنشاء السمكة' });
    }
});

// Update fish
router.put('/fish/:id', (req: Request, res: Response) => {
    try {
        const fishId = req.params.id;
        const {
            name_ar,
            name_en,
            category,
            description_ar,
            description_en,
            base_price,
            image,
            badge,
            is_popular,
            allow_per_piece,
            avg_piece_weight,
            is_active,
            cookingOptions = [],
            cleaningOptions = [],
            cookingToCleaningMap = {}
        } = req.body;

        // Update fish
        db.prepare(`
            UPDATE fish_types SET
                name_ar = ?, name_en = ?, category = ?, description_ar = ?, description_en = ?,
                base_price = ?, image = ?, badge = ?, is_popular = ?, allow_per_piece = ?,
                avg_piece_weight = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(
            name_ar, name_en, category, description_ar, description_en,
            base_price, image, badge, is_popular ? 1 : 0, allow_per_piece ? 1 : 0,
            avg_piece_weight, is_active ? 1 : 0, fishId
        );

        // Delete old options and recreate
        db.prepare('DELETE FROM fish_cooking_options WHERE fish_id = ?').run(fishId);
        db.prepare('DELETE FROM fish_cleaning_options WHERE fish_id = ?').run(fishId);
        db.prepare('DELETE FROM fish_cooking_cleaning_map WHERE fish_id = ?').run(fishId);

        // Insert cooking options
        const insertCooking = db.prepare(`
            INSERT INTO fish_cooking_options (fish_id, option_id, label_ar, label_en, price, image, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        cookingOptions.forEach((opt: any, index: number) => {
            insertCooking.run(fishId, opt.option_id || opt.id, opt.label_ar || opt.label, opt.label_en || opt.labelEn, opt.price, opt.image, index);
        });

        // Insert cleaning options
        const insertCleaning = db.prepare(`
            INSERT INTO fish_cleaning_options (fish_id, option_id, label_ar, label_en, sort_order)
            VALUES (?, ?, ?, ?, ?)
        `);
        cleaningOptions.forEach((opt: any, index: number) => {
            insertCleaning.run(fishId, opt.option_id || opt.id, opt.label_ar || opt.label, opt.label_en || opt.labelEn, index);
        });

        // Insert cooking-to-cleaning map
        const insertMap = db.prepare(`
            INSERT INTO fish_cooking_cleaning_map (fish_id, cooking_option_id, cleaning_option_id)
            VALUES (?, ?, ?)
        `);
        Object.entries(cookingToCleaningMap).forEach(([cookingId, cleaningIds]) => {
            (cleaningIds as string[]).forEach(cleaningId => {
                insertMap.run(fishId, cookingId, cleaningId);
            });
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Update fish error:', error);
        res.status(500).json({ error: 'فشل في تحديث السمكة' });
    }
});

// Delete fish
router.delete('/fish/:id', (req: Request, res: Response) => {
    try {
        const result = db.prepare('DELETE FROM fish_types WHERE id = ?').run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'السمكة غير موجودة' });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في حذف السمكة' });
    }
});

// Toggle fish active status
router.patch('/fish/:id/toggle', (req: Request, res: Response) => {
    try {
        db.prepare(`
            UPDATE fish_types SET is_active = NOT is_active, updated_at = CURRENT_TIMESTAMP WHERE id = ?
        `).run(req.params.id);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'فشل في تحديث حالة السمكة' });
    }
});

// Sync fish from fishData.ts to database
router.post('/fish/sync-from-data', async (req: Request, res: Response) => {
    try {
        const { fishData } = req.body;

        if (!fishData || !Array.isArray(fishData)) {
            return res.status(400).json({ error: 'بيانات الأسماك غير صالحة' });
        }

        let synced = 0;

        for (const fish of fishData) {
            // Check if fish exists
            const existing = db.prepare('SELECT id FROM fish_types WHERE id = ?').get(fish.id);

            if (!existing) {
                // Insert new fish
                db.prepare(`
                    INSERT INTO fish_types (
                        id, name_ar, name_en, category, description_ar, description_en,
                        base_price, image, badge, is_popular, allow_per_piece, avg_piece_weight
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `).run(
                    fish.id, fish.nameAr, fish.nameEn, fish.category, fish.description,
                    fish.descriptionEn, fish.basePrice, fish.image, fish.badge,
                    fish.popular ? 1 : 0, fish.allowPerPiece ? 1 : 0, fish.avgPieceWeight
                );

                // Insert cooking options
                fish.cookingOptions?.forEach((opt: any, index: number) => {
                    db.prepare(`
                        INSERT INTO fish_cooking_options (fish_id, option_id, label_ar, label_en, price, image, sort_order)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    `).run(fish.id, opt.id, opt.label, opt.labelEn, opt.price, opt.image, index);
                });

                // Insert cleaning options
                fish.cleaningOptions?.forEach((opt: any, index: number) => {
                    db.prepare(`
                        INSERT INTO fish_cleaning_options (fish_id, option_id, label_ar, label_en, sort_order)
                        VALUES (?, ?, ?, ?, ?)
                    `).run(fish.id, opt.id, opt.label, opt.labelEn, index);
                });

                // Insert cooking-to-cleaning map
                if (fish.cookingToCleaningMap) {
                    Object.entries(fish.cookingToCleaningMap).forEach(([cookingId, cleaningIds]) => {
                        (cleaningIds as string[]).forEach(cleaningId => {
                            db.prepare(`
                                INSERT INTO fish_cooking_cleaning_map (fish_id, cooking_option_id, cleaning_option_id)
                                VALUES (?, ?, ?)
                            `).run(fish.id, cookingId, cleaningId);
                        });
                    });
                }

                synced++;
            }
        }

        res.json({ success: true, synced });
    } catch (error) {
        console.error('Sync error:', error);
        res.status(500).json({ error: 'فشل في مزامنة البيانات' });
    }
});

export default router;
