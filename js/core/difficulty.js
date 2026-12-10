/*
  Dificuldade adaptativa (dev/plano-jogos.md, seção 2.4).

  - Níveis de 1 a 10, com meios passos (ex.: 3.5).
  - 2 acertos seguidos sobem meio passo; 1 erro desce meio passo.
    Assim a pessoa acerta cerca de 70% das vezes: desafiador sem frustrar.
  - Cada jogo decide o que cada nível significa (ex.: tamanho da sequência).
    Para isso, usa a parte inteira: Math.floor(nivel).
*/

export const NIVEL_MIN = 1;
export const NIVEL_MAX = 10;

const limitar = (n) => Math.min(NIVEL_MAX, Math.max(NIVEL_MIN, n));

// Começa um passo abaixo do nível salvo, como aquecimento.
export function nivelInicial(nivelSalvo) {
  if (typeof nivelSalvo !== 'number') return NIVEL_MIN;
  return limitar(nivelSalvo - 1);
}

export function criarAjuste(nivel) {
  let atual = limitar(nivel);
  let acertosSeguidos = 0;

  return {
    get nivel() {
      return atual;
    },
    registrar(acertou) {
      if (acertou) {
        acertosSeguidos += 1;
        if (acertosSeguidos >= 2) {
          atual = limitar(atual + 0.5);
          acertosSeguidos = 0;
        }
      } else {
        atual = limitar(atual - 0.5);
        acertosSeguidos = 0;
      }
      return atual;
    },
  };
}
