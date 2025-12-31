import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const inputDir = path.join(__dirname, 'client/public/images');
const outputDir = path.join(__dirname, 'client/public/images-optimized');

// Create output directory
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

async function optimizeImages() {
    const files = fs.readdirSync(inputDir, { recursive: true });

    for (const file of files) {
        const filePath = path.join(inputDir, file.toString());
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) continue;

        const ext = path.extname(file.toString()).toLowerCase();
        if (!['.png', '.jpg', '.jpeg'].includes(ext)) continue;

        const relativePath = file.toString();
        const outputPath = path.join(outputDir, relativePath.replace(ext, '.webp'));
        const outputDirPath = path.dirname(outputPath);

        // Create subdirectory if needed
        if (!fs.existsSync(outputDirPath)) {
            fs.mkdirSync(outputDirPath, { recursive: true });
        }

        console.log(`Optimizing: ${file}`);

        try {
            const metadata = await sharp(filePath).metadata();
            const width = Math.min(metadata.width || 800, 800); // Max 800px width

            await sharp(filePath)
                .resize(width, null, {
                    withoutEnlargement: true,
                    fit: 'inside'
                })
                .webp({ quality: 80 })
                .toFile(outputPath);

            const originalSize = stat.size;
            const newSize = fs.statSync(outputPath).size;
            const savings = ((originalSize - newSize) / originalSize * 100).toFixed(1);

            console.log(`  ✓ Saved ${savings}% (${(originalSize / 1024).toFixed(0)}KB → ${(newSize / 1024).toFixed(0)}KB)`);
        } catch (err) {
            console.error(`  ✗ Error: ${err.message}`);
        }
    }

    console.log('\n✅ Done! Images saved to:', outputDir);
}

optimizeImages();
