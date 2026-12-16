const BASE = 'http://localhost:3100'

;(async () => {
  const path =
    '/Resultado%20do%20Portal%20do%20Aluno%20%E2%80%93%20Portal_files/resultado.js'
  const res = await fetch(BASE + path)
  const js = await res.text()
  console.log('js', res.status, 'bytes', js.length)
  console.log('renderHistorico definido:', js.includes('function renderHistorico'))
  console.log('renderHistorico chamado:', js.includes('renderHistorico(data.historico)'))
  console.log('criado em pub-1:', js.includes("setText('dataCriado', addDaysFromBrDate(pub, -1))"))
  console.log('emitido = pub:', js.includes("setText('dataEmitido', pub || '')"))
  try {
    new Function(js)
    console.log('sintaxe OK')
  } catch (e) {
    console.log('sintaxe ERRO:', e.message)
  }
})()
