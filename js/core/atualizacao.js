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
        novo.postMessage({ tipo: 'atualizar' });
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

    // Já existe uma versão nova esperando?
    avisarSeEsperando(registro);

    // Uma versão nova pode ser encontrada enquanto o app está aberto
    registro.addEventListener('updatefound', () => {
      const instalando = registro.installing;
      if (!instalando) return;
      instalando.addEventListener('statechange', () => {
        if (instalando.state === 'installed') avisarSeEsperando(registro);
      });
    });

    // Ao voltar para o app (ex.: estava em segundo plano), procura atualização
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) registro.update().catch(() => {});
    });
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
