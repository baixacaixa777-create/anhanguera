-- ============================================================
-- SETUP COMPLETO - PORTAL DO ALUNO (SUPABASE)
-- Cole este script no SQL Editor do Supabase e clique em RUN
-- ============================================================

-- 1. Tabela alunos
CREATE TABLE IF NOT EXISTS alunos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome TEXT NOT NULL,
    cpf TEXT UNIQUE NOT NULL,
    data_nascimento TEXT,
    idade TEXT,
    nome_mae TEXT,
    sexo TEXT,
    matricula TEXT,
    curso TEXT,
    data_inicio TEXT,
    data_conclusao TEXT,
    carga_horaria TEXT,
    unidade TEXT,
    foto_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabela certificados
CREATE TABLE IF NOT EXISTS certificados (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo TEXT UNIQUE NOT NULL,
    nome_aluno TEXT NOT NULL,
    cpf TEXT NOT NULL,
    curso TEXT NOT NULL,
    data_emissao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status TEXT NOT NULL DEFAULT 'valido' CHECK (status IN ('valido', 'invalido')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Índices para busca rápida
CREATE INDEX IF NOT EXISTS idx_alunos_cpf ON alunos(cpf);
CREATE INDEX IF NOT EXISTS idx_certificados_codigo ON certificados(codigo);

-- 4. Habilitar Row Level Security (RLS)
ALTER TABLE alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificados ENABLE ROW LEVEL SECURITY;

-- 5. Políticas públicas de leitura (permitem o frontend consultar)
CREATE POLICY "Leitura pública alunos" ON alunos
    FOR SELECT TO anon USING (true);

CREATE POLICY "Leitura pública certificados" ON certificados
    FOR SELECT TO anon USING (true);

-- 6. Bucket Storage para fotos 3x4 (público)
INSERT INTO storage.buckets (id, name, public)
VALUES ('fotos-alunos', 'fotos-alunos', true)
ON CONFLICT (id) DO NOTHING;

-- 7. Políticas do Storage
CREATE POLICY "Upload público fotos" ON storage.objects
    FOR INSERT TO public
    WITH CHECK (bucket_id = 'fotos-alunos');

CREATE POLICY "Leitura pública fotos" ON storage.objects
    FOR SELECT TO public
    USING (bucket_id = 'fotos-alunos');

-- 8. Dados de exemplo - Guilherme Paes Badan
INSERT INTO certificados (codigo, nome_aluno, cpf, curso, status)
VALUES (
    'CERT-2026-364870',
    'GUILHERME PAES BADAN',
    '364.870.248-30',
    'ENGENHARIA ELÉTRICA',
    'valido'
)
ON CONFLICT (codigo) DO NOTHING;

-- 9. Exemplo de certificado inválido (para testar)
INSERT INTO certificados (codigo, nome_aluno, cpf, curso, status)
VALUES (
    'CERT-INVALIDO-000',
    'ALUNO INEXISTENTE',
    '000.000.000-00',
    'CURSO INEXISTENTE',
    'invalido'
)
ON CONFLICT (codigo) DO NOTHING;

-- ============================================================
-- COMO USAR:
-- 1. Acesse o painel do Supabase > SQL Editor
-- 2. Cole este script e clique em RUN
-- 3. No arquivo .env.local, preencha:
--    NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
--    NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON
--    SUPABASE_SERVICE_ROLE_KEY=SUA_CHAVE_SERVICE_ROLE
-- 4. Teste o validador: /validar?cert=CERT-2026-364870
-- ============================================================