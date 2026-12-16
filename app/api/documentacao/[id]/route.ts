import { NextResponse } from 'next/server'
import {
  documentacaoDoAluno,
  historicoDoDiploma,
  hojeSaoPaulo,
  resolverDocumentacao,
} from '@/lib/portal-data'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const resolvido = await resolverDocumentacao(decodeURIComponent(params.id || ''))
  if (!resolvido) {
    return NextResponse.json(
      { success: false, message: 'Documenta\u00e7\u00e3o n\u00e3o encontrada.' },
      { status: 404 }
    )
  }

  const payload = documentacaoDoAluno(resolvido.aluno, resolvido.certificado)

  return NextResponse.json({
    success: true,
    hoje: hojeSaoPaulo(),
    aluno: payload.aluno,
    documentacao: payload.documentacao,
    historico: historicoDoDiploma(resolvido.aluno, resolvido.certificado),
  })
}
