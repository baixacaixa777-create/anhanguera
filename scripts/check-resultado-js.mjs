import fs from 'node:fs'
import path from 'node:path'

const dir = path.join(
  process.cwd(),
  'public',
  'Resultado do Portal do Aluno \u2013 Portal_files',
  'resultado.js'
)
const src = fs.readFileSync(dir, 'utf8')

const marker = 'parts[0] === \'validar\''
console.log('patch de path presente:', src.includes(marker))

try {
  new Function(src)
  console.log('sintaxe OK')
} catch (e) {
  console.log('erro de sintaxe:', e.message)
}

const i = src.indexOf('const id') >= 0 ? src.indexOf('const id') : src.indexOf('let id')
console.log(src.slice(i - 60, i + 320))
