/*
  Escolha por toque, tolerante a tremor (D20).

  aguardarEscolha(container, relogio) espera a pessoa tocar num botão com
  data-valor dentro de `container` e devolve esse valor (texto).

  - Conta no instante em que o dedo ENCOSTA (pointerdown), sem exigir que
    ele solte parado no mesmo lugar.
  - Ignora um segundo dedo e toques durante a pausa.
  - Teclado (Tab + Enter/Espaço) funciona pelo 'click' com detail === 0.
  - Se o jogo for cancelado, a Promise falha com 'AbortError'.

  O container deve ter touch-action: none no CSS, para o toque não virar
  rolagem nem zoom.
*/

import { erroCancelado } from './relogio.js';

export function aguardarEscolha(container, relogio) {
  return new Promise((resolver, rejeitar) => {
    let terminou = false;

    function limpar() {
      terminou = true;
      container.removeEventListener('pointerdown', aoEncostar);
      container.removeEventListener('click', aoClicarTeclado);
      relogio.sinal.removeEventListener('abort', aoCancelar);
    }

    function escolher(alvo) {
      const botao = alvo && alvo.closest('[data-valor]');
      if (!botao || !container.contains(botao) || relogio.pausado || terminou) return;
      limpar();
      resolver(botao.dataset.valor);
    }

    function aoEncostar(evento) {
      if (!evento.isPrimary) return;
      evento.preventDefault();
      escolher(evento.target);
    }

    function aoClicarTeclado(evento) {
      if (evento.detail !== 0) return;
      escolher(evento.target);
    }

    function aoCancelar() {
      if (terminou) return;
      limpar();
      rejeitar(erroCancelado());
    }

    if (relogio.sinal.aborted) {
      rejeitar(erroCancelado());
      return;
    }
    container.addEventListener('pointerdown', aoEncostar);
    container.addEventListener('click', aoClicarTeclado);
    relogio.sinal.addEventListener('abort', aoCancelar);
  });
}
