(function(){
  function qs(name){
    const p = new URLSearchParams(window.location.search);
    return p.get(name) || '';
  }
  async function load(){
    const cpf = (qs('cpf') || '').replace(/\D/g,'');
    const erro = document.getElementById('selecaoErro');
    const cards = document.getElementById('documentacoes');
    if(!cpf){
      erro.style.display = 'block';
      return;
    }
    try{
      const res = await fetch(PA_PORTAL.restBase + 'documentacoes-por-cpf?cpf=' + encodeURIComponent(cpf));
      const data = await res.json();
      if(!data.success){
        erro.textContent = data.message || PA_PORTAL.errorMessage;
        erro.style.display = 'block';
        return;
      }
      document.getElementById('alunoNome').textContent = data.aluno.nome || '—';
      document.getElementById('alunoCpf').textContent = data.aluno.cpf_mascarado || '—';
      if(data.aluno.data_nascimento){
        document.getElementById('alunoNascimento').textContent = data.aluno.data_nascimento.split('-').reverse().join('/');
        document.getElementById('alunoNascimentoRow').style.display = 'block';
      }
      if(data.progresso){
        const barra = document.querySelector('.pa-portal-selecao .carometro-preenchimento');
        const texto = document.querySelector('.pa-portal-selecao .carometro-texto');
        if(barra) barra.style.width = data.progresso.percentual + '%';
        if(texto) texto.textContent = data.progresso.percentual + '% concluído';
      }
      cards.innerHTML = '';
      data.documentacoes.forEach(function(doc){
        const div = document.createElement('div');
        div.className = 'card';
        const meta = doc.publicacao ? ('Publicação: ' + doc.publicacao) : (doc.ano ? ('Ano: ' + doc.ano) : '');
        div.innerHTML = '<h3>' + escapeHtml(doc.curso_formacao || 'Documentação') + '</h3>' +
          '<div class="meta">' + escapeHtml(meta) + '</div>' +
          '<a class="btn" href="' + escapeAttribute(doc.url) + '">Acessar documento</a>';
        cards.appendChild(div);
      });
    }catch(e){
      erro.textContent = PA_PORTAL.errorMessage;
      erro.style.display = 'block';
    }
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' }[m]));}
  function escapeAttribute(s){return String(s).replace(/"/g,'&quot;');}
  document.addEventListener('DOMContentLoaded', load);
})();