/*
  Registro do Service Worker, versão do app e aviso de nova versão (D19).

  - aoVersao(versao): chamado com a versão ativa (ex.: '3.0.0'), para mostrar na barra.
  - aoNovaVersao(versao, atualizar): chamado quando uma versão nova já foi baixada
    e está esperando. Chamar atualizar() troca de versão e recarrega a página.

  Navegadores sem Service Worker: o app funciona, só sem offline e sem versão.
*/

export function iniciarAtualizacao({ aoVersao, aoNovaVersao }) {
  if (!('serviceWorker' in navigator)) return;

  let pediuAtualizacao = false;

  // Quando a versão nova assume, recarrega a página (só se a pessoa pediu)
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (pediuAtualizacao) location.reload();
  });

  function avisarSeEsperando(registro) {
    const novo = registro.waiting;
    // Sem controlador = primeira visita: não há versão "antiga" para trocar
    if (!novo || !navigator.serviceWorker.controller) return;
    pedirVersao(novo).then((versao) => {
      aoNovaVersao(versao, () => {
        pediuAtualizacao = true;
        /*
          Usa a versão que está esperando AGORA: se uma ainda mais nova chegou
          depois do aviso, a antiga foi descartada e não responde mais, e o
          botão ficava em "Atualizando…" para sempre (D40).
        */
        (registro.waiting || novo).postMessage({ tipo: 'atualizar' });
        // Se a troca não acontecer em 5 s, recarrega mesmo assim: nunca fica preso
        setTimeout(() => location.reload(), 5000);
      });
    });
  }

  window.addEventListener('load', async () => {
    let registro;
    try {
      registro = await navigator.serviceWorker.register('./sw.js');
    } catch (erro) {
      console.warn('Service Worker não registrado:', erro);
      return;
    }

    // Versão ativa
    const pronto = await navigator.serviceWorker.ready;
    const versao = await pedirVersao(navigator.serviceWorker.controller || pronto.active);
    if (versao) aoVersao(versao);

    // Acompanha uma versão nova até terminar de baixar, e então avisa
    function acompanhar(instalando) {
      if (!instalando) return;
      instalando.addEventListener('statechange', () => {
        if (instalando.state === 'installed') avisarSeEsperando(registro);
      });
    }

    // Já existe uma versão nova esperando?
    avisarSeEsperando(registro);

    // Ao recarregar a página, o navegador procura a versão nova ANTES de o
    // app terminar de carregar: ela pode já estar sendo baixada agora
    acompanhar(registro.installing);

    // Uma versão nova pode ser encontrada enquanto o app está aberto
    registro.addEventListener('updatefound', () => acompanhar(registro.installing));

    // Procura atualização ao voltar para o app (estava em segundo plano) e
    // ao trocar de tela. Trocar de tela pelo "#" não recarrega a página, e o
    // navegador só procura sozinho ao carregar. No máximo uma vez a cada 30 s.
    let ultimaProcura = Date.now();
    const procurar = () => {
      if (Date.now() - ultimaProcura < 30000) return;
      ultimaProcura = Date.now();
      registro.update().catch(() => {});
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) procurar();
    });
    window.addEventListener('hashchange', procurar);
  });
}

// Pergunta a versão a um Service Worker (resposta por um canal de mensagens)
function pedirVersao(sw) {
  return new Promise((resolver) => {
    if (!sw) {
      resolver(null);
      return;
    }
    const canal = new MessageChannel();
    const limite = setTimeout(() => resolver(null), 3000);
    canal.port1.onmessage = (evento) => {
      clearTimeout(limite);
      resolver(evento.data);
    };
    sw.postMessage({ tipo: 'versao' }, [canal.port2]);
  });
}
