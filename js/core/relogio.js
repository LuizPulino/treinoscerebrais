/*
  Relógio da partida, com pausa e cancelamento.

  Os jogos NÃO usam setTimeout diretamente: usam relogio.esperar(ms).
  Assim, quando a pessoa aperta "Pausar", todas as esperas param juntas,
  e quando sai do jogo (ou aperta voltar), tudo é cancelado.

  - esperar(ms): Promise que termina depois de ms milissegundos de jogo
    (o tempo em pausa não conta). Se o jogo for cancelado, ela falha
    com um erro chamado 'AbortError'.
  - agora(): milissegundos de jogo desde o início (sem contar pausas).
  - sinal: AbortSignal do cancelamento (para quem precisar ouvir).
*/

export function erroCancelado() {
  return new DOMException('Jogo cancelado', 'AbortError');
}

export function criarRelogio(sinal) {
  const inicio = performance.now();
  let pausado = false;
  let inicioPausa = 0;
  let totalPausado = 0;

  function agora() {
    const emPausa = pausado ? performance.now() - inicioPausa : 0;
    return performance.now() - inicio - totalPausado - emPausa;
  }

  function esperar(ms) {
    return new Promise((resolver, rejeitar) => {
      if (sinal.aborted) {
        rejeitar(erroCancelado());
        return;
      }
      const fim = agora() + ms;
      const id = setInterval(() => {
        if (sinal.aborted) {
          clearInterval(id);
          rejeitar(erroCancelado());
        } else if (agora() >= fim) {
          clearInterval(id);
          resolver();
        }
      }, 25);
    });
  }

  return {
    sinal,
    agora,
    esperar,
    get pausado() {
      return pausado;
    },
    pausar() {
      if (pausado) return;
      pausado = true;
      inicioPausa = performance.now();
    },
    continuar() {
      if (!pausado) return;
      totalPausado += performance.now() - inicioPausa;
      pausado = false;
    },
  };
}
