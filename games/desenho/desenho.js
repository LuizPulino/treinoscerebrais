/*
  Desenho de Luzes — lógica do jogo.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  Nada tem tempo (D23 e D25): a pessoa decide quando as luzes apagam, pode
  ver o desenho de novo, pode corrigir antes de responder e, se errar,
  decide quando seguir.
*/

import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { NOTAS, tocarNota, tocarAcerto, tocarErro } from '../../js/core/som.js';

// O que cada nível significa: quantas luzes e o tamanho da grade
const NIVEIS = {
  1: { luzes: 3, grade: 3 },
  2: { luzes: 4, grade: 3 },
  3: { luzes: 4, grade: 4 },
  4: { luzes: 5, grade: 4 },
  5: { luzes: 6, grade: 4 },
  6: { luzes: 6, grade: 5 },
  7: { luzes: 7, grade: 5 },
  8: { luzes: 8, grade: 5 },
  9: { luzes: 9, grade: 6 },
  10: { luzes: 10, grade: 6 },
};

// Outro toque no mesmo quadrado antes disso é tremor, não vontade de apagar
const TOQUE_REPETIDO_MS = 400;
// O botão novo aparece no lugar do que acabou de ser tocado: espera um pouco
// para um toque duplo sem querer não passar do desenho
const ANTES_DO_BOTAO_MS = 800;

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

