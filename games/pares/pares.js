/*
  Pares — lógica do jogo (o jogo da memória).

  Cada partida tem 3 tabuleiros. Em cada um:
  - todas as cartas começam viradas para baixo;
  - a pessoa vira duas; iguais ficam abertas, diferentes voltam depois
    de um tempo para olhar;
  - termina quando todos os pares forem encontrados (não há "perder").

  Dificuldade: número de pares (3 a 8). Um tabuleiro com poucas jogadas
  erradas sobe um nível; um com muitas desce um nível.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, semTempo, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }
    acertos = pares encontrados; erros = jogadas com cartas diferentes.
*/

import { NIVEL_MIN, NIVEL_MAX } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { tocarAcerto, tocarNota, NOTAS } from '../../js/core/som.js';

// Pares e colunas por nível (as linhas saem da conta)
const NIVEIS = {
  1: { pares: 3, colunas: 3 },
  2: { pares: 3, colunas: 3 },
  3: { pares: 4, colunas: 4 },
  4: { pares: 4, colunas: 4 },
  5: { pares: 6, colunas: 4 },
  6: { pares: 6, colunas: 4 },
  7: { pares: 6, colunas: 4 },
  8: { pares: 8, colunas: 4 },
  9: { pares: 8, colunas: 4 },
  10: { pares: 8, colunas: 4 },
};

// Figuras coloridas (games/pares/figuras/*.svg, feitas a partir dos Material
// Symbols). Cada uma tem cor E forma próprias: quem não distingue cores
// reconhece pela forma.
const FIGURAS = [
  { arquivo: 'coracao', nome: 'coração' },
  { arquivo: 'estrela', nome: 'estrela' },
  { arquivo: 'sol', nome: 'sol' },
  { arquivo: 'lua', nome: 'lua' },
  { arquivo: 'flor', nome: 'flor' },
  { arquivo: 'carro', nome: 'carro' },
  { arquivo: 'nota', nome: 'nota musical' },
  { arquivo: 'casa', nome: 'casa' },
];

const FIGURA = (arquivo) =>
  `<img class="par-figura" src="games/pares/figuras/${arquivo}.svg" alt="" draggable="false">`;

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const limitar = (n) => Math.min(NIVEL_MAX, Math.max(NIVEL_MIN, n));

export async function iniciar(area, { nivel, semTempo, som, relogio, rodadas = 3 }) {
  area.innerHTML = `
    <div class="par">
      <p class="par-rodada" id="par-rodada"></p>
      <p class="par-status" id="par-status" aria-live="polite"></p>
      <div class="par-grade" id="par-grade"></div>
    </div>`;

  const el = {
    rodada: area.querySelector('#par-rodada'),
    status: area.querySelector('#par-status'),
    grade: area.querySelector('#par-grade'),
  };

  // Tempo para olhar duas cartas diferentes antes de virarem de novo
  const tempoParaOlhar = semTempo ? 2500 : 1500;
  let nivelAtual = Math.floor(limitar(nivel));
  let acertos = 0;
  let erros = 0;
  const tempos = [];

  for (let rodada = 1; rodada <= rodadas; rodada++) {
    const { pares, colunas } = NIVEIS[nivelAtual];
    const figuras = embaralhar(FIGURAS).slice(0, pares);
    const cartas = embaralhar([...figuras, ...figuras]);

    el.rodada.textContent = `Tabuleiro ${rodada} de ${rodadas}`;
    el.grade.style.setProperty('--colunas', colunas);
    el.grade.style.setProperty('--linhas', Math.ceil(cartas.length / colunas));
    el.grade.innerHTML = cartas.map((figura, i) => `
      <button type="button" class="par-carta" data-valor="${i}" aria-label="Carta ${i + 1}, virada para baixo">
        ${FIGURA(figura.arquivo)}
      </button>`).join('');
    const botoes = [...el.grade.children];

    const virar = (i) => {
      botoes[i].classList.add('virada');
      botoes[i].setAttribute('aria-label', `Carta ${i + 1}: ${cartas[i].nome}`);
    };
    const desvirar = (i) => {
      botoes[i].classList.remove('virada');
      botoes[i].setAttribute('aria-label', `Carta ${i + 1}, virada para baixo`);
    };
    const fechada = (i) => !botoes[i].classList.contains('virada') && !botoes[i].classList.contains('achada');

    // Espera um toque numa carta fechada (toques em cartas abertas não contam)
    const escolherCarta = async () => {
      for (;;) {
        const i = Number(await aguardarEscolha(el.grade, relogio));
        if (fechada(i)) return i;
      }
    };

    let encontrados = 0;
    let errosTabuleiro = 0;
    el.status.textContent = `Encontre os ${pares} pares.`;

    while (encontrados < pares) {
      const inicio = relogio.agora();
      const a = await escolherCarta();
      virar(a);
      if (som) tocarNota(NOTAS[4], 150);
      const b = await escolherCarta();
      virar(b);
      tempos.push(Math.round(relogio.agora() - inicio));

      if (cartas[a] === cartas[b]) {
        encontrados += 1;
        acertos += 1;
        botoes[a].classList.add('achada');
        botoes[b].classList.add('achada');
        const faltam = pares - encontrados;
        el.status.textContent = `Par de ${cartas[a].nome}! ` +
          (faltam === 0 ? '' : faltam === 1 ? 'Falta 1.' : `Faltam ${faltam}.`);
        if (som) tocarAcerto();
      } else {
        erros += 1;
        errosTabuleiro += 1;
        el.status.textContent = `${cartas[a].nome[0].toUpperCase() + cartas[a].nome.slice(1)} e ${cartas[b].nome}: não são iguais.`;
        if (som) tocarNota(NOTAS[2], 150); // som neutro: não é um "erro"
        await relogio.esperar(tempoParaOlhar);
        desvirar(a);
        desvirar(b);
        el.status.textContent = `Faltam ${pares - encontrados === 1 ? '1 par' : `${pares - encontrados} pares`}.`;
      }
    }

    // Tabuleiro completo: sempre uma conquista
    const jogadas = pares + errosTabuleiro;
    el.status.textContent = `Tudo encontrado em ${jogadas} jogadas!`;

    // Ajuste do nível: poucas jogadas erradas sobe; muitas desce
    if (errosTabuleiro <= pares) nivelAtual = limitar(nivelAtual + 1);
    else if (errosTabuleiro > pares * 2.5) nivelAtual = limitar(nivelAtual - 1);

    await relogio.esperar(2000);
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((soma, t) => soma + t, 0) / tempos.length)
    : null;

  // Recordes (D28): pontos = pares encontrados; desempate = jogadas (menos é melhor)
  return { acertos, erros, tempoMedioMs, nivelFinal: nivelAtual, pontos: acertos, desempate: acertos + erros };
}
