// Converts your source photos (JPG/PNG/WebP/AVIF) into optimised WebP files the site expects.
// 1. Put photos in frontend/images-source/ using the same folder + name as IMAGES.md, any extension
//    e.g. images-source/doctors/arjun-rajaratnam.jpg
// 2. Run: npm run images
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.resolve('images-source')
const OUT = path.resolve('public/images')
const sizes = { hero: [1920, 1080], hospital: [1600, 1000], facilities: [1600, 1000], services: [1000, 750], doctors: [800, 1000], articles: [1000, 650] }

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])
if (!fs.existsSync(SRC)) { console.error('No images-source folder found.'); process.exit(1) }
let n = 0
for (const file of walk(SRC)) {
  if (!/\.(jpe?g|png|webp|avif)$/i.test(file)) continue
  const rel = path.relative(SRC, file)
  const folder = rel.split(path.sep)[0]
  const [w, h] = sizes[folder] ?? [1600, 1000]
  const out = path.join(OUT, rel).replace(/\.[^.]+$/, '.webp')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  await sharp(file).rotate().resize(w, h, { fit: 'cover', position: folder === 'doctors' ? 'north' : 'attention', withoutEnlargement: false }).webp({ quality: 80 }).toFile(out)
  console.log('✓', path.relative(process.cwd(), out)); n++
}
console.log(`${n} image(s) optimised.`)
