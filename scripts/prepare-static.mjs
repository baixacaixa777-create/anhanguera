// Gera as paginas estaticas em /public a partir dos HTML originais salvos.
// Nao altera o visual: apenas renomeia assets para extensoes com MIME correto
// e aponta o PA_PORTAL para a API interna (/api/).
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const pub = path.join(root, 'public')

const PAGES = [
  { src: 'Portal do Aluno \u2013 Portal.html', out: 'portal.html' },
  { src: 'Resultado do Portal do Aluno \u2013 Portal.html', out: 'resultado.html' },
  { src: 'Sele\u00e7\u00e3o de Documenta\u00e7\u00e3o \u2013 Portal.html', out: 'validar.html' },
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
      const to = path.join(full, file.replace(/\.download$/, ''))
      fs.copyFileSync(from, to)
    }

    if (CSS_RENAMES[file]) {
      fs.copyFileSync(from, path.join(full, CSS_RENAMES[file]))
    }
  }
}

// ---------- 2. Gera os HTML ----------
function toStatic(html) {
  let out = html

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
  out = out.replace(/"selectionPage":"[^"]*"/g, '"selectionPage":"/validar"')
  out = out.replace(/"resultPage":"[^"]*"/g, '"resultPage":"/resultado"')

  return out
}

const SUPABASE_BLOCK_START = '<!-- Supabase Client (via CDN) -->'
const SUPABASE_BLOCK_END = `.eq('codigo', codigo)
        .single();`

function replaceSupabase(html) {
  const start = html.indexOf(SUPABASE_BLOCK_START)
  const end = html.indexOf(SUPABASE_BLOCK_END)
  if (start === -1 || end === -1) {
    throw new Error('Bloco Supabase nao encontrado no HTML de validacao')
  }
  const endPos = end + SUPABASE_BLOCK_END.length
  const replacement = `<!-- Validacao via API do portal -->
<script>
const validador = document.getElementById('validador');
const inputCert = document.getElementById('codigoCert');
const btnValidar = document.getElementById('btnValidar');

// Pega codigo da URL (?cert=CODIGO) - via QR Code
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

for (const page of PAGES) {
  const srcPath = path.join(root, page.src)
  if (!fs.existsSync(srcPath)) {
    throw new Error('HTML nao encontrado: ' + page.src)
  }
  let html = fs.readFileSync(srcPath, 'utf8')
  html = toStatic(html)
  if (page.out === 'validar.html') {
    html = replaceSupabase(html)
  }
  fs.writeFileSync(path.join(pub, page.out), html, 'utf8')
  console.log('gerado public/' + page.out, '(' + html.length + ' bytes)')
}
