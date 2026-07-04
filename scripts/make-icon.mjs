import sharp from 'sharp'
import pngToIco from 'png-to-ico'
import { readFile, writeFile } from 'fs/promises'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const svg = await readFile(join(root, 'build', 'icon.svg'))

// Master PNG (electron-builder also uses 512 as a source on some targets)
const png512 = await sharp(svg).resize(512, 512).png().toBuffer()
await writeFile(join(root, 'build', 'icon.png'), png512)

// Multi-resolution ICO for Windows
const sizes = [16, 24, 32, 48, 64, 128, 256]
const pngs = await Promise.all(
  sizes.map((s) => sharp(svg).resize(s, s).png().toBuffer())
)
const ico = await pngToIco(pngs)
await writeFile(join(root, 'build', 'icon.ico'), ico)

console.log('Generated build/icon.png and build/icon.ico')
