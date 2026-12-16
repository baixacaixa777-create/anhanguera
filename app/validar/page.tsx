import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

interface Certificado {
  codigo: string
  nome_aluno: string
  cpf: string
  curso: string
  data_emissao: string
  status: string
}

export default async function ValidarPage({
  searchParams,
}: {
  searchParams: { cert?: string }
}) {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )

  const codigo = searchParams.cert
  let certificado: Certificado | null = null
  let erro = false

  if (codigo) {
    const { data, error } = await supabase
      .from('certificados')
      .select('*')
      .eq('codigo', codigo)
      .single()

    if (error || !data) {
      erro = true
    } else {
      certificado = data
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white border-b border-gray-200 px-6 py-4 mb-8">
          <div className="flex items-center gap-3">
            <span className="text-orange-600 font-bold text-xl">A</span>
            <h1 className="text-2xl font-bold text-gray-900">Anhanguera</h1>
          </div>
          <p className="text-sm text-gray-600 mt-1">Validador de Certificado Digital</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Validar certificado</h2>
          <form
            action={`/validar`}
            method="GET"
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              name="cert"
              placeholder="Digite o código do certificado"
              defaultValue={codigo || ''}
              className="admin-input flex-1"
            />
            <button type="submit" className="btn-primary whitespace-nowrap">
              Validar
            </button>
          </form>
        </div>

        {codigo && (
          <div className={`validador-card ${erro ? 'invalido' : 'valido'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Certificado {erro ? 'Inválido' : 'Válido'}
              </h2>
              <span className={`chip ${erro ? 'chip-invalido' : 'chip-valido'}`}>
                {erro ? 'INVÁLIDO' : 'VÁLIDO'}
              </span>
            </div>

            {erro || !certificado ? (
              <p className="text-gray-700">
                Não foi encontrado um certificado com este código.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase mb-1">Aluno</p>
                    <p className="text-gray-900 font-semibold">{certificado.nome_aluno}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase mb-1">CPF</p>
                    <p className="text-gray-900 font-semibold">{certificado.cpf}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase mb-1">Curso</p>
                    <p className="text-gray-900 font-semibold">{certificado.curso}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase mb-1">Código</p>
                    <p className="text-gray-900 font-semibold text-sm">{certificado.codigo}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase mb-1">Emissão</p>
                    <p className="text-gray-900 font-semibold">
                      {new Date(certificado.data_emissao).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase mb-1">Status</p>
                    <p className={`font-semibold ${certificado.status === 'valido' ? 'text-green-700' : 'text-red-600'}`}>
                      {certificado.status === 'valido' ? 'VÁLIDO' : 'INVÁLIDO'}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 mb-6">
                  <h3 className="text-sm font-bold text-gray-800 uppercase mb-3 tracking-wider">
                    Dados do Aluno
                  </h3>
                  <div className="flex flex-col md:flex-row gap-4 items-start">
                    <div className="flex-shrink-0">
                      <img
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(certificado.nome_aluno)}&background=1f6fe5&color=fff&size=200`}
                        alt="Foto do aluno"
                        className="w-24 h-32 object-cover border-2 border-anhanguera-orange bg-gray-200 rounded-md"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-base font-bold text-gray-900">
                        {certificado.nome_aluno}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">CPF:</span> {certificado.cpf}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Curso:</span> {certificado.curso}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Código:</span> {certificado.codigo}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 sm:gap-4">
                  <a href="#" className="flex-1 sm:flex-none btn-primary text-center sm:w-auto">
                    📄 Baixar Diploma (PDF)
                  </a>
                  <a href="#" className="flex-1 sm:flex-none bg-gray-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-700 transition-colors text-center sm:w-auto">
                    📊 Baixar Histórico (XLS)
                  </a>
                </div>

                <div className="mt-6 flex justify-center">
                  <a
                    href={process.env.NEXT_PUBLIC_DOMAIN || '/'}
                    className="text-sm text-anhanguera-blue hover:underline"
                  >
                    Voltar ao portal
                  </a>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}