import { NextResponse } from 'next/server'
import { buscarCertificado } from '@/lib/portal-data'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const codigo = String(searchParams.get('cert') ?? '').trim()

  if (!codigo) {
    return NextResponse.json(
      { success: false, message: 'Informe o c\u00f3digo do certificado.' },
      { status: 400 }
    )
  }

  const certificado = await buscarCertificado(codigo)
  if (!certificado) {
    return NextResponse.json(
      { success: false, message: 'Certificado n\u00e3o encontrado.' },
      { status: 404 }
    )
  }

  return NextResponse.json({
    success: true,
    data: {
      codigo: certificado.codigo,
      nome_aluno: certificado.nome_aluno,
      cpf: certificado.cpf,
      curso: certificado.curso,
      data_emissao: certificado.data_emissao ?? null,
      status: certificado.status,
    },
  })
}
