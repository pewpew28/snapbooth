import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

mkdirSync(join(root, 'public/icons'), { recursive: true });
mkdirSync(join(root, 'public/screenshots'), { recursive: true });

const svgPath = join(root, 'public/icons/icon.svg');
const svgBuffer = readFileSync(svgPath);

const SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

async function generateIcons() {
  for (const size of SIZES) {
    try {
      await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(join(root, `public/icons/icon-${size}.png`));
      console.log(`✅ icon-${size}.png`);
    } catch (err) {
      console.error(`❌ icon-${size}.png:`, err.message);
    }
  }

  // Generate maskable icons (with safe zone padding ~10%)
  for (const size of [192, 512]) {
    try {
      const pad = Math.round(size * 0.1);
      const inner = size - pad * 2;
      const resized = await sharp(svgBuffer).resize(inner, inner).png().toBuffer();
      
      // Create background with gradient-like solid color
      const bg = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
          <defs>
            <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#302b63"/>
              <stop offset="100%" stop-color="#ec4899"/>
            </linearGradient>
          </defs>
          <rect width="${size}" height="${size}" fill="url(#g)"/>
        </svg>`
      );

      await sharp(bg)
        .composite([{ input: resized, left: pad, top: pad }])
        .png()
        .toFile(join(root, `public/icons/icon-${size}-maskable.png`));
      console.log(`✅ icon-${size}-maskable.png`);
    } catch (err) {
      console.error(`❌ icon-${size}-maskable.png:`, err.message);
    }
  }

  // Generate screenshots
  try {
    const screen1 = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="390" height="844">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0f0c1a"/>
            <stop offset="100%" stop-color="#7c3aed"/>
          </linearGradient>
        </defs>
        <rect width="390" height="844" fill="url(#g)"/>
        <text x="195" y="422" font-family="sans-serif" font-size="36" fill="white" text-anchor="middle" dominant-baseline="middle">SnapBooth 📸</text>
        <text x="195" y="470" font-family="sans-serif" font-size="18" fill="white" opacity="0.7" text-anchor="middle">Online Photobooth</text>
      </svg>`
    );
    await sharp(screen1).png().toFile(join(root, 'public/screenshots/screen1.png'));
    console.log('✅ screen1.png');
  } catch (err) {
    console.error('❌ screen1.png:', err.message);
  }

  try {
    const screen2 = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0f0c1a"/>
            <stop offset="100%" stop-color="#ec4899"/>
          </linearGradient>
        </defs>
        <rect width="1280" height="800" fill="url(#g)"/>
        <text x="640" y="400" font-family="sans-serif" font-size="56" fill="white" text-anchor="middle" dominant-baseline="middle">SnapBooth 📸</text>
        <text x="640" y="470" font-family="sans-serif" font-size="24" fill="white" opacity="0.7" text-anchor="middle">Online Photobooth</text>
      </svg>`
    );
    await sharp(screen2).png().toFile(join(root, 'public/screenshots/screen2.png'));
    console.log('✅ screen2.png');
  } catch (err) {
    console.error('❌ screen2.png:', err.message);
  }

  console.log('\n🎉 All icons generated successfully!');
}

generateIcons().catch(console.error);
