const BASE = 'http://localhost:3100'

async function check(path) {
  const res = await fetch(BASE + path)
  const text = await res.text()
  console.log(path, '| status', res.status, '| type', res.headers.get('content-type'), '| len', text.length)
  return text
}

;(async () => {
  const idx = await check('/')
  console.log('  contem Bem-vindo!:', idx.includes('Bem-vindo!'))
  console.log('  restBase /api/:', idx.includes('"restBase":"/api/"'))
  console.log('  script consulta.js:', idx.includes('consulta.js"'))

  const js = await check('/Portal%20do%20Aluno%20%E2%80%93%20Portal_files/consulta.js')
  console.log('  js inicio:', JSON.stringify(js.slice(0, 40)))

  const css = await check('/Portal%20do%20Aluno%20%E2%80%93%20Portal_files/css.css')
  console.log('  css inicio:', JSON.stringify(css.slice(0, 40)))

  const res = await check('/resultado?documentacao=36487024830')
  console.log('  resultado tem topbar:', res.includes('Dados p\u00fablicos do diploma'))

  const val = await check('/validar?cert=CERT-2026-000123')
  console.log('  validar tem card:', val.includes('Dados do Aluno'))
  console.log('  validar usa API:', val.includes('/api/validar'))

  const apiVal = await fetch(BASE + '/api/validar?cert=CERT-2026-000123')
  console.log('api/validar:', apiVal.status, await apiVal.text())

  const apiInvalid = await fetch(BASE + '/api/validar?cert=CERT-INVALIDO-000')
  console.log('api/validar invalido:', apiInvalid.status, await apiInvalid.text())

  const apiCpf = await fetch(BASE + '/api/consultar-cpf', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ cpf: '364.870.248-30' }),
  })
  console.log('api/consultar-cpf:', apiCpf.status, await apiCpf.text())

  const apiDoc = await fetch(BASE + '/api/documentacao/36487024830')
  console.log('api/documentacao:', apiDoc.status, (await apiDoc.text()).slice(0, 400))

  const admin = await check('/sistema/v7/admin')
  console.log('  admin ok:', admin.includes('Sistema Administrativo'))
})()
