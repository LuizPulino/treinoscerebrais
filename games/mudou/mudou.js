/*
  O que mudou? — lógica do jogo.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  Em cada rodada: a pessoa olha as luzes e toca em "Já vi"; o quadro se apaga
  por um instante e volta com uma mudança; ela toca no quadrado que mudou.
  Nada tem tempo para responder (D23 e D25), e "Ver de novo" está sempre à mão.
*/

import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { tocarAcerto, tocarErro } from '../../js/core/som.js';

// O que cada nível significa: tamanho do quadro e número de luzes
const NIVEIS = {
  1: { grade: 3, luzes: 2 },
  2: { grade: 3, luzes: 3 },
  3: { grade: 3, luzes: 4 },
  4: { grade: 4, luzes: 4 },
  5: { grade: 4, luzes: 5 },
  6: { grade: 4, luzes: 6 },
  7: { grade: 5, luzes: 6 },
  8: { grade: 5, luzes: 7 },
  9: { grade: 6, luzes: 8 },
  10: { grade: 6, luzes: 9 },
};

const MUDANCAS = {
  mais: 'Uma luz a mais',
  menos: 'Uma luz a menos',
  lugar: 'Uma luz trocou de lugar',
};

// Sem esta pausa apagada, a mudança "pisca" e fica óbvia
const APAGADO_MS = 1200;
// Para um toque duplo num botão não acionar o seguinte sem querer
const ANTES_DO_BOTAO_MS = 800;

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

