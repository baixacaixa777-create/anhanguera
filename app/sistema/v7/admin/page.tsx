'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'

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

export default function AdminPage() {
  const supabase = createClient()
  const [alunos, setAlunos] = useState<Aluno[]>([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    nome: '', cpf: '', data_nascimento: '', idade: '', nome_mae: '',
    sexo: '', matricula: '', curso: '', data_inicio: '',
    data_conclusao: '', carga_horaria: '', unidade: '', foto_url: ''
  })
  const [foto, setFoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [message, setMessage] = useState({ text: '', type: 'success' })

  useEffect(() => {
    carregarAlunos()
  }, [])

  async function carregarAlunos() {
    setLoading(true)
    const { data, error } = await supabase
      .from('alunos')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setAlunos(data)
    }
    setLoading(false)
  }

  async function uploadFoto(file: File) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `fotos-alunos/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('fotos-alunos')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    const { data: urlData } = supabase.storage
      .from('fotos-alunos')
      .getPublicUrl(filePath)

    return urlData.publicUrl
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      let fotoUrl = form.foto_url

      if (foto) {
        fotoUrl = await uploadFoto(foto)
      }

      const { error } = await supabase
        .from('alunos')
        .insert([{ ...form, foto_url: fotoUrl }])

      if (error) throw error

      setMessage({ text: 'Aluno cadastrado com sucesso!', type: 'success' })
      setForm({
        nome: '', cpf: '', data_nascimento: '', idade: '', nome_mae: '',
        sexo: '', matricula: '', curso: '', data_inicio: '',
        data_conclusao: '', carga_horaria: '', unidade: '', foto_url: ''
      })
      setFoto(null)
      setPreview(null)
      carregarAlunos()
    } catch (err: any) {
      setMessage({ text: err.message || 'Erro ao cadastrar aluno', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  async function deletarAluno(id: string) {
    if (!confirm('Tem certeza que deseja excluir este aluno?')) return

    const { error } = await supabase.from('alunos').delete().eq('id', id)
    if (!error) {
      carregarAlunos()
      setMessage({ text: 'Aluno excluído com sucesso!', type: 'success' })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white border-b border-gray-200 px-6 py-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                🔐 Sistema Administrativo v7
              </h1>
              <p className="text-gray-500 text-sm">Portal do Aluno - Gestão de Cadastros</p>
            </div>
            <a href="/" className="btn-outline text-sm">Voltar ao portal</a>
          </div>
        </div>

        {message.text && (
          <div className={`mb-6 p-4 rounded-lg text-sm ${
            message.type === 'success'
              ? 'bg-green-100 border border-green-200 text-green-700'
              : 'bg-red-100 border border-red-200 text-red-700'
          }`}>
            {message.text}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Cadastrar Novo Aluno</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="admin-label">Nome completo</label>
                <input type="text" required
                  value={form.nome}
                  onChange={(e) => setForm({...form, nome: e.target.value})}
                  className="admin-input" placeholder="GUILHERME PAES BADAN"/>
              </div>
              <div>
                <label className="admin-label">CPF</label>
                <input type="text" maxLength={14} required
                  value={form.cpf}
                  onChange={(e) => setForm({...form, cpf: e.target.value})}
                  className="admin-input" placeholder="000.000.000-00"/>
              </div>
              <div>
                <label className="admin-label">Matrícula</label>
                <input type="text" required
                  value={form.matricula}
                  onChange={(e) => setForm({...form, matricula: e.target.value})}
                  className="admin-input" placeholder="2022763927"/>
              </div>
              <div>
                <label className="admin-label">Data de nascimento</label>
                <input type="date" required
                  value={form.data_nascimento}
                  onChange={(e) => setForm({...form, data_nascimento: e.target.value})}
                  className="admin-input"/>
              </div>
              <div>
                <label className="admin-label">Idade</label>
                <input type="text" required
                  value={form.idade}
                  onChange={(e) => setForm({...form, idade: e.target.value})}
                  className="admin-input" placeholder="39 anos"/>
              </div>
              <div>
                <label className="admin-label">Nome da mãe</label>
                <input type="text" required
                  value={form.nome_mae}
                  onChange={(e) => setForm({...form, nome_mae: e.target.value})}
                  className="admin-input" placeholder="MARCIA RODRIGUES PAES BADAN"/>
              </div>
              <div>
                <label className="admin-label">Sexo</label>
                <select required
                  value={form.sexo}
                  onChange={(e) => setForm({...form, sexo: e.target.value})}
                  className="admin-input">
                  <option value="">Selecione</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Feminino">Feminino</option>
                </select>
              </div>
              <div>
                <label className="admin-label">Curso</label>
                <input type="text" required
                  value={form.curso}
                  onChange={(e) => setForm({...form, curso: e.target.value})}
                  className="admin-input" placeholder="ENGENHARIA ELÉTRICA"/>
              </div>
              <div>
                <label className="admin-label">Início do curso</label>
                <input type="date" required
                  value={form.data_inicio}
                  onChange={(e) => setForm({...form, data_inicio: e.target.value})}
                  className="admin-input"/>
              </div>
              <div>
                <label className="admin-label">Conclusão prevista</label>
                <input type="date" required
                  value={form.data_conclusao}
                  onChange={(e) => setForm({...form, data_conclusao: e.target.value})}
                  className="admin-input"/>
              </div>
              <div>
                <label className="admin-label">Carga horária</label>
                <input type="text" required
                  value={form.carga_horaria}
                  onChange={(e) => setForm({...form, carga_horaria: e.target.value})}
                  className="admin-input" placeholder="3.600 horas"/>
              </div>
              <div>
                <label className="admin-label">Unidade</label>
                <input type="text" required
                  value={form.unidade}
                  onChange={(e) => setForm({...form, unidade: e.target.value})}
                  className="admin-input" placeholder="Anhanguera – Taquaral / Campinas – SP"/>
              </div>
              <div>
                <label className="admin-label">URL da foto 3x4</label>
                <input type="text"
                  value={form.foto_url}
                  onChange={(e) => setForm({...form, foto_url: e.target.value})}
                  className="admin-input" placeholder="https://..."/>
              </div>
              <div className="md:col-span-3 lg:col-span-3">
                <label className="admin-label">Enviar foto 3x4 (arquivo)</label>
                <input type="file" accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setFoto(e.target.files[0]);
                      const reader = new FileReader();
                      reader.onloadend = () => setPreview(reader.result as string);
                      reader.readAsDataURL(e.target.files[0]);
                    }
                  }}
                  className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-anhanguera-blue file:text-white hover:file:bg-blue-600 cursor-pointer"/>
                {preview && (
                  <img src={preview} alt="Preview" className="mt-2 w-24 h-32 object-cover border-2 border-anhanguera-orange rounded-md"/>
                )}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full md:w-auto disabled:opacity-50">
              {loading ? 'Cadastrando...' : 'Cadastrar Aluno'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Alunos Cadastrados</h2>
          {loading ? (
            <p className="text-gray-500">Carregando...</p>
          ) : alunos.length === 0 ? (
            <p className="text-gray-500">Nenhum aluno cadastrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 font-medium text-gray-600">Foto</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Nome</th>
                    <th className="px-4 py-3 font-medium text-gray-600">CPF</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Curso</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Matrícula</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {alunos.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <img src={a.foto_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(a.nome)}&background=1f6fe5&color=fff&size=100`}
                          alt="Foto" className="w-12 h-16 object-cover border border-gray-300 rounded-md"/>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">{a.nome}</td>
                      <td className="px-4 py-3 text-gray-600">{a.cpf}</td>
                      <td className="px-4 py-3 text-gray-600 capitalize">{a.curso}</td>
                      <td className="px-4 py-3 text-gray-600">{a.matricula}</td>
                      <td className="px-4 py-3">
                        <span className="status-badge badge-aprovado">Aprovado</span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => deletarAluno(a.id)}
                          className="text-red-600 text-sm font-medium hover:underline">
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}