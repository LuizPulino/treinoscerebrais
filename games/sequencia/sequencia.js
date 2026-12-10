/*
  Sequência de Luzes — lógica do jogo.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, semTempo, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal }

  O jogo só cuida de si: a moldura (js/telas/jogo.js) cuida de instruções,
  pausa, salvar o resultado e celebrar.
*/

import { criarAjuste } from '../../js/core/difficulty.js';
import { erroCancelado } from '../../js/core/relogio.js';
import { NOTAS, tocarNota, tocarAcerto, tocarErro } from '../../js/core/som.js';

// O que cada nível significa: tamanho da sequência, grade (3x3 ou 4x4) e ritmo
const NIVEIS = {
  1: { tamanho: 2, grade: 3, ritmoMs: 1000 },
  2: { tamanho: 3, grade: 3, ritmoMs: 1000 },
  3: { tamanho: 4, grade: 3, ritmoMs: 950 },
  4: { tamanho: 4, grade: 4, ritmoMs: 900 },
  5: { tamanho: 5, grade: 4, ritmoMs: 850 },
  6: { tamanho: 5, grade: 4, ritmoMs: 750 },
  7: { tamanho: 6, grade: 4, ritmoMs: 750 },
  8: { tamanho: 7, grade: 4, ritmoMs: 700 },
  9: { tamanho: 8, grade: 4, ritmoMs: 650 },
  10: { tamanho: 9, grade: 4, ritmoMs: 600 },
};

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="img/simbolos.svg#${nome}"/></svg>`;

export async function iniciar(area, { nivel, semTempo, som, relogio, rodadas = 8 }) {
  area.innerHTML = `
    <div class="seq">
      <p class="seq-rodada" id="seq-rodada"></p>
      <p class="seq-status" id="seq-status" aria-live="polite"></p>
      <div class="seq-tempo" id="seq-tempo" ${semTempo ? 'hidden' : ''}><span></span></div>
      <div class="seq-grade" id="seq-grade"></div>
      <p class="seq-retorno" id="seq-retorno" aria-live="assertive"></p>
    </div>`;

  const el = {
    rodada: area.querySelector('#seq-rodada'),
    status: area.querySelector('#seq-status'),
    tempo: area.querySelector('#seq-tempo'),
    barra: area.querySelector('#seq-tempo span'),
    grade: area.querySelector('#seq-grade'),
    retorno: area.querySelector('#seq-retorno'),
  };

  const ajuste = criarAjuste(nivel);
  // No modo sem cronômetro, as luzes também passam um pouco mais devagar
  const fatorRitmo = semTempo ? 1.3 : 1;
  let gradeAtual = 0;
  let acertos = 0;
  let erros = 0;
  const tempos = [];

  for (let rodada = 1; rodada <= rodadas; rodada++) {
    const params = NIVEIS[Math.floor(ajuste.nivel)];

    if (params.grade !== gradeAtual) {
      montarGrade(el.grade, params.grade);
      gradeAtual = params.grade;
    }
    const celulas = [...el.grade.children];

    el.rodada.textContent = `Sequência ${rodada} de ${rodadas}`;
    el.status.textContent = 'Observe…';
    el.retorno.innerHTML = '';
    el.tempo.classList.remove('ativo');
    el.barra.style.transform = 'scaleX(1)';
    bloquear(el.grade, true);

    // Mostra a sequência
    const sequencia = sortear(celulas.length, params.tamanho);
    await relogio.esperar(700);
    for (const i of sequencia) {
      const duracao = params.ritmoMs * 0.6 * fatorRitmo;
      celulas[i].classList.add('acesa');
      if (som) tocarNota(NOTAS[i], duracao);
      await relogio.esperar(duracao);
      celulas[i].classList.remove('acesa');
      await relogio.esperar(params.ritmoMs * 0.4 * fatorRitmo);
    }

    // Vez da pessoa
    el.status.textContent = 'Sua vez! Toque na mesma ordem.';
    bloquear(el.grade, false);
    const limiteMs = semTempo ? null : 3000 + params.tamanho * 1500;
    const resposta = await aguardarResposta({ el, sequencia, relogio, som, limiteMs });
    bloquear(el.grade, true);

    // Retorno: sempre ícone + texto + cor (nunca só cor)
    if (resposta.acertou) {
      acertos += 1;
      tempos.push(resposta.tempoMs);
      el.retorno.className = 'seq-retorno acerto';
      el.retorno.innerHTML = `${ICONE('check_circle-fill')} Isso!`;
      if (som) tocarAcerto();
    } else {
      erros += 1;
      el.retorno.className = 'seq-retorno erro';
      const motivo = resposta.motivo === 'tempo' ? 'O tempo acabou.' : 'A ordem era outra.';
      el.retorno.innerHTML = `${ICONE('cancel-fill')} Quase! ${motivo}`;
      if (som) tocarErro();
      // Mostra a sequência certa de novo, devagar, para a pessoa ver
      await relogio.esperar(500);
      for (const i of sequencia) {
        celulas[i].classList.add('certa');
        await relogio.esperar(450);
        celulas[i].classList.remove('certa');
        await relogio.esperar(150);
      }
    }
    ajuste.registrar(resposta.acertou);
    el.status.textContent = '';
    await relogio.esperar(1300);
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((soma, t) => soma + t, 0) / tempos.length)
    : null;

  return { acertos, erros, tempoMedioMs, nivelFinal: ajuste.nivel };
}

function montarGrade(grade, lado) {
  grade.style.setProperty('--colunas', lado);
  grade.innerHTML = Array.from({ length: lado * lado }, (_, i) =>
    `<button type="button" class="seq-celula" data-i="${i}" aria-label="Quadrado ${i + 1}"></button>`
  ).join('');
}

function bloquear(grade, bloqueada) {
  grade.classList.toggle('bloqueada', bloqueada);
  for (const botao of grade.children) botao.setAttribute('aria-disabled', bloqueada);
}

// Sorteia `quantos` quadrados diferentes, em ordem aleatória
function sortear(total, quantos) {
  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, quantos);
}

/*
  Espera a pessoa repetir a sequência. Termina no primeiro erro, ao completar
  ou quando o tempo acaba.

  Toque pensado para quem tem tremor ou pouca coordenação:
  - conta no instante em que o dedo ENCOSTA (pointerdown), sem exigir
    que ele solte parado no mesmo lugar (o 'click' exige);
  - um segundo toque no MESMO quadrado logo em seguida é ignorado:
    a sequência nunca repete o mesmo quadrado duas vezes seguidas,
    então isso só pode ser um toque duplo sem querer.
  - teclado (Tab + Enter/Espaço) continua funcionando pelo 'click'.
*/
function aguardarResposta({ el, sequencia, relogio, som, limiteMs }) {
  return new Promise((resolver, rejeitar) => {
    const inicio = relogio.agora();
    let posicao = 0;
    let ultimoTocado = null;
    let terminou = false;

    function terminar(resultado) {
      if (terminou) return;
      terminou = true;
      el.grade.removeEventListener('pointerdown', aoEncostar);
      el.grade.removeEventListener('click', aoClicarTeclado);
      relogio.sinal.removeEventListener('abort', aoCancelar);
      el.tempo.classList.remove('ativo');
      resolver({ ...resultado, tempoMs: Math.round(relogio.agora() - inicio) });
    }

    function aoEncostar(evento) {
      // Só o dedo principal (ignora um segundo dedo encostando junto)
      if (!evento.isPrimary) return;
      evento.preventDefault();
      aoTocar(evento.target.closest('.seq-celula'));
    }

    function aoClicarTeclado(evento) {
      // evento.detail === 0: clique gerado pelo teclado (os do dedo já contaram no pointerdown)
      if (evento.detail !== 0) return;
      aoTocar(evento.target.closest('.seq-celula'));
    }

    function aoTocar(botao) {
      if (!botao || relogio.pausado || terminou) return;
      const i = Number(botao.dataset.i);
      if (i === ultimoTocado) return; // toque repetido sem querer
      ultimoTocado = i;

      botao.classList.add('tocada');
      setTimeout(() => botao.classList.remove('tocada'), 220);
      if (som) tocarNota(NOTAS[i], 150);

      if (i !== sequencia[posicao]) {
        terminar({ acertou: false, motivo: 'ordem' });
        return;
      }
      posicao += 1;
      if (posicao === sequencia.length) terminar({ acertou: true });
    }

    function aoCancelar() {
      if (terminou) return;
      terminou = true;
      el.grade.removeEventListener('pointerdown', aoEncostar);
      el.grade.removeEventListener('click', aoClicarTeclado);
      rejeitar(erroCancelado());
    }

    el.grade.addEventListener('pointerdown', aoEncostar);
    el.grade.addEventListener('click', aoClicarTeclado);
    relogio.sinal.addEventListener('abort', aoCancelar);

    // Tempo limite (não existe no modo sem cronômetro)
    if (limiteMs) {
      el.tempo.classList.add('ativo');
      const atualizarBarra = () => {
        if (terminou) return;
        const restante = Math.max(0, 1 - (relogio.agora() - inicio) / limiteMs);
        el.barra.style.transform = `scaleX(${restante})`;
        requestAnimationFrame(atualizarBarra);
      };
      requestAnimationFrame(atualizarBarra);
      relogio.esperar(limiteMs)
        .then(() => terminar({ acertou: false, motivo: 'tempo' }))
        .catch(() => {});
    }
  });
}
