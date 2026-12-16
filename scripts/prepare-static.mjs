// Gera as paginas estaticas em /public a partir dos HTML originais salvos.
// Nao altera o visual: apenas renomeia assets para extensoes com MIME correto
// e aponta o PA_PORTAL para a API interna (/api/).
//
// Fluxo:
//   /                 -> portal.html   (boas-vindas + CPF)
//   /selecao?cpf=...  -> selecao.html  (Selecao de Documentacao + card do aluno)
//   /validar/CODIGO   -> diploma.html  (Resultado do Portal do Aluno / diploma)
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const pub = path.join(root, 'public')

const PAGES = [
  { src: 'Portal do Aluno \u2013 Portal.html', out: 'portal.html' },
  { src: 'Resultado do Portal do Aluno \u2013 Portal.html', out: 'diploma.html' },
  { src: 'Sele\u00e7\u00e3o de Documenta\u00e7\u00e3o \u2013 Portal.html', out: 'selecao.html' },
]

// ---------- 1. Copia assets .js.download -> .js e css sem extensao ----------
const ASSET_DIRS = [
  'Portal do Aluno \u2013 Portal_files',
  'Resultado do Portal do Aluno \u2013 Portal_files',
  'Sele\u00e7\u00e3o de Documenta\u00e7\u00e3o \u2013 Portal_files',
]

const CSS_RENAMES = {
  css: 'css.css',
  'css(1)': 'css1.css',
  css2: 'css2.css',
}

for (const dir of ASSET_DIRS) {
  const full = path.join(pub, dir)
  if (!fs.existsSync(full)) {
    console.warn('Pasta de assets nao encontrada:', dir)
    continue
  }
  for (const file of fs.readdirSync(full)) {
    const from = path.join(full, file)
    if (!fs.statSync(from).isFile()) continue

    if (file.endsWith('.js.download')) {
      fs.copyFileSync(from, path.join(full, file.replace(/\.download$/, '')))
    }

    if (CSS_RENAMES[file]) {
      fs.copyFileSync(from, path.join(full, CSS_RENAMES[file]))
    }
  }
}

// ---------- 1b. Ajustes de comportamento (sem alterar visual) ----------
const resultadoJs = path.join(
  pub,
  'Resultado do Portal do Aluno \u2013 Portal_files',
  'resultado.js'
)
if (fs.existsSync(resultadoJs)) {
  const src = fs.readFileSync(resultadoJs, 'utf8')

  // `/validar/CODIGO`: o codigo esta no path, nao na query string
  let patched = src.replace(
    /const id = qs\('documentacao'\);/,
    `let id = qs('documentacao');
    if(!id){
      const parts = window.location.pathname.split('/').filter(Boolean);
      if(parts.length >= 2 && parts[0] === 'validar'){
        id = decodeURIComponent(parts[1]);
      }
    }`
  )

  // sem codigo na URL nao dispara alerta: apenas mostra a pagina com a busca
  patched = patched.replace(
    /if\s*\(!id\)\s*\{\s*alert\(PA_PORTAL\.errorMessage\);\s*return;\s*\}/,
    'if(!id){\n      return;\n    }'
  )

  // historico programado: criado = publicacao - 1, emitido = publicacao
  patched = patched.replace(
    "setText('dataCriado', pub || '');",
    "setText('dataCriado', addDaysFromBrDate(pub, -1));\n      setText('dataEmitido', pub || '');"
  )

  // renderiza o historico vindo da API (eventos futuros nao aparecem)
  patched = patched.replace(
    'async function load(){',
    `function escapeHistorico(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(m){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m];
    });
  }

  function renderHistorico(historico){
    if(!Array.isArray(historico) || !historico.length) return;
    const tbody = document.querySelector('.pa-portal-resultado .table tbody');
    if(!tbody) return;
    const head = tbody.querySelector('tr');
    const headHtml = head ? head.outerHTML : '<tr><th>Data</th><th>Status</th><th>Descri\u00e7\u00e3o</th></tr>';
    tbody.innerHTML = headHtml + historico.map(function(h){
      return '<tr><td>' + escapeHistorico(h.data) + '</td><td>' + escapeHistorico(h.status) + '</td><td>' + escapeHistorico(h.descricao) + '</td></tr>';
    }).join('');
  }

  async function load(){`
  )

  patched = patched.replace(
    "setText('dataConsulta', new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR'));",
    "setText('dataConsulta', new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR'));\n      renderHistorico(data.historico);"
  )

  fs.writeFileSync(resultadoJs, patched, 'utf8')
}

