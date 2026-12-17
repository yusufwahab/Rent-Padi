// Generates the PWA icons in public/icons from an inline SVG. Run: node scripts/make-icons.mjs
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

mkdirSync('public/icons', { recursive: true })
const glyph = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#022B60"/>
<g transform="translate(${pad} ${pad}) scale(${(512 - pad * 2) / 512})">
<path d="M104 268 256 132l152 136M156 244v150h200V244" fill="none" stroke="#F7870A" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M214 394V312h84v82" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
</g></svg>`
for (const [name, size, pad] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['maskable-512', 512, 56], ['apple-touch-icon', 180, 0]]) {
  await sharp(Buffer.from(glyph(pad))).resize(size, size).png().toFile(`public/icons/${name}.png`)
}
console.log('icons written')
