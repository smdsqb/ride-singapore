// Lets node load the game's TypeScript, whose imports have no file endings: node --import ./tests/props-loader.mjs file.ts
import { registerHooks } from 'node:module'
import { existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
registerHooks({ resolve(s, c, next) { if (s.startsWith('.') && !/\.\w+$/.test(s.replace(/^\.+\//, ''))) { const b = fileURLToPath(new URL(s, c.parentURL)); for (const p of [b + '.ts', b + '/index.ts']) if (existsSync(p) && statSync(p).isFile()) return next(new URL('file://' + p).href, c) } return next(s, c) } })
