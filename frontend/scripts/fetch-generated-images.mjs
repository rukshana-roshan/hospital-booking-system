// Downloads the AI-generated photos into images-source/, then run `npm run images`.
// Usage (from frontend/): node scripts/fetch-generated-images.mjs && npm run images
import fs from 'node:fs'
import path from 'node:path'
const { images } = JSON.parse(fs.readFileSync(new URL('./generated-images.json', import.meta.url)))
let ok = 0
for (const [name, [, url]] of Object.entries(images)) {
  const out = path.resolve('images-source', name + '.png')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  const res = await fetch(url)
  if (!res.ok) { console.error('✗', name, res.status, '(link may have expired: export it from the Figma file instead)'); continue }
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer())); console.log('✓', name); ok++
}
console.log(`${ok}/${Object.keys(images).length} downloaded.`)
