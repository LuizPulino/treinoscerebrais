/*
  Card "Instalar no celular" (D33).

  - App já instalado (aberto pelo ícone, em tela cheia): o card não aparece.
  - Chrome/Edge (Android e computador) oferecem um pedido de instalação
    (evento beforeinstallprompt, guardado por um script no <head>): aí
    aparece o botão "Instalar", que abre a janela do próprio navegador.
  - Onde não há esse pedido (iPhone/iPad, alguns navegadores): o card mostra
    o passo a passo daquele aparelho.
*/

const ICONE = (nome) => `<svg class="ic ic-texto" aria-hidden="true"><use href="#${nome}"/></svg>`;

const PASSOS = {
  iphone: [
    'Abra este endereço no <strong>Safari</strong>.',
    `Toque em <strong>Compartilhar</strong> ${ICONE('ios_share')} (o quadrado com uma seta para cima).`,
    `Role a lista e toque em <strong>Adicionar à Tela de Início</strong> ${ICONE('add_box')}.`,
    'Toque em <strong>Adicionar</strong>. O ícone aparece na tela do celular.',
  ],
  android: [
    `Toque no menu do navegador ${ICONE('more_vert')} (os três pontinhos, no alto).`,
    'Toque em <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.',
    'Confirme. O ícone aparece na tela do celular.',
  ],
  computador: [
    'Use o <strong>Chrome</strong> ou o <strong>Edge</strong>.',
    'Clique no ícone de instalar, no fim da barra de endereço, ou no menu do navegador, em <strong>Instalar Treinos Cerebrais</strong>.',
  ],
};

function jaInstalado() {
  return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

function aparelho() {
  const ua = navigator.userAgent;
  // iPad recente se apresenta como Mac, mas tem tela de toque
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iphone';
  if (/Android/.test(ua)) return 'android';
  return 'computador';
}

export function iniciarInstalacao({ avisar }) {
  const card = document.getElementById('instalar');
  const botao = document.getElementById('instalar-botao');
  const passos = document.getElementById('instalar-passos');
  if (!card) return;

  const tipo = aparelho();
  const noCelular = tipo !== 'computador';
  document.getElementById('instalar-titulo').textContent = noCelular ? 'Instalar no celular' : 'Instalar no computador';
  const titulo =tipo === 'iphone' ? 'No iPhone ou iPad:' : tipo === 'android' ? 'No Android:' : 'No computador:';
  passos.innerHTML = `<p class="instalar-titulo">${titulo}</p>`
    + `<ol>${PASSOS[tipo].map((p) => `<li>${p}</li>`).join('')}</ol>`;

  function atualizar() {
    if (jaInstalado()) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    const temPedido = Boolean(window.pedidoDeInstalacao);
    botao.hidden = !temPedido;
    passos.hidden = temPedido;
  }

  botao.addEventListener('click', async () => {
    const pedido = window.pedidoDeInstalacao;
    if (!pedido) return;
    window.pedidoDeInstalacao = null; // o pedido só pode ser usado uma vez
    pedido.prompt();
    try {
      const { outcome } = await pedido.userChoice;
      if (outcome === 'accepted') {
        card.hidden = true;
        avisar(noCelular
          ? 'Pronto! O app está sendo instalado. Procure o ícone na tela do celular.'
          : 'Pronto! O app está sendo instalado. Procure o ícone na área de trabalho ou no menu Iniciar.');
        return;
      }
    } catch {
      // segue para o passo a passo
    }
    atualizar(); // recusou ou deu errado: mostra o passo a passo
  });

  // O pedido pode chegar depois (o script do <head> guarda e este atualiza a tela)
  window.addEventListener('beforeinstallprompt', () => setTimeout(atualizar));
  window.addEventListener('appinstalled', () => { card.hidden = true; });
  matchMedia('(display-mode: standalone)').addEventListener?.('change', atualizar);

  atualizar();
}
