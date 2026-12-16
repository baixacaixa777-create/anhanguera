import { NextResponse } from 'next/server'
import { buscarCertificado } from '@/lib/portal-data'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function GET(
  _request: Request,
  { params }: { params: { codigo: string } }
) {
  const codigo = decodeURIComponent(params.codigo || '').trim()
  const certificado = await buscarCertificado(codigo)

  if (!certificado) {
    return NextResponse.json({
      success: false,
      message: 'C\u00f3digo de valida\u00e7\u00e3o n\u00e3o encontrado!',
    })
  }

  return NextResponse.json({
    success: true,
    message: 'C\u00f3digo de valida\u00e7\u00e3o encontrado com sucesso!',
    redirect_url: `/validar/${encodeURIComponent(certificado.codigo)}`,
    documento: {
      codigo_validacao: certificado.codigo,
      nome_aluno: certificado.nome_aluno,
      status: certificado.status,
    },
  })
}
