/*
  Recordes de cada jogo (dev/plano-recordes.md, D28).

  Guardados no aparelho, em jogos[id].recordes: os 10 melhores, do 1º ao 10º.
    { valor: 20, desempate: 26, data: '2026-12-20' }

  - valor: pontuação da partida (maior é melhor): luzes, pares, alvos…
  - desempate: usado quando o valor empata (ex.: jogadas no Pares, em que
    menos é melhor). Empate em tudo: a partida mais antiga fica acima.

  Os recordes são só da própria pessoa. Nada sai do aparelho.
*/

import { lerDados, salvarDados } from './storage.js';
import { hojeLocal } from './progresso.js';

export const MAX_RECORDES = 10;

export function lerRecordes(id) {
  return lerDados().jogos?.[id]?.recordes || [];
}

// A partida "a" é melhor que "b"? (empate em tudo: não é melhor)
export function ehMelhor(a, b, config = {}) {
  if (a.valor !== b.valor) return a.valor > b.valor;
  if (a.desempate == null || b.desempate == null || a.desempate === b.desempate) return false;
  return config.menorDesempateEhMelhor ? a.desempate < b.desempate : a.desempate > b.desempate;
}

/*
  Coloca a partida na lista e salva.
  Devolve:
  - anteriores: a lista como estava (para a animação partir dela);
  - partida: a entrada nova;
  - posicao: onde ela ficou (0 = 1º lugar), ou -1 se ficou fora dos 10.
*/
export function registrarRecorde(info, resultado) {
  const partida = {
    valor: resultado.pontos,
    desempate: resultado.desempate ?? null,
    data: hojeLocal(),
  };
  const dados = lerDados();
  dados.jogos = dados.jogos || {};
  const jogo = dados.jogos[info.id] || { nivel: null, historico: [] };
  const anteriores = jogo.recordes || [];

  // Sobe enquanto for melhor que a de cima
  let posicao = anteriores.length;
  while (posicao > 0 && ehMelhor(partida, anteriores[posicao - 1], info.recorde)) posicao -= 1;

  if (posicao >= MAX_RECORDES) {
    return { anteriores, partida, posicao: -1 };
  }

  const nova = [...anteriores];
  nova.splice(posicao, 0, partida);
  jogo.recordes = nova.slice(0, MAX_RECORDES);
  dados.jogos[info.id] = jogo;
  salvarDados(dados);
  return { anteriores, partida, posicao };
}
