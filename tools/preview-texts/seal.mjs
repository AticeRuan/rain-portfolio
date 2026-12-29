// PREVIEW_TEXTS_KEY=<64 hex digits> node tools/preview-texts/seal.mjs <texts.json>
// Seals the texts for a preview into src/lib/portfolio/preview.json. The texts
// and the key stay outside the repository.
import { createCipheriv, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const iv = randomBytes(12)
const box = createCipheriv('aes-256-gcm', Buffer.from(process.env.PREVIEW_TEXTS_KEY, 'hex'), iv)
const data = Buffer.concat([box.update(gzipSync(JSON.stringify(JSON.parse(readFileSync(process.argv[2]))))), box.final()])
const parts = { iv, tag: box.getAuthTag(), data }
writeFileSync(new URL('../../src/lib/portfolio/preview.json', import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(parts).map(([name, part]) => [name, part.toString('base64')]))) + '\n')
