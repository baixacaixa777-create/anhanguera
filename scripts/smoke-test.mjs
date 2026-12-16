const BASE = 'http://localhost:3100'

async function check(path) {
  const res = await fetch(BASE + path, { redirect: 'manual' })
  const text = await res.text()
  console.log(path, '| status', res.status, '| type', res.headers.get('content-type'), '| len', text.length)
  return { res, text }
}

;(async () => {
  const { text: idx } = await check('/')
  console.log('  Bem-vindo!:', idx.includes('Bem-vindo!'))
  console.log('  restBase /api/:', idx.includes('"restBase":"/api/"'))

  const { text: sel } = await check('/selecao?cpf=36487024830')
  console.log('  card do aluno:', sel.includes('Dados do Aluno'))
  console.log('  nome hardcoded:', sel.includes('GUILHERME PAES BADAN'))

  const { text: dip } = await check('/validar/CERT-2026-364870')
  console.log('  diploma:', dip.includes('Dados p\u00fablicos do diploma'))

  const { res: redir } = await check('/resultado')
  console.log('  /resultado ->', redir.status, redir.headers.get('location'))

  const apiCpf = await fetch(BASE + '/api/consultar-cpf', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ cpf: '364.870.248-30' }),
  })
  console.log('api/consultar-cpf:', apiCpf.status, await apiCpf.text())

  const apiDocs = await fetch(BASE + '/api/documentacoes-por-cpf?cpf=36487024830')
  console.log('api/documentacoes-por-cpf:', apiDocs.status, (await apiDocs.text()).slice(0, 300))

  const apiDoc = await fetch(BASE + '/api/documentacao/CERT-2026-364870')
  const docJson = await apiDoc.text()
  console.log('api/documentacao por codigo:', apiDoc.status, docJson.slice(0, 250))

  const apiVal = await fetch(BASE + '/api/validar/CERT-2026-364870')
  console.log('api/validar/CODIGO:', apiVal.status, await apiVal.text())
})()
