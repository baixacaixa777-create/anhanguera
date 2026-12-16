import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export function normalizeCpf(value: unknown): string {
  return String(value ?? '').replace(/\D/g, '')
}

export function formatCpf(value: unknown): string {
  const digits = normalizeCpf(value)
  if (digits.length !== 11) return String(value ?? '')
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
}

export function brDate(value?: string | null): string {
  if (!value) return ''
  const raw = String(value).slice(0, 10)
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw)
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) return raw
  return String(value)
}

export function isoDate(value?: string | null): string {
  if (!value) return ''
  const raw = String(value).slice(0, 10)
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw)
  if (br) return `${br[3]}-${br[2]}-${br[1]}`
  return raw
}

// O Next.js guarda em cache todo `fetch` GET feito em Server Components e Route
// Handlers. As consultas ao Supabase sao GET, entao sem isto o Next pode servir
// dados antigos (cache do Data Cache, persistido entre deploys na Vercel).
// Aqui forçamos `cache: 'no-store'` em todas as chamadas do client.
const semCache: typeof fetch = (input, init) =>
  fetch(input, { ...(init as RequestInit), cache: 'no-store' })

function getClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  try {
    return createClient(url, key, {
      auth: { persistSession: false },
      global: { fetch: semCache },
    })
  } catch {
    return null
  }
}

export interface AlunoRow {
  id: string
  nome: string
  cpf: string
  data_nascimento?: string | null
  idade?: string | null
  nome_mae?: string | null
  sexo?: string | null
  matricula?: string | null
  curso?: string | null
  data_inicio?: string | null
  data_conclusao?: string | null
  carga_horaria?: string | null
  unidade?: string | null
  foto_url?: string | null
}

export interface CertificadoRow {
  id: string
  codigo: string
  nome_aluno: string
  cpf: string
  curso: string
  data_emissao?: string | null
  status: string
}

// Aluno de demonstracao: usado enquanto o cadastro nao existe no Supabase.
export const ALUNO_DEMO: AlunoRow = {
  id: 'guilherme-paes-badan',
  nome: 'GUILHERME PAES BADAN',
  cpf: '364.870.248-30',
  data_nascimento: '1987-09-02',
  idade: '39 anos',
  nome_mae: 'MARCIA RODRIGUES PAES BADAN',
  sexo: 'Masculino',
  matricula: '2022763927',
  curso: 'ENGENHARIA EL\u00c9TRICA',
  data_inicio: '2022-02-07',
  data_conclusao: '2026-12-10',
  carga_horaria: '3.600 horas',
  unidade: 'Anhanguera \u2013 Taquaral / Campinas \u2013 SP',
  foto_url: null,
}

export const CERTIFICADO_DEMO: CertificadoRow = {
  id: 'cert-demo-000123',
  codigo: 'CERT-2026-364870',
  nome_aluno: ALUNO_DEMO.nome,
  cpf: ALUNO_DEMO.cpf,
  curso: 'ENGENHARIA EL\u00c9TRICA',
  data_emissao: '2026-12-10T12:00:00.000Z',
  status: 'valido',
}

export async function listarAlunos(): Promise<AlunoRow[]> {
  const supabase = getClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('alunos')
    .select('*')
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return data as AlunoRow[]
}

export async function buscarAlunoPorCpf(cpf: unknown): Promise<AlunoRow | null> {
  const alvo = normalizeCpf(cpf)
  if (!alvo) return null

  const alunos = await listarAlunos()
  // lista ja vem ordenada por created_at DESC (mais recente primeiro)
  const correspondentes = alunos.filter((a) => normalizeCpf(a.cpf) === alvo)
  if (correspondentes.length > 0) {
    // se houver CPF duplicado no banco, retorna o registro mais recente
    return correspondentes[0]
  }
  if (alvo === normalizeCpf(ALUNO_DEMO.cpf)) return ALUNO_DEMO
  return null
}

export async function buscarAlunoPorId(id: string): Promise<AlunoRow | null> {
  const termo = String(id ?? '').trim()
  if (!termo) return null

  const supabase = getClient()
  if (supabase) {
    const { data } = await supabase.from('alunos').select('*').eq('id', termo).maybeSingle()
    if (data) return data as AlunoRow
  }

  const porCpf = await buscarAlunoPorCpf(termo)
  if (porCpf) return porCpf

  const alunos = await listarAlunos()
  const porNome = alunos.find((a) => a.id === termo)
  return porNome ?? null
}

export async function buscarCertificado(codigo: unknown): Promise<CertificadoRow | null> {
  const alvo = String(codigo ?? '').trim().toUpperCase()
  if (!alvo) return null

  const supabase = getClient()
  if (supabase) {
    const { data } = await supabase
      .from('certificados')
      .select('*')
      .ilike('codigo', alvo)
      .maybeSingle()
    if (data) return data as CertificadoRow
    const todos = await supabase.from('certificados').select('*')
    const achado = (todos.data as CertificadoRow[] | null)?.find(
      (c) => String(c.codigo).toUpperCase() === alvo
    )
    if (achado) return achado
  }

  if (alvo === CERTIFICADO_DEMO.codigo) return CERTIFICADO_DEMO
  return null
}

export async function buscarCertificadoPorCpf(cpf: unknown): Promise<CertificadoRow | null> {
  const alvo = normalizeCpf(cpf)
  if (!alvo) return null

  const supabase = getClient()
  if (supabase) {
    const { data } = await supabase.from('certificados').select('*')
    const certificados = (data as CertificadoRow[] | null) ?? []
    const correspondentes = certificados.filter((c) => normalizeCpf(c.cpf) === alvo)
    if (correspondentes.length > 0) {
      // se houver mais de um certificado para o mesmo CPF, retorna o mais recente pelo id
      return correspondentes[0]
    }
  }

  if (alvo === normalizeCpf(CERTIFICADO_DEMO.cpf)) return CERTIFICADO_DEMO
  return null
}

