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

  /*
    mostrarPor(ms): espera com precisão de quadro da tela, para exibições
    curtas (60 a 500 ms). O esperar() comum confere o tempo a cada 25 ms,
    o que é impreciso demais para isso. A contagem começa no primeiro quadro
    desenhado depois da chamada. Use logo depois de mudar o que está na tela.
  */
  function mostrarPor(ms) {
    return new Promise((resolver, rejeitar) => {
      if (sinal.aborted) {
        rejeitar(erroCancelado());
        return;
      }
      requestAnimationFrame(() => {
        const inicioExibicao = performance.now();
        const passo = () => {
          if (sinal.aborted) {
            rejeitar(erroCancelado());
          } else if (performance.now() - inicioExibicao >= ms - 8) {
            resolver(); // 8 ms = meio quadro de tolerância (tela de 60 Hz)
          } else {
            requestAnimationFrame(passo);
          }
        };
        requestAnimationFrame(passo);
      });
    });
  }

  return {
    sinal,
    agora,
    esperar,
    mostrarPor,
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
