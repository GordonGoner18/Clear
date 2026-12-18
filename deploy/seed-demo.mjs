// Работает только с временной БД, которую создаёт start-demo.command.
import { createRequire } from 'node:module'
import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'

const require = createRequire(new URL('../backend/package.json', import.meta.url))
const { Client } = require('pg')
const bcrypt = require('bcrypt')
const socket = process.argv[2]
if (!socket?.startsWith('/tmp/prozrachno.')) throw Error('Нужна временная база показа')
const client = new Client({ host: socket, user: 'demo_owner', database: 'postgres', port: 55432 })
const password = 'P7' + randomBytes(12).toString('hex').slice(0, 16)
await client.connect()
try {
  await client.query(
    'INSERT INTO "users" (name, email, password, accept, regdate) VALUES ($1, $2, $3, true, NOW())',
    ['Гость', 'demo@example.org', await bcrypt.hash(password, 10)],
  )
  writeFileSync(socket + '/account', password + '\n', { mode: 0o600, flag: 'wx' })
} finally {
  await client.end()
}