// barra de andamento dinamica na Selecao (avanca conforme a agenda)
const selecaoJs = path.join(
  pub,
  'Sele\u00e7\u00e3o de Documenta\u00e7\u00e3o \u2013 Portal_files',
  'selecao.js'
)
if (fs.existsSync(selecaoJs)) {
  const src = fs.readFileSync(selecaoJs, 'utf8')
  const patched = src.replace(
    "cards.innerHTML = '';",
    `if(data.progresso){
        const barra = document.querySelector('.pa-portal-selecao .carometro-preenchimento');
        const texto = document.querySelector('.pa-portal-selecao .carometro-texto');
        if(barra) barra.style.width = data.progresso.percentual + '%';
        if(texto) texto.textContent = data.progresso.percentual + '% conclu\u00eddo';
      }
      cards.innerHTML = '';`
  )
  fs.writeFileSync(selecaoJs, patched, 'utf8')
}

// ---------- 2. Gera os HTML ----------
function toStatic(html) {
  let out = html

  // caminhos absolutos: funciona em qualquer profundidade (/validar/CODIGO)
  out = out.replace(/(src|href)="\.\//g, '$1="/')

  // scripts salvos com extensao .download -> .js (MIME correto)
  out = out.replace(/\.js\.download"/g, '.js"')

  // css do Google Fonts salvos sem extensao -> .css
  out = out
    .replace(/_files\/css2"/g, '_files/css2.css"')
    .replace(/_files\/css\(1\)"/g, '_files/css1.css"')
    .replace(/_files\/css"/g, '_files/css.css"')

  // API interna
  out = out.replace(
    /"restBase":"https:\/\/sedconsultas\.com\/wp-json\/sedtec\/v1\/"/g,
    '"restBase":"/api/"'
  )
  out = out.replace(/"consultaPage":"[^"]*"/g, '"consultaPage":"/"')
  out = out.replace(/"selectionPage":"[^"]*"/g, '"selectionPage":"/selecao"')
  out = out.replace(/"resultPage":"[^"]*"/g, '"resultPage":"/validar"')

  return out
}

function patchSelecao(html) {
  let out = html

  // TCC: Aprovado -> Concluido
  out = out.replace(
    '<span class="status-badge aprovado">Aprovado</span>',
    '<span class="status-badge aprovado">Conclu\u00eddo</span>'
  )

  // Emissao do diploma: Pendente -> Concluido
  out = out.replace(
    '<span class="status-badge pendente">Pendente</span>\n        <span class="status-texto">Emiss\u00e3o do diploma</span>',
    '<span class="status-badge aprovado">Conclu\u00eddo</span>\n        <span class="status-texto">Emiss\u00e3o do diploma</span>'
  )

  // andamento 75% -> 95%
  out = out.replace('style="width: 75%;"', 'style="width: 95%;"')
  out = out.replace('75% conclu\u00eddo', '95% conclu\u00eddo')

  // grade: Engenharia Eletrica = 10 semestres (2022.1 -> 2026.2)
  out = out.replace(/07\/02\/2021/g, '07\/02\/2022')

  return out
}

function patchDiploma(html) {
  let out = html

  // Historico: linha Emitido
  out = out.replace(
    '<tr><td id="dataCriado"></td><td>Criado</td><td>Registro inicial do diploma</td></tr>',
    '<tr><td id="dataCriado"></td><td>Criado</td><td>Registro inicial do diploma</td></tr>\n' +
      '<tr><td id="dataEmitido"></td><td>Emitido</td><td>Diploma emitido pela institui\u00e7\u00e3o de ensino</td></tr>'
  )

  // Instituicao emissora / registradora (dados reais - Taquaral, Campinas)
  let nomeIdx = 0
  out = out.replace(/>Faculdade Anhanguera de S\u00e3o Paulo</g, () => {
    nomeIdx += 1
    return nomeIdx === 1
      ? '>Faculdade Anhanguera de Campinas \u2013 Unidade III (Taquaral)<'
      : '>Faculdade Anhanguera de Campinas<'
  })

  let cnpjIdx = 0
  out = out.replace(/>04\.310\.392\/0001-46</g, () => {
    cnpjIdx += 1
    return cnpjIdx === 1
      ? '>04.310.392/0065-00<'
      : '>04.310.392/0001-46<'
  })

  out = out.replace(/>16452</g, '>4826<')

  out = out.replace(
    /<span class="pa-endereco-texto">R\.[^<]*<\/span>/,
    '<span class="pa-endereco-texto">R. Lu\u00eds Ot\u00e1vio, 1313 \u2013 Bloco A \u2013 Sala 2</span>'
  )
  out = out.replace(
    /<span class="pa-endereco-texto">Jardim[^<]*<\/span>/,
    '<span class="pa-endereco-texto">Taquaral</span>'
  )
  out = out.replace(
    /<span class="pa-endereco-texto">Campinas[^<]*<\/span>/,
    '<span class="pa-endereco-texto">Campinas - SP</span>'
  )
  out = out.replace(
    /<span class="pa-endereco-texto">13060[^<]*<\/span>/,
    '<span class="pa-endereco-texto">13087-018</span>'
  )

  return out
}

const SUPABASE_BLOCK_START = '<!-- Supabase Client (via CDN) -->'
const SUPABASE_BLOCK_END = `.eq('codigo', codigo)
        .single();`

function replaceSupabase(html) {
  const start = html.indexOf(SUPABASE_BLOCK_START)
  const end = html.indexOf(SUPABASE_BLOCK_END)
  if (start === -1 || end === -1) {
    throw new Error('Bloco Supabase nao encontrado no HTML de selecao')
  }
  const endPos = end + SUPABASE_BLOCK_END.length
  const replacement = `<!-- Validacao via API do portal -->
<script>
const validador = document.getElementById('validador');
const inputCert = document.getElementById('codigoCert');
const btnValidar = document.getElementById('btnValidar');

// Pega codigo da URL (?cert=CODIGO)
const urlParams = new URLSearchParams(window.location.search);
const codigoUrl = urlParams.get('cert');

async function buscarCertificado(codigo) {
    try {
        const res = await fetch('/api/validar?cert=' + encodeURIComponent(codigo), { cache: 'no-store' });
        const json = await res.json();
        if (json && json.success && json.data && json.data.status === 'valido') return json.data;
        return null;
    } catch (e) {
        return null;
    }
}

async function validarCertificado(codigo) {
    if (!codigo) return;

    const data = await buscarCertificado(codigo);
    const error = data ? null : true;`
  return html.slice(0, start) + replacement + html.slice(endPos)
}

// remove paginas antigas com nomes que nao sao mais usados
for (const stale of ['resultado.html', 'validar.html']) {
  const p = path.join(pub, stale)
  if (fs.existsSync(p)) fs.unlinkSync(p)
}

for (const page of PAGES) {
  const srcPath = path.join(root, page.src)
  if (!fs.existsSync(srcPath)) {
    throw new Error('HTML nao encontrado: ' + page.src)
  }
  let html = fs.readFileSync(srcPath, 'utf8')
  html = toStatic(html)
  if (page.out === 'selecao.html') {
    html = replaceSupabase(html)
    html = patchSelecao(html)
  }
  if (page.out === 'diploma.html') {
    html = patchDiploma(html)
  }
  fs.writeFileSync(path.join(pub, page.out), html, 'utf8')
  console.log('gerado public/' + page.out, '(' + html.length + ' bytes)')
}
