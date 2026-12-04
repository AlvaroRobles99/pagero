/**
 * Converts the product photographs into the exact format the site serves.
 *
 * The card photographs are the only images a visitor downloads from this
 * section, so they get one fixed shape (4:5) and one fixed budget. Cropping here
 * instead of in CSS means every card lines up even though the originals arrive
 * from a phone in whatever proportion they were shot.
 *
 *   bun run convert:products               convert fotos-originales/productos/
 *   bun run convert:products --placeholders  regenerate the brand placeholders
 *
 * The output name is the product `id`, so `src/data/products.ts` is the only
 * place that decides how many images exist. Originals are never committed
 * (`fotos-originales/` is ignored): only the WebP ships.
 */
import { existsSync } from 'node:fs'
import { mkdir, readdir } from 'node:fs/promises'
import { basename, extname, resolve } from 'node:path'
import sharp from 'sharp'
import { COMBOS, PRODUCTS } from '../src/data/products'

const PROJECT_ROOT = process.cwd()
const SOURCE_DIR = resolve(PROJECT_ROOT, 'fotos-originales', 'productos')
const OUTPUT_DIR = resolve(PROJECT_ROOT, 'public', 'images', 'productos')

/** 4:5, the proportion the card frame reserves. */
const WIDTH = 1200
const HEIGHT = 1500
const QUALITY = 78

/** The section sits below the fold, but four cards still have to stay cheap. */
const MAX_BYTES = 120 * 1024

const SOURCE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp'])

/** The file name a WebP carries, taken from the src the data file declares. */
function imageId(src: string): string {
  return src.slice(src.lastIndexOf('/') + 1, -'.webp'.length)
}

/**
 * Every image the section shows, in data order. A combo owns one photo per
 * view, so its carousel names three files while a product names one.
 */
const DECLARED_IMAGES = [
  ...PRODUCTS.map((product) => product.image),
  ...COMBOS.flatMap((combo) => combo.images),
]
const DECLARED_IDS = new Set(DECLARED_IMAGES.map((image) => imageId(image.src)))

/** One lotus, drawn once and reused: the placeholders carry no text on purpose. */
const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 1200 1500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1f0f14"/>
      <stop offset="1" stop-color="#8f2f45"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="1500" fill="url(#bg)"/>
  <rect x="44" y="44" width="1112" height="1412" fill="none" stroke="#c99a4a" stroke-opacity="0.5" stroke-width="2"/>
  <g fill="#c99a4a" opacity="0.35" transform="translate(480 630) scale(5)">
    <ellipse cx="24" cy="28" rx="10" ry="18" opacity="0.5"/>
    <ellipse cx="15" cy="26" rx="8" ry="16" opacity="0.6" transform="rotate(-25 15 26)"/>
    <ellipse cx="33" cy="26" rx="8" ry="16" opacity="0.6" transform="rotate(25 33 26)"/>
    <ellipse cx="10" cy="22" rx="6" ry="12" opacity="0.7" transform="rotate(-40 10 22)"/>
    <ellipse cx="38" cy="22" rx="6" ry="12" opacity="0.7" transform="rotate(40 38 22)"/>
    <circle cx="24" cy="16" r="4" opacity="0.8"/>
  </g>
</svg>`

let overBudget = 0

/** Writes one WebP and reports its weight, so a bad export is visible at once. */
async function writeWebp(input: string | Buffer, id: string): Promise<void> {
  const target = resolve(OUTPUT_DIR, `${id}.webp`)
  const info = await sharp(input)
    .rotate()
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'attention' })
    .webp({ quality: QUALITY, effort: 6 })
    .toFile(target)

  const kb = Math.round(info.size / 1024)
  const over = info.size > MAX_BYTES
  if (over) overBudget += 1
  console.log(`  ${id}.webp  ${kb} KB${over ? '  OVER BUDGET (max 120 KB)' : ''}`)
}

async function convertOriginals(): Promise<number> {
  if (!existsSync(SOURCE_DIR)) {
    console.error(`No originals found at ${SOURCE_DIR}`)
    console.error('Drop the photographs there (jpg, png or webp) and run it again.')
    return 1
  }

  const files = (await readdir(SOURCE_DIR))
    .filter((name) => SOURCE_EXTENSIONS.has(extname(name).toLowerCase()))
    .sort()

  if (files.length === 0) {
    console.error(`No images in ${SOURCE_DIR}`)
    return 1
  }

  console.log(`Converting ${files.length} image(s) -> public/images/productos/`)
  for (const file of files) {
    const id = basename(file, extname(file))
    if (!DECLARED_IDS.has(id)) {
      console.warn(`  warning: no product or combo declares the id "${id}"`)
    }
    await writeWebp(resolve(SOURCE_DIR, file), id)
  }
  return finish()
}

async function writePlaceholders(): Promise<number> {
  const svg = Buffer.from(PLACEHOLDER_SVG)
  console.log(`Writing ${DECLARED_IMAGES.length} placeholder(s) -> public/images/productos/`)
  for (const image of DECLARED_IMAGES) {
    await writeWebp(svg, imageId(image.src))
  }
  return finish()
}

function finish(): number {
  if (overBudget > 0) {
    console.error(`${overBudget} image(s) exceed the 120 KB budget: lower the quality.`)
    return 1
  }
  return 0
}

async function main(): Promise<void> {
  await mkdir(OUTPUT_DIR, { recursive: true })
  const code = process.argv.includes('--placeholders')
    ? await writePlaceholders()
    : await convertOriginals()
  if (code !== 0) process.exitCode = code
}

await main()