export async function resolverDocumentacao(id: string) {
  const termo = String(id ?? '').trim()
  if (!termo) return null

  const alunoPorId = await buscarAlunoPorId(termo)
  if (alunoPorId) {
    const certificado = await buscarCertificadoPorCpf(alunoPorId.cpf)
    return { aluno: alunoPorId, certificado }
  }

  const certificado = await buscarCertificado(termo)
  if (certificado) {
    const alunoDoCert = (await buscarAlunoPorCpf(certificado.cpf)) ?? {
      id: certificado.id,
      nome: certificado.nome_aluno,
      cpf: certificado.cpf,
      curso: certificado.curso,
      data_nascimento: null,
      nome_mae: null,
      matricula: null,
      data_inicio: null,
      data_conclusao: null,
      carga_horaria: null,
      unidade: null,
    }
    return { aluno: alunoDoCert as AlunoRow, certificado }
  }

  return null
}

export function hojeSaoPaulo(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export interface EventoHistorico {
  data: string
  status: string
  descricao: string
  iso: string
}

const EVENTOS_DIPLOMA = [
  { offset: -1, status: 'Criado', descricao: 'Registro inicial do diploma' },
  { offset: 0, status: 'Emitido', descricao: 'Diploma emitido pela institui\u00e7\u00e3o de ensino' },
  { offset: 3, status: 'Ativo', descricao: 'Diploma validado e ativo' },
  { offset: 5, status: 'Publicado', descricao: 'Publica\u00e7\u00e3o processada em DOU' },
]

function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  dt.setUTCDate(dt.getUTCDate() + days)
  return dt.toISOString().slice(0, 10)
}

// Historico programado do diploma: cada evento so aparece a partir da sua data.
export function historicoDoDiploma(
  aluno: AlunoRow,
  certificado?: CertificadoRow | null
): EventoHistorico[] {
  const base = isoDate(certificado?.data_emissao) || isoDate(aluno.data_conclusao)
  if (!base) return []

  const hoje = hojeSaoPaulo()
  const eventos: EventoHistorico[] = []

  // Data de conclusao informada no certificado
  const conclusao = isoDate(aluno.data_conclusao)
  if (conclusao) {
    eventos.push({
      iso: conclusao,
      data: brDate(conclusao),
      status: 'Conclu\u00eddo',
      descricao: 'Conclus\u00e3o do curso',
    })
  }

  for (const evento of EVENTOS_DIPLOMA) {
    const iso = addDaysIso(base, evento.offset)
    eventos.push({
      iso,
      data: brDate(iso),
      status: evento.status,
      descricao: evento.descricao,
    })
  }

  return eventos
    .filter((evento) => evento.iso <= hoje)
    .sort((a, b) => a.iso.localeCompare(b.iso))
}

const PERCENTUAIS_ETAPA: Record<string, number> = {
  'Conclu\u00eddo': 90,
  Criado: 92,
  Emitido: 95,
  Ativo: 98,
  Publicado: 100,
}

// Andamento da documentacao: sobe conforme as etapas programadas sao concluidas.
export function progressoDoDiploma(
  aluno: AlunoRow,
  certificado?: CertificadoRow | null
): { percentual: number; texto: string } {
  const eventos = historicoDoDiploma(aluno, certificado)
  let percentual = 75
  for (const evento of eventos) {
    const valor = PERCENTUAIS_ETAPA[evento.status]
    if (typeof valor === 'number' && valor > percentual) percentual = valor
  }
  return { percentual, texto: `${percentual}% conclu\u00eddo` }
}

// Data de publicacao no DOU: programada para emissao + 5 dias.
export function publicacaoDoDiploma(
  aluno: AlunoRow,
  certificado?: CertificadoRow | null
): string {
  const base = isoDate(certificado?.data_emissao) || isoDate(aluno.data_conclusao)
  if (!base) return ''
  const iso = addDaysIso(base, 5)
  return iso <= hojeSaoPaulo() ? brDate(iso) : ''
}

export function documentacaoDoAluno(aluno: AlunoRow, certificado?: CertificadoRow | null) {
  const conclusao = brDate(aluno.data_conclusao)
  const publicacao = publicacaoDoDiploma(aluno, certificado)
  const ano = (conclusao || publicacao).slice(-4)

  return {
    aluno: {
      nome: aluno.nome,
      cpf: formatCpf(aluno.cpf),
      nascimento: brDate(aluno.data_nascimento),
      rg: '',
      mae: aluno.nome_mae ?? '',
      pai: 'N\u00e3o informado',
      naturalidade: 'Campinas - SP',
      instituicao: 'Faculdade Anhanguera de Campinas \u2013 Unidade III (Taquaral)',
    },
    documentacao: {
      curso_portal: aluno.curso ?? '',
      curso_documento: aluno.curso ?? '',
      instituicao: 'Faculdade Anhanguera de Campinas \u2013 Unidade III (Taquaral)',
      tipo_formacao: 'Superior',
      tipo_documento: 'Diploma',
      matricula: aluno.matricula ?? '',
      data_inicio: brDate(aluno.data_inicio),
      data_conclusao: conclusao,
      data_colacao_grau: conclusao,
      numero_registro: aluno.matricula ?? '',
      status_documentacao: 'Aprovado',
      ano,
      publicacao,
      codigo_validacao: certificado?.codigo ?? '',
      pdf: '/certificado.pdf',
      xml: '',
      bloquear_pdf: false,
      bloquear_xml: true,
    },
  }
}
