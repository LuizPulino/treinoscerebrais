/*
  Caminho Alternado — lógica do jogo (inspirado no Teste de Trilhas).

  Números e letras ficam espalhados numa grade (cada alvo ocupa uma célula
  inteira, para o toque ser fácil — D20). A pessoa toca em ordem,
  alternando: 1, A, 2, B, 3, C… Nos níveis iniciais, só números.

  Sem tempo e sem "perder":
  - toque fora da ordem: o jogo diz qual é o próximo (sem som de erro);
  - 2 toques fora da ordem seguidos: o próximo alvo pisca, para ajudar;
  - tocar de novo num alvo já feito é ignorado (tremor).

  Cada partida tem 3 caminhos. Caminho com até 1 toque fora da ordem sobe
  um nível; com 4 ou mais, desce um nível.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, semTempo, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }
    acertos = toques na ordem certa; erros = toques fora da ordem.
*/

import { NIVEL_MIN, NIVEL_MAX } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { tocarNota, tocarAcerto, NOTAS } from '../../js/core/som.js';

// Quantos alvos, se alterna letras e o tamanho da grade, por nível
const NIVEIS = {
  1: { alvos: 6, alternado: false, colunas: 3 },
  2: { alvos: 9, alternado: false, colunas: 3 },
  3: { alvos: 6, alternado: true, colunas: 3 },
  4: { alvos: 8, alternado: true, colunas: 3 },
  5: { alvos: 9, alternado: true, colunas: 3 },
  6: { alvos: 10, alternado: true, colunas: 4 },
  7: { alvos: 12, alternado: true, colunas: 4 },
  8: { alvos: 14, alternado: true, colunas: 4 },
  9: { alvos: 16, alternado: true, colunas: 4 },
  10: { alvos: 16, alternado: true, colunas: 4 },
};

const LETRAS = 'ABCDEFGH';

// A ordem do caminho: só números (1, 2, 3…) ou alternado (1, A, 2, B…)
function montarOrdem(alvos, alternado) {
  if (!alternado) return Array.from({ length: alvos }, (_, i) => String(i + 1));
  return Array.from({ length: alvos }, (_, i) => (i % 2 === 0 ? String(i / 2 + 1) : LETRAS[(i - 1) / 2]));
}

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const limitar = (n) => Math.min(NIVEL_MAX, Math.max(NIVEL_MIN, n));

export async function iniciar(area, { nivel, som, relogio, rodadas = 3 }) {
  area.innerHTML = `
    <div class="cam">
      <p class="cam-rodada" id="cam-rodada"></p>
      <p class="cam-status" id="cam-status" aria-live="polite"></p>
      <div class="cam-grade" id="cam-grade"></div>
    </div>`;

  const el = {
    rodada: area.querySelector('#cam-rodada'),
    status: area.querySelector('#cam-status'),
    grade: area.querySelector('#cam-grade'),
  };

  let nivelAtual = Math.floor(limitar(nivel));
  let acertos = 0;
  let erros = 0;
  const tempos = [];

  for (let rodada = 1; rodada <= rodadas; rodada++) {
    const { alvos, alternado, colunas } = NIVEIS[nivelAtual];
    const ordem = montarOrdem(alvos, alternado);

    // Espalha os alvos pelas células da grade; as que sobram ficam vazias
    const celulas = embaralhar([...ordem, ...Array(colunas * colunas - alvos).fill(null)]);
    el.rodada.textContent = `Caminho ${rodada} de ${rodadas}`;
    el.grade.style.setProperty('--colunas', colunas);
    el.grade.innerHTML = celulas.map((rotulo) => (rotulo === null
      ? '<span class="cam-vazia"></span>'
      : `<button type="button" class="cam-alvo" data-valor="${rotulo}" aria-label="${rotulo}"><span>${rotulo}</span></button>`
    )).join('');
    const botao = (rotulo) => el.grade.querySelector(`[data-valor="${rotulo}"]`);

    const dica = alternado ? 'Comece pelo 1. Depois vem o A.' : 'Comece pelo 1 e siga em ordem.';
    el.status.textContent = dica;

    let passo = 0;
    let errosCaminho = 0;
    let errosSeguidos = 0;
    let inicio = relogio.agora();

    while (passo < ordem.length) {
      const esperado = ordem[passo];
      const tocado = await aguardarEscolha(el.grade, relogio);
      const alvo = botao(tocado);

      // Alvo já feito: ignora (toque repetido por tremor, por exemplo)
      if (alvo.classList.contains('feito')) continue;

      if (tocado === esperado) {
        acertos += 1;
        errosSeguidos = 0;
        tempos.push(Math.round(relogio.agora() - inicio));
        inicio = relogio.agora();

        el.grade.querySelector('.ultimo')?.classList.remove('ultimo');
        el.grade.querySelector('.ajuda')?.classList.remove('ajuda');
        alvo.classList.add('feito', 'ultimo');
        alvo.setAttribute('aria-label', `${tocado}, feito`);
        if (som) tocarNota(NOTAS[Math.min(passo, NOTAS.length - 1)], 150);

        passo += 1;
        const faltam = ordem.length - passo;
        // Quando falta só um, diz qual é: ninguém fica preso sem saber
        if (faltam > 0) el.status.textContent = faltam === 1 ? `Falta 1: o ${ordem[passo]}.` : `Faltam ${faltam}.`;
      } else {
        // Fora da ordem: sem som de erro, só uma orientação gentil
        erros += 1;
        errosCaminho += 1;
        errosSeguidos += 1;
        const anterior = ordem[passo - 1];
        el.status.textContent = anterior
          ? `Depois do ${anterior} vem o ${esperado}.`
          : `Comece pelo ${esperado}.`;
        alvo.classList.remove('fora');
        void alvo.offsetWidth; // reinicia a animação
        alvo.classList.add('fora');
        // Dois seguidos: mostra onde está o próximo
        if (errosSeguidos >= 2) botao(esperado).classList.add('ajuda');
      }
    }

    // Caminho completo: sempre uma conquista
    el.status.textContent = errosCaminho === 0 ? 'Caminho completo, sem nenhum desvio!' : 'Caminho completo!';
    if (som) tocarAcerto();

    if (errosCaminho <= 1) nivelAtual = limitar(nivelAtual + 1);
    else if (errosCaminho >= 4) nivelAtual = limitar(nivelAtual - 1);

    await relogio.esperar(1800);
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((soma, t) => soma + t, 0) / tempos.length)
    : null;

  // Recordes (D28): pontos = alvos tocados na ordem; desempate = toques fora da ordem (menos é melhor)
  return { acertos, erros, tempoMedioMs, nivelFinal: nivelAtual, pontos: acertos, desempate: erros };
}
