(function(){
  let currentData = null;

  function qs(name){
    const p = new URLSearchParams(window.location.search);
    return p.get(name) || '';
  }

  function setText(id, value){
    const el = document.getElementById(id);
    if(el) el.textContent = value || '';
  }

  function addDaysFromBrDate(value, days){
    if(!value || !/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return '';
    const [d,m,y] = value.split('/').map(Number);
    const dt = new Date(y, m-1, d);
    dt.setDate(dt.getDate() + days);
    return dt.toLocaleDateString('pt-BR');
  }

  function showBlockedMessage(){
    alert((currentData && currentData.messages && currentData.messages.blocked) || PA_PORTAL.blockedMessage);
  }

  function attachDownloadHandler(id, url, blocked){
    const el = document.getElementById(id);
    if(!el){ return; }

    el.removeAttribute('download');
    el.removeAttribute('target');
    el.removeAttribute('rel');
    el.setAttribute('href', '#');
    el.setAttribute('role', 'button');

    el.onclick = function(e){
      e.preventDefault();
      if(blocked || !url){
        showBlockedMessage();
        return false;
      }
      window.location.href = url;
      return false;
    };

    if(blocked || !url){
      el.setAttribute('aria-disabled', 'true');
      el.classList.add('is-blocked');
      return;
    }

    el.removeAttribute('aria-disabled');
    el.classList.remove('is-blocked');
    el.setAttribute('data-download-url', url);
  }

  function escapeHistorico(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(m){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m];
    });
  }

  function renderHistorico(historico){
    if(!Array.isArray(historico) || !historico.length) return;
    const tbody = document.querySelector('.pa-portal-resultado .table tbody');
    if(!tbody) return;
    const head = tbody.querySelector('tr');
    const headHtml = head ? head.outerHTML : '<tr><th>Data</th><th>Status</th><th>Descrição</th></tr>';
    tbody.innerHTML = headHtml + historico.map(function(h){
      return '<tr><td>' + escapeHistorico(h.data) + '</td><td>' + escapeHistorico(h.status) + '</td><td>' + escapeHistorico(h.descricao) + '</td></tr>';
    }).join('');
  }

  async function load(){
    let id = qs('documentacao');
    if(!id){
      const parts = window.location.pathname.split('/').filter(Boolean);
      if(parts.length >= 2 && parts[0] === 'validar'){
        id = decodeURIComponent(parts[1]);
      }
    }
    if(!id){
      return;
    }
    try{
      const res = await fetch(PA_PORTAL.restBase + 'documentacao/' + encodeURIComponent(id), { credentials: 'same-origin' });
      const data = await res.json();
      if(!data.success){
        if(data.redirect_url){
          window.location.href = data.redirect_url;
          return;
        }
        alert(data.message || PA_PORTAL.errorMessage);
        return;
      }
      currentData = data;
      setText('nome', data.aluno.nome);
      setText('cpf', data.aluno.cpf);
      setText('nascimento', data.aluno.nascimento);
      setText('rg', data.aluno.rg);
      setText('mae', data.aluno.mae);
      setText('pai', data.aluno.pai);
      setText('naturalidade', data.aluno.naturalidade);
      const cursoPortal = data.documentacao.curso_portal || '';
      const cursoDocumento = data.documentacao.curso_documento || '';
      setText('curso', cursoPortal || cursoDocumento || '');
      setText('instituicao', data.documentacao.instituicao || data.aluno.instituicao || '');
      setText('tipo_formacao', data.documentacao.tipo_formacao);
      setText('tipo_documento', data.documentacao.tipo_documento);
      setText('matricula', data.documentacao.matricula);
      setText('data_inicio', data.documentacao.data_inicio);
      setText('data_conclusao', data.documentacao.data_conclusao);
      setText('data_colacao_grau', data.documentacao.data_colacao_grau);
      setText('numero_registro', data.documentacao.numero_registro);
      setText('status', data.documentacao.status_documentacao);
      setText('ano', data.documentacao.ano);
      setText('publicacao', data.documentacao.publicacao);
      setText('codigoDiploma', data.documentacao.codigo_validacao);

      attachDownloadHandler('linkPDF', data.documentacao.pdf, !!data.documentacao.bloquear_pdf);
      attachDownloadHandler('linkXML', data.documentacao.xml, !!data.documentacao.bloquear_xml);

      const pub = data.documentacao.publicacao;
      setText('dataCriado', addDaysFromBrDate(pub, -1));
      setText('dataEmitido', pub || '');
      setText('dataAtivo', addDaysFromBrDate(pub, 3));
      setText('dataPublicado', addDaysFromBrDate(pub, 5));
      setText('dataConsulta', new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR'));
      renderHistorico(data.historico);
    } catch(e){
      alert(PA_PORTAL.errorMessage);
    }
  }

  async function validateCode(){
    const field = document.getElementById('codigoBusca');
    const msg = document.getElementById('mensagemValidacao');
    const input = ((field && field.value) || '').trim().toUpperCase();

    if(!msg || !field){
      return;
    }

    msg.textContent = '';

    if(!input){
      msg.style.color = '#e74c3c';
      msg.textContent = 'Código de validação não encontrado!';
      return;
    }

    try{
      const res = await fetch(PA_PORTAL.restBase + 'validar/' + encodeURIComponent(input), { credentials: 'same-origin' });
      const data = await res.json();

      if(data && data.success && data.redirect_url){
        const targetUrl = String(data.redirect_url || '').trim();
        const currentUrl = window.location.href.split('#')[0];
        const isCurrentDocument = !!(currentData && currentData.documentacao && data.documento && String(currentData.documentacao.codigo_validacao || '').toUpperCase() === String(data.documento.codigo_validacao || '').toUpperCase());

        msg.style.color = '#2ecc71';
        msg.textContent = data.message || 'Código de validação encontrado com sucesso!';
        field.setAttribute('disabled', 'disabled');
        const btn = document.getElementById('validarCodigoBtn');
        if(btn){ btn.setAttribute('disabled', 'disabled'); }
        if(window.__paPortalRedirectTimer){
          clearTimeout(window.__paPortalRedirectTimer);
        }
        window.__paPortalRedirectTimer = window.setTimeout(function(){
          if(isCurrentDocument || targetUrl === currentUrl){
            window.location.reload();
            return;
          }
          if(targetUrl){
            window.location.assign(targetUrl);
          }
        }, 3000);
        return;
      }

      msg.style.color = '#e74c3c';
      msg.textContent = (data && data.message) ? data.message : 'Código de validação não encontrado!';
    } catch(e){
      msg.style.color = '#e74c3c';
      msg.textContent = 'Código de validação não encontrado!';
    }
  }

  document.addEventListener('DOMContentLoaded', function(){
    load();
    const btn = document.getElementById('validarCodigoBtn');
    if(btn) btn.addEventListener('click', validateCode);
    const input = document.getElementById('codigoBusca');
    if(input) input.addEventListener('keypress', function(e){
      if(e.key === 'Enter'){
        validateCode();
      }
    });
  });
})();