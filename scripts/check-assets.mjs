import fs from 'node:fs'
import path from 'node:path'

const pub = path.join(process.cwd(), 'public')
const pages = ['portal.html', 'diploma.html', 'selecao.html']
const missing = []

for (const page of pages) {
  const html = fs.readFileSync(path.join(pub, page), 'utf8')
  const refs = [...html.matchAll(/(?:src|href)="(\/[^"\/][^"]*)"/g)].map((m) => m[1])
  for (const ref of refs) {
    const rel = decodeURIComponent(ref.replace(/^\//, '').split('?')[0])
    if (!rel) continue
    if (!fs.existsSync(path.join(pub, rel))) {
      missing.push(page + ' -> ' + ref)
    }
  }
}

if (missing.length === 0) {
  console.log('Todos os assets locais referenciados existem.')
} else {
  console.log('FALTANDO:')
  missing.forEach((m) => console.log(' -', m))
}