export async function iniciar(area, { nivel, som, relogio, rodadas = 8 }) {
  area.innerHTML = `
    <div class="des">
      <p class="des-rodada" id="des-rodada"></p>
      <p class="des-status" id="des-status" aria-live="polite"></p>
      <div class="des-grade" id="des-grade"></div>
      <p class="des-retorno" id="des-retorno" aria-live="assertive"></p>
      <div class="des-acoes" id="des-acoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.des'),
    rodada: area.querySelector('#des-rodada'),
    status: area.querySelector('#des-status'),
    grade: area.querySelector('#des-grade'),
    retorno: area.querySelector('#des-retorno'),
    acoes: area.querySelector('#des-acoes'),
  };

  const ajuste = criarAjuste(nivel);
  let gradeAtual = 0;
  let acertos = 0;
  let erros = 0;
  let pontos = 0;
  let anterior = '';
  const tempos = [];

  for (let rodada = 1; rodada <= rodadas; rodada++) {
    const params = NIVEIS[Math.floor(ajuste.nivel)];
    if (params.grade !== gradeAtual) {
      montarGrade(el.grade, params.grade);
      gradeAtual = params.grade;
    }

    // Nunca o mesmo desenho duas vezes seguidas
    let desenho;
    do {
      desenho = sortear(params.grade ** 2, params.luzes);
    } while (chave(desenho) === anterior);
    anterior = chave(desenho);

    el.rodada.textContent = `Desenho ${rodada} de ${rodadas}`;
    el.retorno.className = 'des-retorno';
    el.retorno.innerHTML = '';

    const marcadas = new Set();
    let vezesVisto = 0;
    let tempoMs = 0;
    let respondeu = false;

    while (!respondeu) {
      await mostrarDesenho(el, desenho, relogio);
      vezesVisto += 1;
      const inicio = relogio.agora();
      respondeu = await responder(el, { desenho, marcadas, relogio, som });
      tempoMs += relogio.agora() - inicio;
    }

    const lembradas = [...marcadas].filter((i) => desenho.has(i)).length;
    const acertou = lembradas === desenho.size;
    mostrarResposta(el.grade, desenho, marcadas);
    el.status.textContent = '';

    if (acertou) {
      acertos += 1;
      pontos += desenho.size;
      tempos.push(tempoMs);
      el.retorno.className = 'des-retorno acerto';
      el.retorno.innerHTML = `${ICONE('check_circle-fill')} Isso!`;
      if (som) tocarAcerto();
      // Quem precisou ver de novo acertou do mesmo jeito, mas o próximo não fica mais difícil
      if (vezesVisto === 1) ajuste.registrar(true);
      el.acoes.innerHTML = '';
      await relogio.esperar(1600);
    } else {
      erros += 1;
      el.retorno.innerHTML = `Quase! Você lembrou de ${lembradas} de ${desenho.size}. O desenho certo está em verde.`;
      if (som) tocarErro();
      ajuste.registrar(false);
      // A pessoa olha o desenho certo o quanto quiser
      el.acoes.innerHTML = '';
      await relogio.esperar(ANTES_DO_BOTAO_MS);
      el.acoes.innerHTML = BOTAO('seguir', 'Continuar');
      await aguardarBotao(el, 'seguir', relogio);
      el.acoes.innerHTML = '';
    }
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((soma, t) => soma + t, 0) / tempos.length)
    : null;

  // pontos: soma das luzes dos desenhos acertados (recordes, D28)
  return { acertos, erros, tempoMedioMs, nivelFinal: ajuste.nivel, pontos, desempate: null };
}

const chave = (desenho) => [...desenho].sort((a, b) => a - b).join(',');

function montarGrade(grade, lado) {
  grade.style.setProperty('--colunas', lado);
  grade.innerHTML = Array.from({ length: lado * lado }, (_, i) =>
    `<button type="button" class="des-celula" data-valor="${i}">${ICONE('check')}</button>`
  ).join('');
}

// Sorteia `quantas` posições diferentes
function sortear(total, quantas) {
  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return new Set(indices.slice(0, quantas));
}

// Deixa acesas só as posições de `acesas`; o leitor de tela lê a linha, a coluna e o estado
function acender(grade, acesas, bloqueada) {
  const lado = Math.sqrt(grade.children.length);
  grade.classList.toggle('bloqueada', bloqueada);
  [...grade.children].forEach((botao, i) => {
    const acesa = acesas.has(i);
    botao.className = `des-celula${acesa ? ' acesa' : ''}`;
    botao.setAttribute('aria-disabled', bloqueada);
    botao.setAttribute('aria-label',
      `Linha ${Math.floor(i / lado) + 1}, coluna ${(i % lado) + 1}: ${acesa ? 'acesa' : 'apagada'}`);
  });
}

// O desenho fica à vista até a pessoa tocar em "Já vi"
async function mostrarDesenho(el, desenho, relogio) {
  el.status.textContent = `Olhe as ${desenho.size} luzes, sem pressa.`;
  acender(el.grade, desenho, true);
  el.acoes.innerHTML = '';
  await relogio.esperar(ANTES_DO_BOTAO_MS);
  el.acoes.innerHTML = BOTAO('visto', 'Já vi');
  await aguardarBotao(el, 'visto', relogio);
}

// Espera um botão de ação; toques na grade não contam
async function aguardarBotao(el, valor, relogio) {
  while (await aguardarEscolha(el.jogo, relogio) !== valor);
}

/*
  A pessoa acende as luzes. Tocar numa luz acesa apaga.
  Devolve true em "Pronto" e false em "Ver de novo" (o que já foi aceso fica guardado).
*/
async function responder(el, { desenho, marcadas, relogio, som }) {
  el.acoes.innerHTML = BOTAO('rever', 'Ver de novo', 'botao-tonal') + BOTAO('pronto', 'Pronto');
  const pronto = el.acoes.querySelector('[data-valor="pronto"]');
  let ultimo = null;
  let quando = 0;

  const atualizar = () => {
    const faltam = desenho.size - marcadas.size;
    acender(el.grade, marcadas, false);
    el.retorno.textContent = '';
    // Sem `disabled`: assim, tocar antes da hora explica o que falta
    pronto.setAttribute('aria-disabled', faltam > 0);
    if (marcadas.size === 0) el.status.textContent = `Acenda as mesmas ${desenho.size} luzes.`;
    else if (faltam > 0) el.status.textContent = `${faltam === 1 ? 'Falta' : 'Faltam'} ${faltam}.`;
    else el.status.textContent = 'Confira e toque em Pronto.';
  };
  atualizar();

  for (;;) {
    const valor = await aguardarEscolha(el.jogo, relogio);
    if (valor === 'pronto') {
      if (marcadas.size === desenho.size) return true;
      const faltam = desenho.size - marcadas.size;
      el.retorno.textContent = `Ainda ${faltam === 1 ? 'falta 1 luz' : `faltam ${faltam} luzes`}.`;
      continue;
    }
    if (valor === 'rever') return false;

    const i = Number(valor);
    const agora = relogio.agora();
    if (i === ultimo && agora - quando < TOQUE_REPETIDO_MS) continue;
    ultimo = i;
    quando = agora;

    if (marcadas.has(i)) {
      marcadas.delete(i);
    } else if (marcadas.size === desenho.size) {
      el.retorno.textContent = `Já são ${desenho.size} luzes. Para trocar, apague uma.`;
      continue;
    } else {
      marcadas.add(i);
      if (som) tocarNota(NOTAS[i % NOTAS.length], 150);
    }
    atualizar();
  }
}

/*
  O desenho certo em verde: com ✓ as luzes lembradas. As acesas fora do
  desenho ficam tracejadas, sem vermelho.
*/
function mostrarResposta(grade, desenho, marcadas) {
  acender(grade, new Set(), true);
  [...grade.children].forEach((botao, i) => {
    const certa = desenho.has(i);
    const marcada = marcadas.has(i);
    botao.classList.toggle('certa', certa);
    botao.classList.toggle('lembrada', certa && marcada);
    botao.classList.toggle('fora', !certa && marcada);
    if (!certa && !marcada) return;
    const situacao = !certa ? 'não era do desenho' : marcada ? 'certa' : 'faltou esta';
    botao.setAttribute('aria-label', `${botao.getAttribute('aria-label').split(':')[0]}: ${situacao}`);
  });
}
