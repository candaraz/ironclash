import { fileURLToPath } from 'node:url'
import { buildDossier } from './vendor/makefun-game.ts'
import { createReadStream, createWriteStream, lstatSync, readdirSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pipeline } from 'node:stream/promises'

const here = resolve(fileURLToPath(new URL('.', import.meta.url)))
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ? resolve(process.env.MAKEFUN_OUTPUT_DIR) : join(here, 'output')
const gameSrc = join(here, 'game')
const screenshotsSrc = join(here, 'screenshots')

async function copyDir(src: string, dst: string) {
  rmSync(dst, { recursive: true, force: true })
  mkdirSync(dst, { recursive: true })
  const entries = readdirSync(src, { withFileTypes: true })
  for (const e of entries) {
    const srcPath = join(src, e.name)
    const dstPath = join(dst, e.name)
    if (e.isDirectory()) {
      await copyDir(srcPath, dstPath)
    } else {
      await pipeline(createReadStream(srcPath), createWriteStream(dstPath))
    }
  }
}

// Ensure caps meet the minimum text_max_bytes the dossier needs
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
}

await copyDir(gameSrc, join(outputDir, 'game'))
await copyDir(screenshotsSrc, join(outputDir, 'screenshots'))

const dossier = buildDossier(outputDir, caps)
writeFileSync(join(outputDir, 'dossier.json'), dossier)