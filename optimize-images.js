/* Makes small, fast WebP versions of your images.
   Usage (in the folder that holds your .png/.jpg files):
     npm install sharp
     node optimize-images.js
   Your originals are NOT touched. It adds files like wod-640.webp, wod-1000.webp, CEO-400.webp
   which the pages already point to (browsers pick the smallest one that fits the screen). */
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const dir = process.argv[2] || '.';
const PHOTOS = new Set(['CEO', 'COO']);
const SKIP = new Set(['logo', 'favicon-16', 'favicon-32', 'favicon-48', 'favicon-192', 'apple-touch-icon']);
(async () => {
  const files = fs.readdirSync(dir).filter(f => /\.(png|jpe?g)$/i.test(f));
  for (const f of files) {
    const name = path.parse(f).name;
    if (SKIP.has(name) || /-\d+$/.test(name)) continue;
    const widths = PHOTOS.has(name) ? [400, 800] : [240, 640, 1000, 1400];
    const meta = await sharp(path.join(dir, f)).metadata();
    for (const w of widths) {
      const out = path.join(dir, `${name}-${w}.webp`);
      await sharp(path.join(dir, f)).rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: w <= 240 ? 70 : 72, effort: 5 })
        .toFile(out);
      const kb = (fs.statSync(out).size / 1024).toFixed(0);
      console.log(`${name}-${w}.webp  ${kb} KB`);
    }
    console.log(`  (original ${f}: ${(fs.statSync(path.join(dir, f)).size / 1024).toFixed(0)} KB, ${meta.width}px wide)`);
  }
})();
