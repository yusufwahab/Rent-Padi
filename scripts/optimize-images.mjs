// Copies the design photos from the project root into src/assets/images as compressed WebP.
// Originals are left untouched. Run: node scripts/optimize-images.mjs
import sharp from 'sharp'
import { existsSync } from 'node:fs'

const map = [
  ['img1.jpg', 'property-1', 800],
  ['img2.jpg', 'property-2', 800],
  ['Img3.jpg', 'property-3', 800],
  ['img4.jpg', 'property-4', 800],
  ['img5.jpg', 'house-charcoal', 1400],
  ['img6.png', 'interior-living', 1200],
  ['img7.png', 'interior-bedroom', 1200],
  ['img8.png', 'interior-bathroom', 1000],
  ['img9.png', 'interior-dining', 1000],
  ['img10.png', 'logo-on-navy', 600, true],
  ['img11.png', 'logo-on-light', 600, true],
  ['img12.jpg', 'onboarding-1', 900],
  ['img13.jpg', 'house-grey', 900],
  ['img15.jpg', 'house-secure', 900],
]
for (const [src, name, width, trim] of map) {
  if (!existsSync(src)) { console.log('missing', src); continue }
  let img = sharp(src)
  if (trim) img = img.trim({ threshold: 25 })
  const out = await img.resize({ width, withoutEnlargement: true }).webp({ quality: trim ? 92 : 78 }).toFile(`src/assets/images/${name}.webp`)
  console.log(name, out.width, out.height, out.size)
}
