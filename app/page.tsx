'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'

export default function Home() {
  const [cpf, setCpf] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const supabase = createClient()
      const cpfNumerico = cpf.replace(/\D/g, '')

      const { data, error: dbError } = await supabase
        .from('alunos')
        .select('*')
        .eq('cpf', cpfNumerico)
        .single()

      if (dbError || !data) {
        setError('Aluno não encontrado')
        setLoading(false)
        return
      }

      window.location.href = `/resultado?id=${data.id}`
    } catch {
      setError('Erro ao consultar')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 w-full max-w-md">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-orange-600 font-bold text-xl">A</span>
          <h1 className="text-2xl font-bold text-gray-900">Anhanguera</h1>
        </div>

        <h2 className="text-gray-900 text-lg font-semibold mb-2">Portal do Aluno</h2>
        <p className="text-gray-600 text-sm mb-6">
          Informe seu CPF para consultar suas documentações.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="admin-label">CPF</label>
            <input
              type="text"
              maxLength={14}
              placeholder="000.000.000-00"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              className="admin-input"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-50"
          >
            {loading ? 'Consultando...' : 'Consultar CPF'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-500">
          Anhanguera - Portal do Aluno
        </p>
      </div>
    </div>
  )
}