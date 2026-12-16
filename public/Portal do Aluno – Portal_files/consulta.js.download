(function(){
  function normalizeCpf(value){ return (value || '').replace(/\D/g,''); }
  async function consultar(){
    const campo = document.getElementById('cpf');
    const erro = document.getElementById('erroBox');
    const cpf = normalizeCpf(campo.value);
    campo.style.border = '1px solid #ccc';
    erro.style.display = 'none';
    try{
      const res = await fetch(PA_PORTAL.restBase + 'consultar-cpf', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {
          'Content-Type':'application/json',
          'Accept':'application/json'
        },
        body: JSON.stringify({cpf})
      });
      const raw = await res.text();
      let data;
      try {
        data = JSON.parse(raw);
      } catch (parseError) {
        throw new Error('Resposta inválida do servidor');
      }
      if(data.success && data.redirect_url){
        campo.style.border = '2px solid #2ecc71';
        setTimeout(()=>{ window.location.href = data.redirect_url; }, 400);
        return;
      }
      campo.style.border = '2px solid #e53935';
      erro.textContent = data.message || PA_PORTAL.errorMessage;
      erro.style.display = 'block';
    } catch(e){
      campo.style.border = '2px solid #e53935';
      erro.textContent = PA_PORTAL.errorMessage;
      erro.style.display = 'block';
    }
  }
  function loadQueryState(){
    const params = new URLSearchParams(window.location.search);
    const input = document.getElementById('cpf');
    const erro = document.getElementById('erroBox');
    const cpf = normalizeCpf(params.get('cpf') || '');
    const forceError = params.get('erro_cpf') === '1';
    if(input && cpf){
      input.value = cpf;
    }
    if(forceError && input && erro){
      input.style.border = '2px solid #e53935';
      erro.textContent = PA_PORTAL.errorMessage;
      erro.style.display = 'block';
    }
  }

  document.addEventListener('DOMContentLoaded', function(){
    const btn = document.getElementById('paConsultarBtn');
    const input = document.getElementById('cpf');
    if(btn) btn.addEventListener('click', consultar);
    if(input) input.addEventListener('keypress', function(e){ if(e.key === 'Enter'){ consultar(); }});
    loadQueryState();
    window.consultar = consultar;
  });
})();