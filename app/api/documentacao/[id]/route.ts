import { NextResponse } from 'next/server'
import {
  buscarAlunoPorId,
  buscarCertificadoPorCpf,
  documentacaoDoAluno,
} from '@/lib/portal-data'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const aluno = await buscarAlunoPorId(decodeURIComponent(params.id || ''))
  if (!aluno) {
    return NextResponse.json(
      { success: false, message: 'Documenta\u00e7\u00e3o n\u00e3o encontrada.' },
      { status: 404 }
    )
  }

  const certificado = await buscarCertificadoPorCpf(aluno.cpf)
  const payload = documentacaoDoAluno(aluno, certificado)

  return NextResponse.json({
    success: true,
    aluno: payload.aluno,
    documentacao: payload.documentacao,
  })
}
