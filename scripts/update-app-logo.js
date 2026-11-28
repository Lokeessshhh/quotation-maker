const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const srcImagePath = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb/logo_concept_2_monogram_floorplan_v2_1795838352345.jpg';
const publicIconsDir = path.join(__dirname, '../public/icons');
const publicDir = path.join(__dirname, '../public');
const appDir = path.join(__dirname, '../src/app');

async function run() {
  console.log('Reading source image from:', srcImagePath);
  if (!fs.existsSync(srcImagePath)) {
    throw new Error('Source logo image does not exist!');
  }

  // Ensure directories exist
  if (!fs.existsSync(publicIconsDir)) {
    fs.mkdirSync(publicIconsDir, { recursive: true });
  }

  const bgHex = '#F5EEE3';

  // 1. Standard 512x512 icon
  await sharp(srcImagePath)
    .resize(512, 512, { fit: 'contain', background: bgHex })
    .png()
    .toFile(path.join(publicIconsDir, 'icon-512.png'));
  console.log('Generated public/icons/icon-512.png');

  // 2. Standard 192x192 icon
  await sharp(srcImagePath)
    .resize(192, 192, { fit: 'contain', background: bgHex })
    .png()
    .toFile(path.join(publicIconsDir, 'icon-192.png'));
  console.log('Generated public/icons/icon-192.png');

  // 3. Maskable 512x512 icon (with ~15% safe padding around the graphic)
  const innerSize512 = Math.round(512 * 0.76); // ~390px graphic inside 512px canvas
  const innerBuffer512 = await sharp(srcImagePath)
    .resize(innerSize512, innerSize512, { fit: 'contain', background: bgHex })
    .toBuffer();

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: bgHex
    }
  })
    .composite([{ input: innerBuffer512, gravity: 'center' }])
    .png()
    .toFile(path.join(publicIconsDir, 'icon-maskable-512.png'));
  console.log('Generated public/icons/icon-maskable-512.png');

  // 4. Maskable 192x192 icon
  const innerSize192 = Math.round(192 * 0.76);
  const innerBuffer192 = await sharp(srcImagePath)
    .resize(innerSize192, innerSize192, { fit: 'contain', background: bgHex })
    .toBuffer();

  await sharp({
    create: {
      width: 192,
      height: 192,
      channels: 4,
      background: bgHex
    }
  })
    .composite([{ input: innerBuffer192, gravity: 'center' }])
    .png()
    .toFile(path.join(publicIconsDir, 'icon-maskable-192.png'));
  console.log('Generated public/icons/icon-maskable-192.png');

  // 5. Apple Touch Icon 180x180
  await sharp(srcImagePath)
    .resize(180, 180, { fit: 'contain', background: bgHex })
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));
  console.log('Generated public/apple-touch-icon.png');

  // 6. Favicon 48x48 PNG and ICO
  const favBuffer = await sharp(srcImagePath)
    .resize(48, 48, { fit: 'contain', background: bgHex })
    .png()
    .toBuffer();

  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), favBuffer);
  fs.writeFileSync(path.join(appDir, 'favicon.ico'), favBuffer);
  console.log('Updated public/favicon.ico and src/app/favicon.ico');

  // 7. General logo asset
  await sharp(srcImagePath)
    .resize(512, 512, { fit: 'contain', background: bgHex })
    .png()
    .toFile(path.join(publicDir, 'logo.png'));
  console.log('Updated public/logo.png');

  console.log('✅ ALL ICONS SUCCESSFULLY GENERATED!');
}

run().catch(err => {
  console.error('Failed to update app icons:', err);
  process.exit(1);
});
