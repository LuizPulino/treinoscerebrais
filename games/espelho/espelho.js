/*
  Espelho — lógica do jogo.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  Em cada rodada: a pessoa olha o desenho e toca em "Já vi"; ele se apaga, e
  ela acende o reflexo de memória. Nada tem tempo (D23 e D25): "Ver de novo"
  está sempre à mão, e a resposta só vale em "Pronto".
*/

import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { NOTAS, tocarNota, tocarAcerto, tocarErro } from '../../js/core/som.js';

/*
  O que cada nível significa:
  - grade: tamanho do quadro inteiro (o desenho ocupa metade);
  - luzes: quantas luzes tem o desenho;
  - linha: 'em-pe' (reflexo ao lado), 'deitada' (em cima ou embaixo) ou
    'sorteada';
  - lado: em que metade fica o desenho: 'primeira' (esquerda) ou 'sorteado'.
*/
const NIVEIS = {
  1: { grade: 4, luzes: 2, linha: 'em-pe', lado: 'primeira' },
  2: { grade: 4, luzes: 3, linha: 'em-pe', lado: 'primeira' },
  3: { grade: 4, luzes: 4, linha: 'em-pe', lado: 'sorteado' },
  4: { grade: 6, luzes: 4, linha: 'em-pe', lado: 'sorteado' },
  5: { grade: 6, luzes: 5, linha: 'em-pe', lado: 'sorteado' },
  6: { grade: 6, luzes: 6, linha: 'em-pe', lado: 'sorteado' },
  7: { grade: 6, luzes: 5, linha: 'deitada', lado: 'sorteado' },
  8: { grade: 6, luzes: 6, linha: 'deitada', lado: 'sorteado' },
  9: { grade: 6, luzes: 7, linha: 'sorteada', lado: 'sorteado' },
  10: { grade: 6, luzes: 8, linha: 'sorteada', lado: 'sorteado' },
};

// Outro toque no mesmo quadrado antes disso é tremor, não vontade de apagar
const TOQUE_REPETIDO_MS = 400;
// Para um toque duplo num botão não acionar o seguinte sem querer
const ANTES_DO_BOTAO_MS = 800;

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

