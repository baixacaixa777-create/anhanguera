import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

// Diagnostico temporario: mostra APENAS o host do Supabase em uso e o que
// existe nas tabelas. Nunca expoe chaves.
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  let host = ''
  try {
    host = url ? new URL(url).host : ''
  } catch {
    host = `invalida: ${url}`
  }

  const result: Record<string, unknown> = {
    buildMarker: process.env.NEXT_PUBLIC_BUILD_MARKER ?? '(sem marcador)',
    supabaseHost: host,
    hasUrl: Boolean(url),
    hasServiceKey: Boolean(serviceKey),
    hasAnonKey: Boolean(anonKey),
    serviceKeyPrefix: serviceKey.slice(0, 12),
    anonKeyPrefix: anonKey.slice(0, 12),
    urlMatchesEsperado: host === 'qngbzqzthyhlblhprgci.supabase.co',
  }

  const key = serviceKey || anonKey
  if (url && key) {
    try {
      const sb = createClient(url, key, { auth: { persistSession: false } })
      const alunos = await sb.from('alunos').select('nome,cpf,matricula')
      const certs = await sb.from('certificados').select('codigo,cpf,data_emissao')
      result.alunos = alunos.data ?? []
      result.alunosErro = alunos.error?.message ?? null
      result.certificados = certs.data ?? []
      result.certificadosErro = certs.error?.message ?? null
    } catch (err) {
      result.erro = err instanceof Error ? err.message : String(err)
    }
  } else {
    result.erro = 'sem url ou sem chave'
  }

  return NextResponse.json(result)
}
