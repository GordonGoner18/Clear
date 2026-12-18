import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync } from 'node:zlib'

const site = process.argv[2]
for (const name of readdirSync(site, { recursive: true })) {
  if (!/\.(js|css|html|svg)$/.test(name)) continue
  const path = join(site, name)
  writeFileSync(path + '.br', brotliCompressSync(readFileSync(path)))
}