export async function iniciar(area, { nivel, som, relogio, rodadas = 8 }) {
  area.innerHTML = `
    <div class="esp">
      <p class="esp-rodada" id="esp-rodada"></p>
      <p class="esp-status" id="esp-status" aria-live="polite"></p>
      <div class="esp-grade" id="esp-grade"></div>
      <p class="esp-retorno" id="esp-retorno" aria-live="assertive"></p>
      <div class="esp-acoes" id="esp-acoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.esp'),
    rodada: area.querySelector('#esp-rodada'),
    status: area.querySelector('#esp-status'),
    grade: area.querySelector('#esp-grade'),
    retorno: area.querySelector('#esp-retorno'),
    acoes: area.querySelector('#esp-acoes'),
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
    let quadro;
    do {
      quadro = criarQuadro(params);
    } while (chave(quadro) === anterior);
    anterior = chave(quadro);

    el.rodada.textContent = `Reflexo ${rodada} de ${rodadas}`;
    el.retorno.className = 'esp-retorno';
    el.retorno.textContent = '';
    el.grade.dataset.linha = quadro.deitada ? 'deitada' : 'em-pe';

    const marcadas = new Set();
    let vezesVisto = 0;
    let tempoMs = 0;
    let respondeu = false;
    while (!respondeu) {
      await mostrarDesenho(el, quadro, marcadas, relogio);
      vezesVisto += 1;
      const inicio = relogio.agora();
      respondeu = await responder(el, quadro, marcadas, { relogio, som });
      tempoMs += relogio.agora() - inicio;
    }

    const certas = [...marcadas].filter((i) => quadro.reflexo.has(i)).length;
    const fora = quadro.reflexo.size - certas;
    pontos += certas;
    desenhar(el.grade, quadro, marcadas, 'resposta');
    el.status.textContent = '';
    el.acoes.innerHTML = '';
    const textoPontos = `${certas} ${certas === 1 ? 'ponto' : 'pontos'}`;

    if (fora === 0) {
      acertos += 1;
      tempos.push(tempoMs);
      // Quem viu de novo pontua igual, mas o próximo não fica mais difícil
      if (vezesVisto === 1) ajuste.registrar(true);
      el.retorno.className = 'esp-retorno acerto';
      el.retorno.innerHTML = `${ICONE('check_circle-fill')} <span>Isso! ${textoPontos}.</span>`;
      if (som) tocarAcerto();
      await relogio.esperar(1800);
    } else {
      erros += 1;
      // Uma luz fora do lugar não muda o nível; duas ou mais deixam o próximo mais fácil
      if (fora > 1) ajuste.registrar(false);
      el.retorno.textContent = `Quase! ${fora} fora do lugar: ${textoPontos}. O certo está em verde.`;
      if (som) tocarErro();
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

// Posição do outro lado da linha
export function refletir(i, lado, deitada) {
  const linha = Math.floor(i / lado);
  const coluna = i % lado;
  return deitada ? (lado - 1 - linha) * lado + coluna : linha * lado + (lado - 1 - coluna);
}

export function criarQuadro({ grade: lado, luzes, linha, lado: onde }) {
  const deitada = linha === 'deitada' || (linha === 'sorteada' && Math.random() < 0.5);
  const naPrimeira = onde === 'primeira' || Math.random() < 0.5;
  const metade = [];
  for (let i = 0; i < lado * lado; i++) {
    const posicao = deitada ? Math.floor(i / lado) : i % lado;
    if ((posicao < lado / 2) === naPrimeira) metade.push(i);
  }
  const desenho = new Set(embaralhar(metade).slice(0, luzes));
  return {
    lado,
    deitada,
    metade: new Set(metade), // o lado do desenho; o outro é o da pessoa
    desenho,
    reflexo: new Set([...desenho].map((i) => refletir(i, lado, deitada))),
  };
}

const chave = ({ desenho, deitada }) =>
  `${deitada}:${[...desenho].sort((a, b) => a - b).join(',')}`;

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
    `<button type="button" class="esp-celula" data-valor="${i}">${ICONE('check')}</button>`
  ).join('');
}

/*
  fase 'olhando': o desenho aceso (e o que a pessoa já tinha acendido).
  fase 'jogando': o desenho apagado; só as luzes da pessoa.
  fase 'resposta': o reflexo certo em verde (✓ nas que a pessoa acertou);
  as fora do lugar ficam tracejadas, sem vermelho.
*/
function desenhar(grade, { lado, metade, desenho, reflexo }, marcadas, fase) {
  const resposta = fase === 'resposta';
  grade.classList.toggle('bloqueada', fase !== 'jogando');
  [...grade.children].forEach((botao, i) => {
    const doDesenho = metade.has(i);
    const marcada = marcadas.has(i);
    const certa = resposta && reflexo.has(i);
    const acesa = (desenho.has(i) && fase !== 'jogando') || (marcada && !resposta);

    botao.className = 'esp-celula';
    botao.classList.toggle('modelo', doDesenho);
    botao.classList.toggle('acesa', acesa);
    botao.classList.toggle('certa', certa);
    botao.classList.toggle('lembrada', certa && marcada);
    botao.classList.toggle('fora', resposta && marcada && !certa);

    let situacao = acesa ? 'acesa' : 'apagada';
    if (certa) situacao = marcada ? 'certa' : 'faltou esta';
    else if (resposta && marcada) situacao = 'fora do lugar';
    botao.setAttribute('aria-disabled', fase !== 'jogando' || doDesenho);
    botao.setAttribute('aria-label',
      `${doDesenho ? 'Desenho' : 'Seu lado'}, linha ${Math.floor(i / lado) + 1}, coluna ${(i % lado) + 1}: ${situacao}`);
  });
}

// ---------- A rodada ----------

// O desenho fica à vista até a pessoa tocar em "Já vi"
async function mostrarDesenho(el, quadro, marcadas, relogio) {
  el.status.textContent = `Olhe as ${quadro.desenho.size} luzes, sem pressa.`;
  el.retorno.textContent = '';
  desenhar(el.grade, quadro, marcadas, 'olhando');
  el.acoes.innerHTML = '';
  await relogio.esperar(ANTES_DO_BOTAO_MS);
  el.acoes.innerHTML = BOTAO('visto', 'Já vi');
  while (await aguardarEscolha(el.jogo, relogio) !== 'visto') {
    el.retorno.textContent = 'Primeiro, toque em “Já vi”.';
  }
}

/*
  A pessoa acende o reflexo; tocar numa luz acesa apaga.
  Devolve true em "Pronto" e false em "Ver de novo" (o que já foi aceso fica guardado).
*/
async function responder(el, quadro, marcadas, { relogio, som }) {
  const total = quadro.reflexo.size;
  el.acoes.innerHTML = BOTAO('rever', 'Ver de novo', 'botao-tonal') + BOTAO('pronto', 'Pronto');
  const pronto = el.acoes.querySelector('[data-valor="pronto"]');
  let ultimo = null;
  let quando = 0;

  const atualizar = () => {
    const faltam = total - marcadas.size;
    desenhar(el.grade, quadro, marcadas, 'jogando');
    el.retorno.textContent = '';
    // Sem `disabled`: assim, tocar antes da hora explica o que falta
    pronto.setAttribute('aria-disabled', faltam > 0);
    if (marcadas.size === 0) el.status.textContent = `Acenda o reflexo: ${total} luzes.`;
    else if (faltam > 0) el.status.textContent = `${faltam === 1 ? 'Falta' : 'Faltam'} ${faltam}.`;
    else el.status.textContent = 'Confira e toque em Pronto.';
  };
  atualizar();

  for (;;) {
    const valor = await aguardarEscolha(el.jogo, relogio);
    if (valor === 'pronto') {
      if (marcadas.size === total) return true;
      const faltam = total - marcadas.size;
      el.retorno.textContent = `Ainda ${faltam === 1 ? 'falta 1 luz' : `faltam ${faltam} luzes`} do outro lado da linha.`;
      continue;
    }

    if (valor === 'rever') return false;

    const i = Number(valor);
    if (quadro.metade.has(i)) {
      el.retorno.textContent = 'O desenho estava aqui. Toque do outro lado.';
      continue;
    }
    const agora = relogio.agora();
    if (i === ultimo && agora - quando < TOQUE_REPETIDO_MS) continue;
    ultimo = i;
    quando = agora;

    if (marcadas.has(i)) {
      marcadas.delete(i);
    } else if (marcadas.size === total) {
      el.retorno.textContent = `Já são ${total} luzes. Para trocar, apague uma.`;
      continue;
    } else {
      marcadas.add(i);
      if (som) tocarNota(NOTAS[i % NOTAS.length], 150);
    }
    atualizar();
  }
}
