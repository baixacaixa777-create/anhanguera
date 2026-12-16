import { NextResponse } from 'next/server'
import {
  brDate,
  buscarAlunoPorCpf,
  buscarCertificadoPorCpf,
  normalizeCpf,
  progressoDoDiploma,
  publicacaoDoDiploma,
} from '@/lib/portal-data'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const digits = normalizeCpf(searchParams.get('cpf'))

  if (digits.length !== 11) {
    return NextResponse.json(
      { success: false, message: 'Informe um CPF v\u00e1lido.' },
      { status: 400 }
    )
  }

  const aluno = await buscarAlunoPorCpf(digits)
  if (!aluno) {
    return NextResponse.json(
      { success: false, message: 'CPF n\u00e3o encontrado.' },
      { status: 404 }
    )
  }

  const certificado = await buscarCertificadoPorCpf(aluno.cpf)
  const cpfMascarado = `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`

  // Diagnostico temporario: mostra o ambiente e o que a consulta retornou.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  let host = ''
  try {
    host = supabaseUrl ? new URL(supabaseUrl).host : ''
  } catch {
    host = supabaseUrl
  }

  return NextResponse.json({
    _debug: {
      probe: 'probe-de2edc3',
      supabaseHost: host,
      certificadoEncontrado: certificado,
      alunoEncontrado: {
        id: aluno.id,
        nome: aluno.nome,
        matricula: aluno.matricula,
        curso: aluno.curso,
      },
    },
    success: true,
    aluno: {
      nome: aluno.nome,
      cpf_mascarado: cpfMascarado,
      data_nascimento: aluno.data_nascimento ?? '',
    },
    documentacoes: [
      {
        id: certificado?.codigo ?? aluno.matricula ?? aluno.id,
        curso_formacao: aluno.curso ?? 'Documenta\u00e7\u00e3o',
        publicacao: publicacaoDoDiploma(aluno, certificado),
        ano: (brDate(aluno.data_conclusao) || brDate(certificado?.data_emissao)).slice(-4),
        url: certificado
          ? `/validar/${encodeURIComponent(certificado.codigo)}`
          : `/validar/${digits}`,
      },
    ],
    progresso: progressoDoDiploma(aluno, certificado),
  })
}