export async function iniciar(area, { nivel, som, relogio, rodadas = 10 }) {
  area.innerHTML = `
    <div class="mud">
      <p class="mud-rodada" id="mud-rodada"></p>
      <p class="mud-status" id="mud-status" aria-live="polite"></p>
      <div class="mud-grade" id="mud-grade"></div>
      <p class="mud-retorno" id="mud-retorno" aria-live="assertive"></p>
      <div class="mud-acoes" id="mud-acoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.mud'),
    rodada: area.querySelector('#mud-rodada'),
    status: area.querySelector('#mud-status'),
    grade: area.querySelector('#mud-grade'),
    retorno: area.querySelector('#mud-retorno'),
    acoes: area.querySelector('#mud-acoes'),
  };

  const ajuste = criarAjuste(nivel);
  let gradeAtual = 0;
  let acertos = 0;
  let erros = 0;
  let pontos = 0;
  const tempos = [];

  for (let rodada = 1; rodada <= rodadas; rodada++) {
    const params = NIVEIS[Math.floor(ajuste.nivel)];
    if (params.grade !== gradeAtual) {
      montarGrade(el.grade, params.grade);
      gradeAtual = params.grade;
    }
    const quadro = criarQuadro(params);

    el.rodada.textContent = `Quadro ${rodada} de ${rodadas}`;
    el.retorno.className = 'mud-retorno';

    let vezesVisto = 0;
    let tempoMs = 0;
    let tocado = null;
    while (tocado === null) {
      await mostrarAntes(el, quadro.antes, relogio);
      vezesVisto += 1;
      const inicio = relogio.agora();
      tocado = await responder(el, quadro.depois, relogio);
      tempoMs += relogio.agora() - inicio;
    }

    const acertou = quadro.mudaram.has(tocado);
    mostrarResposta(el.grade, quadro, tocado);
    el.status.textContent = '';
    el.acoes.innerHTML = '';

    if (acertou) {
      acertos += 1;
      pontos += quadro.antes.size;
      tempos.push(tempoMs);
      // Quem viu de novo pontua igual, mas o próximo não fica mais difícil
      if (vezesVisto === 1) ajuste.registrar(true);
      el.retorno.className = 'mud-retorno acerto';
      el.retorno.innerHTML = `${ICONE('check_circle-fill')} <span>Isso! ${MUDANCAS[quadro.tipo]}.</span>`;
      if (som) tocarAcerto();
      await relogio.esperar(1800);
    } else {
      erros += 1;
      ajuste.registrar(false);
      el.retorno.textContent = `Quase! ${MUDANCAS[quadro.tipo]}: veja em verde.`;
      if (som) tocarErro();
      // A pessoa olha a resposta o quanto quiser
      await relogio.esperar(ANTES_DO_BOTAO_MS);
      el.acoes.innerHTML = BOTAO('seguir', 'Continuar');
      while (await aguardarEscolha(el.jogo, relogio) !== 'seguir');
      el.acoes.innerHTML = '';
    }
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((soma, t) => soma + t, 0) / tempos.length)
    : null;

  return { acertos, erros, tempoMedioMs, nivelFinal: ajuste.nivel, pontos, desempate: null };
}

// ---------- O quadro ----------

export function criarQuadro({ grade: lado, luzes }) {
  const posicoes = embaralhar(Array.from({ length: lado * lado }, (_, i) => i));
  const antes = new Set(posicoes.slice(0, luzes));
  const acesa = posicoes[0]; // já sorteadas: a primeira está acesa
  const apagada = posicoes[luzes]; // e esta, apagada
  const tipo = embaralhar(Object.keys(MUDANCAS))[0];

  const depois = new Set(antes);
  const mudaram = new Set();
  if (tipo !== 'mais') {
    depois.delete(acesa);
    mudaram.add(acesa);
  }
  if (tipo !== 'menos') {
    depois.add(apagada);
    mudaram.add(apagada);
  }
  return { tipo, antes, depois, mudaram };
}

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// ---------- Desenho na tela ----------

function montarGrade(grade, lado) {
  grade.style.setProperty('--colunas', lado);
  grade.innerHTML = Array.from({ length: lado * lado }, (_, i) =>
    `<button type="button" class="mud-celula" data-valor="${i}">${ICONE('check')}</button>`
  ).join('');
}

// Deixa acesas só as posições de `acesas`; o leitor de tela lê a linha, a coluna e o estado
function acender(grade, acesas, bloqueada) {
  const lado = Math.sqrt(grade.children.length);
  grade.classList.toggle('bloqueada', bloqueada);
  [...grade.children].forEach((botao, i) => {
    const acesa = acesas.has(i);
    botao.className = `mud-celula${acesa ? ' acesa' : ''}`;
    botao.setAttribute('aria-disabled', bloqueada);
    botao.setAttribute('aria-label',
      `Linha ${Math.floor(i / lado) + 1}, coluna ${(i % lado) + 1}: ${acesa ? 'acesa' : 'apagada'}`);
  });
}

/*
  O que mudou fica em verde: cheio onde há luz agora, só o contorno onde a luz
  saiu. ✓ no quadrado que a pessoa acertou; tracejado no que não mudou.
*/
function mostrarResposta(grade, { depois, mudaram }, tocado) {
  acender(grade, depois, true);
  [...grade.children].forEach((botao, i) => {
    const mudou = mudaram.has(i);
    if (!mudou && i !== tocado) return;
    botao.classList.add(!mudou ? 'fora' : depois.has(i) ? 'entrou' : 'saiu');
    botao.classList.toggle('achada', mudou && i === tocado);
    const situacao = !mudou ? 'não mudou' : depois.has(i) ? 'a luz entrou aqui' : 'a luz saiu daqui';
    botao.setAttribute('aria-label', `${botao.getAttribute('aria-label').split(':')[0]}: ${situacao}`);
  });
}

// ---------- A rodada ----------

// As luzes ficam à vista até a pessoa tocar em "Já vi"; depois, o quadro se apaga por um instante
async function mostrarAntes(el, antes, relogio) {
  el.status.textContent = `Olhe as ${antes.size} luzes, sem pressa.`;
  el.retorno.textContent = '';
  acender(el.grade, antes, true);
  el.acoes.innerHTML = '';
  await relogio.esperar(ANTES_DO_BOTAO_MS);
  el.acoes.innerHTML = BOTAO('visto', 'Já vi');
  while (await aguardarEscolha(el.jogo, relogio) !== 'visto') {
    el.retorno.textContent = 'Primeiro, toque em “Já vi”.';
  }

  el.status.textContent = 'Atenção…';
  el.retorno.textContent = '';
  el.acoes.innerHTML = '';
  acender(el.grade, new Set(), true);
  await relogio.esperar(APAGADO_MS);
}

// Devolve o quadrado tocado, ou null em "Ver de novo"
async function responder(el, depois, relogio) {
  el.status.textContent = 'O que mudou? Toque no lugar.';
  acender(el.grade, depois, false);
  el.acoes.innerHTML = BOTAO('rever', 'Ver de novo', 'botao-tonal');
  const valor = await aguardarEscolha(el.jogo, relogio);
  return valor === 'rever' ? null : Number(valor);
}
