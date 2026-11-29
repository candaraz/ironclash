import { buildDossier } from './vendor/makefun-game.ts'
import { createReadStream, createWriteStream, lstatSync, readdirSync, mkdirSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pipeline } from 'node:stream/promises'

const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '')
const gameSrc = resolve(join(__dirname, 'game'))
const screenshotsSrc = resolve(join(__dirname, 'screenshots'))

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
await createWriteStream(join(outputDir, 'dossier.json')).write(dossier)