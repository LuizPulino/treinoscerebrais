/*
  Desvie das Luzes — lógica do jogo (ideia do usuário, D35).

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  Nada tem tempo (D23 e D25). Tocar numa luz não encerra nem volta ao
  começo: ela acende, vale 1 ponto a menos, e a pessoa segue de onde estava.
*/

import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { NOTAS, tocarNota, tocarAcerto, tocarErro } from '../../js/core/som.js';

// O que cada nível significa: tamanho do quadro e quantas luzes
const NIVEIS = {
  1: { grade: 4, luzes: 3 },
  2: { grade: 4, luzes: 4 },
  3: { grade: 4, luzes: 5 },
  4: { grade: 5, luzes: 5 },
  5: { grade: 5, luzes: 6 },
  6: { grade: 5, luzes: 7 },
  7: { grade: 5, luzes: 8 },
  8: { grade: 6, luzes: 8 },
  9: { grade: 6, luzes: 9 },
  10: { grade: 6, luzes: 10 },
};

// O botão novo aparece no lugar do que acabou de ser tocado: espera um pouco
// para um toque duplo sem querer não passar do quadro
const ANTES_DO_BOTAO_MS = 800;

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

export async function iniciar(area, { nivel, som, relogio, rodadas = 6 }) {
  area.innerHTML = `
    <div class="dsv">
      <p class="dsv-rodada" id="dsv-rodada"></p>
      <p class="dsv-status" id="dsv-status" aria-live="polite"></p>
      <div class="dsv-grade" id="dsv-grade"></div>
      <p class="dsv-retorno" id="dsv-retorno" aria-live="assertive"></p>
      <div class="dsv-acoes" id="dsv-acoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.dsv'),
    rodada: area.querySelector('#dsv-rodada'),
    status: area.querySelector('#dsv-status'),
    grade: area.querySelector('#dsv-grade'),
    retorno: area.querySelector('#dsv-retorno'),
    acoes: area.querySelector('#dsv-acoes'),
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
    const quadro = criarQuadro(params.grade, params.luzes);
    // caminho: os quadrados já andados, do início até onde a pessoa está
    const partida = { ...quadro, caminho: [quadro.inicio], tocadas: new Set() };

    el.rodada.textContent = `Caminho ${rodada} de ${rodadas}`;

    let vezesVisto = 0;
    let tempoMs = 0;
    let chegou = false;
    while (!chegou) {
      await mostrarLuzes(el, partida, relogio);
      vezesVisto += 1;
      const inicio = relogio.agora();
      chegou = await andar(el, partida, { relogio, som });
      tempoMs += relogio.agora() - inicio;
    }

    // Chegou: as luzes reaparecem, junto com o caminho feito
    const toques = partida.tocadas.size;
    // As luzes do quadro menos as tocadas; chegar vale sempre pelo menos 1
    const ganhos = Math.max(1, partida.luzes.size - toques);
    pontos += ganhos;
    desenhar(el.grade, partida, { luzes: partida.luzes, bloqueada: true });
    el.status.textContent = '';
    el.acoes.innerHTML = '';
    const textoPontos = `${ganhos} ${ganhos === 1 ? 'ponto' : 'pontos'}`;

    if (toques === 0) {
      acertos += 1;
      tempos.push(tempoMs);
      el.retorno.className = 'dsv-retorno acerto';
      el.retorno.innerHTML = `${ICONE('check_circle-fill')} <span>Isso! Desviou de todas: ${textoPontos}.</span>`;
      if (som) tocarAcerto();
      // Quem precisou ver de novo acertou do mesmo jeito, mas o próximo não fica mais difícil
      if (vezesVisto === 1) ajuste.registrar(true);
    } else {
      erros += 1;
      el.retorno.className = 'dsv-retorno';
      el.retorno.textContent = `Você chegou! Tocou em ${toques} ${toques === 1 ? 'luz' : 'luzes'}: ${textoPontos}.`;
      if (som) tocarAcerto();
      // Uma luz só não muda o nível; duas ou mais deixam o próximo mais fácil
      if (toques > 1) ajuste.registrar(false);
    }

    // A pessoa vê o quadro o quanto quiser
    await relogio.esperar(ANTES_DO_BOTAO_MS);
    el.acoes.innerHTML = BOTAO('seguir', rodada === rodadas ? 'Ver o resultado' : 'Continuar');
    await aguardarBotao(el, 'seguir', relogio);
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((soma, t) => soma + t, 0) / tempos.length)
    : null;

  return { acertos, erros, tempoMedioMs, nivelFinal: ajuste.nivel, pontos, desempate: null };
}

// ---------- O quadro ----------

// Vizinhos de um quadrado: cima, baixo e lados (nunca na diagonal)
export function vizinhos(i, lado) {
  const linha = Math.floor(i / lado);
  const coluna = i % lado;
  const lista = [];
  if (linha > 0) lista.push(i - lado);
  if (linha < lado - 1) lista.push(i + lado);
  if (coluna > 0) lista.push(i - 1);
  if (coluna < lado - 1) lista.push(i + 1);
  return lista;
}

// Existe um caminho do início ao fim sem passar por luz?
export function temCaminho({ lado, inicio, fim, luzes }) {
  const visitados = new Set([inicio]);
  const fila = [inicio];
  while (fila.length) {
    const atual = fila.shift();
    if (atual === fim) return true;
    for (const v of vizinhos(atual, lado)) {
      if (!visitados.has(v) && !luzes.has(v)) {
        visitados.add(v);
        fila.push(v);
      }
    }
  }
  return false;
}

// Os dois caminhos mais óbvios (reto e uma curva só) estão bloqueados?
export function retosBloqueados({ lado, inicio, fim, luzes }) {
  const [l1, c1] = [Math.floor(inicio / lado), inicio % lado];
  const [l2, c2] = [Math.floor(fim / lado), fim % lado];
  const trecho = (a, b) => Array.from({ length: Math.abs(a - b) + 1 }, (_, k) => Math.min(a, b) + k);
  const porCima = [...trecho(c1, c2).map((c) => l1 * lado + c), ...trecho(l1, l2).map((l) => l * lado + c2)];
  const porBaixo = [...trecho(l1, l2).map((l) => l * lado + c1), ...trecho(c1, c2).map((c) => l2 * lado + c)];
  return porCima.some((i) => luzes.has(i)) && porBaixo.some((i) => luzes.has(i));
}

// Sorteia até achar um quadro com saída e em que as luzes atrapalham de verdade
export function criarQuadro(lado, quantas) {
  for (;;) {
    const indices = embaralhar(lado * lado);
    const [inicio, fim] = indices;
    const distancia = Math.abs(Math.floor(inicio / lado) - Math.floor(fim / lado)) +
      Math.abs((inicio % lado) - (fim % lado));
    if (distancia < lado) continue;
    const quadro = { lado, inicio, fim, luzes: new Set(indices.slice(2, 2 + quantas)) };
    if (temCaminho(quadro) && retosBloqueados(quadro)) return quadro;
  }
}

function embaralhar(total) {
  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

// ---------- Desenho na tela ----------

function montarGrade(grade, lado) {
  grade.style.setProperty('--colunas', lado);
  grade.innerHTML = Array.from({ length: lado * lado }, (_, i) =>
    `<button type="button" class="dsv-celula" data-valor="${i}"></button>`
  ).join('');
}

/*
  Desenha o quadro. As luzes são só o fundo preenchido (pedido do usuário);
  a pessoa e a bandeira têm ícone, para não depender só da cor. O
  leitor de tela lê a linha, a coluna e o que há no quadrado.
*/
function desenhar(grade, { lado, fim, caminho, tocadas }, { luzes, bloqueada }) {
  const aqui = caminho.at(-1);
  const ligados = bloqueada ? [] : vizinhos(aqui, lado).filter((i) => !luzes.has(i));
  grade.classList.toggle('bloqueada', bloqueada);
  [...grade.children].forEach((botao, i) => {
    const classes = ['dsv-celula'];
    let icone = '';
    let situacao = 'vazio';
    if (luzes.has(i)) {
      classes.push('luz');
      situacao = 'luz';
      if (tocadas.has(i)) situacao = 'luz tocada';
    }
    if (caminho.includes(i)) {
      classes.push('andado');
      situacao = 'caminho já andado';
    }
    if (i === fim) {
      classes.push('fim');
      icone = 'sports_score';
      situacao = 'bandeira de chegada';
    }
    if (i === aqui) {
      classes.push('aqui');
      icone = 'directions_walk';
      situacao = i === fim ? 'você chegou' : 'você está aqui';
    }
    if (ligados.includes(i)) classes.push('vizinho');
    botao.className = classes.join(' ');
    if (botao.dataset.icone !== icone) {
      botao.dataset.icone = icone;
      botao.innerHTML = icone ? ICONE(icone) : '';
    }
    botao.setAttribute('aria-disabled', bloqueada);
    botao.setAttribute('aria-label',
      `Linha ${Math.floor(i / lado) + 1}, coluna ${(i % lado) + 1}: ${situacao}`);
  });
}

// ---------- A rodada ----------

// As luzes ficam à vista até a pessoa tocar em "Já vi"
async function mostrarLuzes(el, partida, relogio) {
  el.status.textContent = `Guarde onde estão as ${partida.luzes.size} luzes.`;
  el.retorno.className = 'dsv-retorno';
  el.retorno.textContent = '';
  desenhar(el.grade, partida, { luzes: partida.luzes, bloqueada: true });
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
  A pessoa anda de vizinho em vizinho. Devolve true ao chegar e false em
  "Ver de novo" (o caminho e as luzes já tocadas ficam guardados).
*/
async function andar(el, partida, { relogio, som }) {
  const { lado, fim, luzes, caminho, tocadas } = partida;
  el.status.textContent = 'Ande até a bandeira.';
  el.acoes.innerHTML = BOTAO('voltar', 'Voltar', 'botao-tonal') + BOTAO('rever', 'Ver de novo', 'botao-tonal');
  const voltar = el.acoes.querySelector('[data-valor="voltar"]');
  voltar.setAttribute('aria-label', 'Voltar um passo');

  const atualizar = () => {
    desenhar(el.grade, partida, { luzes: tocadas, bloqueada: false });
    voltar.disabled = caminho.length === 1;
  };
  atualizar();

  for (;;) {
    const valor = await aguardarEscolha(el.jogo, relogio);
    if (valor === 'rever') return false;
    if (valor === 'voltar') {
      if (caminho.length > 1) caminho.pop();
      el.retorno.textContent = '';
      atualizar();
      continue;
    }

    const i = Number(valor);
    const aqui = caminho.at(-1);
    if (i === aqui) continue; // toque repetido sem querer
    if (!vizinhos(aqui, lado).includes(i)) {
      el.retorno.textContent = 'Toque num quadrado ao lado de onde você está.';
      continue;
    }
    if (tocadas.has(i)) continue; // luz que já está à vista

    if (luzes.has(i)) {
      tocadas.add(i);
      el.retorno.textContent = 'Aí tem uma luz! Tente por outro lado.';
      if (som) tocarErro();
      atualizar();
      continue;
    }

    el.retorno.textContent = '';
    const jaPassou = caminho.indexOf(i);
    if (jaPassou !== -1) caminho.length = jaPassou + 1; // voltou por onde veio
    else caminho.push(i);
    if (som) tocarNota(NOTAS[Math.min(caminho.length, NOTAS.length) - 1], 150);
    if (i === fim) return true;
    atualizar();
  }
}
