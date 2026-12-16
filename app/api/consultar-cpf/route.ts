import { NextResponse } from 'next/server'
import { buscarAlunoPorCpf, normalizeCpf } from '@/lib/portal-data'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function POST(request: Request) {
  let cpf = ''
  try {
    const body = await request.json()
    cpf = body?.cpf ?? ''
  } catch {
    cpf = ''
  }

  const digits = normalizeCpf(cpf)
  if (digits.length !== 11) {
    return NextResponse.json({ success: false, message: 'Informe um CPF v\u00e1lido.' })
  }

  const aluno = await buscarAlunoPorCpf(digits)
  if (!aluno) {
    return NextResponse.json({
      success: false,
      message: 'CPF n\u00e3o encontrado. Verifique os dados e tente novamente.',
    })
  }

  return NextResponse.json({
    success: true,
    redirect_url: `/selecao?cpf=${digits}`,
  })
}
