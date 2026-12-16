import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'

interface Aluno {
  id: string
  nome: string
  cpf: string
  data_nascimento: string
  idade: string
  nome_mae: string
  sexo: string
  matricula: string
  curso: string
  data_inicio: string
  data_conclusao: string
  carga_horaria: string
  unidade: string
  foto_url?: string | null
}

export default async function ResultadoPage({
  searchParams,
}: {
  searchParams: { id?: string }
}) {
  const id = searchParams.id

  if (!id) {
    notFound()
  }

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

  const { data, error } = await supabase
    .from('alunos')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) {
    notFound()
  }

  const aluno: Aluno = data

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="text-orange-600 font-bold text-xl">A</span>
          <h1 className="text-2xl font-bold text-gray-900">Anhanguera</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto py-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Portal do Aluno</h2>
          <p className="text-gray-600 text-sm">
            Documentações encontradas para seu CPF. Selecione a opção desejada para continuar.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-shrink-0">
              <img
                src={aluno.foto_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(aluno.nome)}&background=1f6fe5&color=fff&size=300`}
                alt="Foto do aluno"
                className="w-32 h-40 object-cover border-2 border-anhanguera-orange bg-gray-200 rounded-md"
              />
            </div>

            <div className="flex-1 space-y-2">
              <p className="text-lg font-bold text-gray-900">{aluno.nome}</p>
              <p className="text-sm text-gray-600"><strong>CPF:</strong> {aluno.cpf}</p>
              {aluno.data_nascimento && (
                <p className="text-sm text-gray-600"><strong>Nascimento:</strong> {aluno.data_nascimento}</p>
              )}
            </div>
          </div>
        </div>

        <div id="documentacoes" className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        </div>

        <div className="aluno-card">
          <div className="foto-3x4">
            <img
              src={aluno.foto_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(aluno.nome)}&background=1f6fe5&color=fff&size=300`}
              alt="Foto 3x4 do aluno"
              className="w-32 h-40 object-cover border-2 border-anhanguera-orange bg-gray-200 rounded-md"
            />
          </div>

          <div className="flex-1 min-w-[260px] space-y-2">
            <h3 className="text-lg font-bold text-gray-900">{aluno.nome}</h3>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">CPF:</span>
              <span className="text-gray-900">{aluno.cpf}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Matrícula:</span>
              <span className="text-gray-900">{aluno.matricula}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Nascimento:</span>
              <span className="text-gray-900">{aluno.data_nascimento}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Idade:</span>
              <span className="text-gray-900">{aluno.idade}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Mãe:</span>
              <span className="text-gray-900">{aluno.nome_mae}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Sexo:</span>
              <span className="text-gray-900">{aluno.sexo}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Curso:</span>
              <span className="text-gray-900 capitalize">{aluno.curso}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Início:</span>
              <span className="text-gray-900">{aluno.data_inicio}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Conclusão:</span>
              <span className="text-gray-900">{aluno.data_conclusao}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Carga horária:</span>
              <span className="text-gray-900">{aluno.carga_horaria}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Unidade:</span>
              <span className="text-gray-900">{aluno.unidade}</span>
            </div>
          </div>

          <div className="flex-1 min-w-[250px] space-y-4">
            <p className="text-sm font-medium text-gray-600 uppercase tracking-wider mb-2">
              Status acadêmico
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="status-badge badge-aprovado">Aprovado</span>
                <span className="text-sm text-gray-700">TCC</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="status-badge badge-pendente">Pendente</span>
                <span className="text-sm text-gray-700">Emissão do diploma</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="status-badge badge-pendente">Pendente</span>
                <span className="text-sm text-gray-700">Registro no CREA</span>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-gray-600 uppercase tracking-wider mb-1">
                Andamento da documentação
              </p>
              <div className="carometro-barra">
                <div className="carometro-preenchimento" style={{ width: '75%' }}></div>
              </div>
              <p className="text-sm font-bold text-gray-800 mt-1">75% concluído</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}