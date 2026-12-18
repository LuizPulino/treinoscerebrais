/*
  Fecha o Cubo? — lógica do jogo (D42). Primeiro jogo da categoria Escola.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  Um molde de 6 quadrados (planificação), em 3D. Duas perguntas:
  - "fecha": dobrando o molde, ele fecha um cubo?
  - "opostas": dobrando, ★ e ● ficam frente a frente?
  Sem tempo para responder (D23 e D25). Depois da resposta, o molde se dobra
  devagar na tela e o cubo dá uma volta, para a pessoa ver a resposta.

  Usa a Three.js (js/lib/three, licença MIT), como o Mesma Figura? (D38).
  A dobra é calculada com os mesmos objetos que aparecem na tela: o que o
  jogo diz é sempre o que a animação mostra.
*/

import * as THREE from '../../js/lib/three/three.module.min.js';
import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { erroCancelado } from '../../js/core/relogio.js';
import { tocarAcerto, tocarErro } from '../../js/core/som.js';

/*
  O que cada nível significa:
  - pergunta: 'fecha', 'opostas' ou 'mistura' (sorteia uma das duas);
  - moldes: 'cruz' (têm uma fileira de 4, os mais fáceis), 'todos' ou
    'dificeis' (os que não têm fileira de 4);
  - erradas: moldes que não fecham, 'obvios' (com um quadrado 2×2 ou uma
    fileira de 5 ou 6) ou 'quase' (parecem fechar, mas não fecham).
*/
const NIVEIS = {
  1: { pergunta: 'fecha', moldes: 'cruz', erradas: 'obvios' },
  2: { pergunta: 'fecha', moldes: 'todos', erradas: 'obvios' },
  3: { pergunta: 'fecha', moldes: 'cruz', erradas: 'quase' },
  4: { pergunta: 'fecha', moldes: 'todos', erradas: 'quase' },
  5: { pergunta: 'opostas', moldes: 'cruz' },
  6: { pergunta: 'opostas', moldes: 'todos' },
  7: { pergunta: 'mistura', moldes: 'todos', erradas: 'quase' },
  8: { pergunta: 'opostas', moldes: 'dificeis' },
  9: { pergunta: 'fecha', moldes: 'dificeis', erradas: 'quase' },
  10: { pergunta: 'mistura', moldes: 'dificeis', erradas: 'quase' },
};

const DOBRA_MS = 2600;
const VOLTA_MS = 3200;
const ANTES_DO_BOTAO_MS = 800;
const COR_FACE = 0x8cc0ec;
const COR_BORDA = 0x0b2747;
const COR_ERRO = 0xe06a5f;
const COR_ESTRELA = 0xc2410c;
const COR_BOLA = 0x0b2747;
const ELEVACAO_MOLDE = 1.0; // radianos: o molde é visto bem de cima
const ELEVACAO_CUBO = 0.5;

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

const TEXTOS = {
  fecha: {
    pergunta: 'Este molde fecha um cubo?',
    botoes: BOTAO('sim', 'Fecha') + BOTAO('nao', 'Não fecha', 'botao-tonal'),
    certo: (q) => (q.fecha ? 'sim' : 'nao'),
    explicacao: (q) => (q.fecha
      ? 'As 6 faces se encontram e fecham o cubo.'
      : 'Algumas faces caem no mesmo lugar (em vermelho), e o cubo fica aberto.'),
  },
  opostas: {
    pergunta: '★ e ● ficam frente a frente?',
    botoes: BOTAO('sim', 'Frente a frente') + BOTAO('nao', 'Lado a lado', 'botao-tonal'),
    certo: (q) => (q.opostas ? 'sim' : 'nao'),
    explicacao: (q) => (q.opostas
      ? '★ e ● ficaram frente a frente, em lados opostos do cubo.'
      : '★ e ● ficaram lado a lado, encostadas na mesma aresta.'),
  },
};

export async function iniciar(area, { nivel, som, relogio, rodadas = 10 }) {
  area.innerHTML = `
    <div class="cubo">
      <p class="cubo-rodada" id="cubo-rodada"></p>
      <p class="cubo-status" id="cubo-status" aria-live="polite"></p>
      <div class="cubo-palco">
        <canvas class="cubo-tela" id="cubo-tela" role="img"></canvas>
      </div>
      <p class="cubo-retorno" id="cubo-retorno" aria-live="assertive"></p>
      <div class="cubo-acoes" id="cubo-acoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.cubo'),
    rodada: area.querySelector('#cubo-rodada'),
    status: area.querySelector('#cubo-status'),
    tela: area.querySelector('#cubo-tela'),
    retorno: area.querySelector('#cubo-retorno'),
    acoes: area.querySelector('#cubo-acoes'),
  };

  let palco;
  try {
    palco = criarPalco(el.tela);
  } catch {
    // Celular sem 3D (WebGL): avisa e espera a pessoa sair pelo botão da moldura
    el.status.textContent = 'Este celular não consegue mostrar figuras em 3D.';
    el.retorno.textContent = 'Toque em sair e escolha outro jogo.';
    await new Promise((_, falhar) => {
      if (relogio.sinal.aborted) falhar(erroCancelado());
      relogio.sinal.addEventListener('abort', () => falhar(erroCancelado()));
    });
  }

  const ajuste = criarAjuste(nivel);
  let acertos = 0;
  let erros = 0;
  let pontos = 0;
  const tempos = [];

  try {
    for (let rodada = 1; rodada <= rodadas; rodada++) {
      const nivelRodada = Math.floor(ajuste.nivel);
      const quadro = criarQuadro(NIVEIS[nivelRodada]);
      const textos = TEXTOS[quadro.pergunta];
      palco.mostrar(quadro);

      el.rodada.textContent = `Molde ${rodada} de ${rodadas}`;
      el.status.textContent = textos.pergunta;
      el.tela.setAttribute('aria-label', quadro.pergunta === 'opostas'
        ? 'Um molde de 6 quadrados, aberto, com uma estrela num quadrado e uma bola em outro.'
        : 'Um molde de 6 quadrados, aberto.');
      el.retorno.className = 'cubo-retorno';
      el.retorno.textContent = '';
      el.acoes.innerHTML = '';
      await relogio.esperar(ANTES_DO_BOTAO_MS);
      el.acoes.innerHTML = textos.botoes;

      const inicio = relogio.agora();
      const resposta = await aguardarEscolha(el.jogo, relogio);
      const tempoMs = relogio.agora() - inicio;
      const acertou = resposta === textos.certo(quadro);
      el.acoes.innerHTML = '';

      if (acertou) {
        acertos += 1;
        pontos += nivelRodada;
        tempos.push(tempoMs);
        el.retorno.className = 'cubo-retorno acerto';
        el.retorno.innerHTML = `${ICONE('check_circle-fill')} <span>Isso! Veja dobrando…</span>`;
        if (som) tocarAcerto();
      } else {
        erros += 1;
        el.retorno.textContent = 'Quase! Veja dobrando…';
        if (som) tocarErro();
      }
      ajuste.registrar(acertou);

      await palco.dobrar(relogio);

      const explicacao = textos.explicacao(quadro);
      if (acertou) {
        el.retorno.innerHTML = `${ICONE('check_circle-fill')} <span>${explicacao}</span>`;
      } else {
        el.retorno.textContent = explicacao;
      }

      await palco.darVolta(relogio);

      // A pessoa olha o resultado o quanto quiser
      el.acoes.innerHTML = BOTAO('seguir', rodada < rodadas ? 'Próximo' : 'Ver resultado');
      while (await aguardarEscolha(el.jogo, relogio) !== 'seguir');
      el.acoes.innerHTML = '';
    }
  } finally {
    palco.desligar();
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((soma, t) => soma + t, 0) / tempos.length)
    : null;

  return { acertos, erros, tempoMedioMs, nivelFinal: ajuste.nivel, pontos, desempate: null };
}

// ---------- Os moldes (6 quadrados ligados pelos lados) ----------

const VIZINHOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const chave = (c) => c.join(',');
const umDe = (lista) => lista[Math.floor(Math.random() * lista.length)];

// As 8 posições de um molde no papel: girar de 90 em 90 graus e virar
export const SIMETRIAS = [
  ([x, y]) => [x, y], ([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x],
  ([x, y]) => [-x, y], ([x, y]) => [y, x], ([x, y]) => [x, -y], ([x, y]) => [-y, -x],
];

export function encostar(celulas) {
  const mx = Math.min(...celulas.map((c) => c[0]));
  const my = Math.min(...celulas.map((c) => c[1]));
  return celulas.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

const forma = (celulas) => SIMETRIAS
  .map((s) => encostar(celulas.map(s)).map(chave).join('|')).sort()[0];

// Todos os jeitos de ligar 6 quadrados (são 35), crescendo de 1 em 1
function todosOsMoldes() {
  let atuais = [[[0, 0]]];
  for (let n = 2; n <= 6; n++) {
    const proximos = new Map();
    for (const molde of atuais) {
      const ocupados = new Set(molde.map(chave));
      for (const [x, y] of molde) {
        for (const [dx, dy] of VIZINHOS) {
          const novo = [x + dx, y + dy];
          if (ocupados.has(chave(novo))) continue;
          const maior = [...molde, novo];
          const k = forma(maior);
          if (!proximos.has(k)) proximos.set(k, encostar(maior));
        }
      }
    }
    atuais = [...proximos.values()];
  }
  return atuais;
}

// Maior fileira reta de quadrados (na horizontal ou na vertical)
function maiorFileira(celulas) {
  const tem = new Set(celulas.map(chave));
  let maior = 0;
  for (const [x, y] of celulas) {
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      let n = 0;
      while (tem.has(chave([x + dx * n, y + dy * n]))) n++;
      maior = Math.max(maior, n);
    }
  }
  return maior;
}

const temQuadrado2x2 = (celulas) => {
  const tem = new Set(celulas.map(chave));
  return celulas.some(([x, y]) =>
    tem.has(chave([x + 1, y])) && tem.has(chave([x, y + 1])) && tem.has(chave([x + 1, y + 1])));
};

/*
  Separa os 35 moldes: os que fecham o cubo (11) e os que não fecham (24),
  e cada grupo em fácil e difícil. Feito uma vez, na primeira rodada.
*/
let catalogo = null;
export function moldes() {
  if (catalogo) return catalogo;
  catalogo = { cruz: [], dificeis: [], obvios: [], quase: [] };
  for (const celulas of todosOsMoldes()) {
    const { fecha } = simular(celulas);
    const fileira = maiorFileira(celulas);
    if (fecha) catalogo[fileira === 4 ? 'cruz' : 'dificeis'].push(celulas);
    else catalogo[temQuadrado2x2(celulas) || fileira >= 5 ? 'obvios' : 'quase'].push(celulas);
  }
  catalogo.todos = [...catalogo.cruz, ...catalogo.dificeis];
  return catalogo;
}

/*
  A dobra. Cada quadrado fica preso ao vizinho de onde veio (uma árvore,
  a partir da raiz) e gira 90° para baixo na dobra. A raiz fica parada:
  o cubo se forma embaixo dela, e o lado de cima do papel fica para fora.
*/
function arvore(celulas, raiz) {
  const indice = new Map(celulas.map((c, i) => [chave(c), i]));
  const pai = celulas.map(() => -1);
  const direcao = celulas.map(() => null);
  const ordem = [raiz];
  const visto = new Set([raiz]);
  for (let k = 0; k < ordem.length; k++) {
    const [x, y] = celulas[ordem[k]];
    for (const d of VIZINHOS) {
      const j = indice.get(chave([x + d[0], y + d[1]]));
      if (j === undefined || visto.has(j)) continue;
      visto.add(j);
      pai[j] = ordem[k];
      direcao[j] = d;
      ordem.push(j);
    }
  }
  return { pai, direcao, ordem };
}

// Monta os objetos da dobra; criarFace(i) devolve o que vai em cada quadrado
function montarDobra(celulas, raiz, criarFace = () => new THREE.Object3D()) {
  const { pai, direcao, ordem } = arvore(celulas, raiz);
  const base = new THREE.Object3D();
  const nos = [];
  for (const i of ordem) {
    const pivo = new THREE.Object3D();
    const face = criarFace(i);
    if (i === raiz) {
      base.add(pivo);
      nos[i] = { pivo, face, deslocamento: new THREE.Vector3() };
    } else {
      const [dx, dz] = direcao[i];
      const meio = new THREE.Vector3(dx * 0.5, 0, dz * 0.5);
      pivo.position.copy(nos[pai[i]].deslocamento).add(meio);
      nos[pai[i]].pivo.add(pivo);
      face.position.copy(meio);
      nos[i] = { pivo, face, deslocamento: meio, direcao: direcao[i] };
    }
    pivo.add(face);
  }
  return { base, nos };
}

// Dobra tudo ao mesmo tempo: t = 0 (aberto) até 1 (dobrado)
function aplicarDobra(nos, t) {
  const a = (t * Math.PI) / 2;
  for (const no of nos) {
    if (!no.direcao) continue;
    const [dx, dz] = no.direcao;
    if (dx === 1) no.pivo.rotation.z = -a;
    else if (dx === -1) no.pivo.rotation.z = a;
    else if (dz === 1) no.pivo.rotation.x = a;
    else no.pivo.rotation.x = -a;
  }
}

// Para onde aponta cada face depois de dobrada, e onde ficam os centros
function medir(base, nos) {
  base.updateMatrixWorld(true);
  return nos.map(({ face }) => ({
    normal: new THREE.Vector3(0, 1, 0).transformDirection(face.matrixWorld).round(),
    centro: new THREE.Vector3().setFromMatrixPosition(face.matrixWorld),
  }));
}

export function simular(celulas, raiz = 0) {
  const { base, nos } = montarDobra(celulas, raiz);
  aplicarDobra(nos, 0);
  const abertos = medir(base, nos).map((m) => m.centro);
  aplicarDobra(nos, 1);
  const dobrados = medir(base, nos);
  const contagem = new Map();
  for (const { normal } of dobrados) contagem.set(chave(normal.toArray()), (contagem.get(chave(normal.toArray())) || 0) + 1);
  return {
    fecha: contagem.size === 6,
    normais: dobrados.map((m) => m.normal),
    repetidas: dobrados.map((m) => contagem.get(chave(m.normal.toArray())) > 1),
    abertos,
    dobrados: dobrados.map((m) => m.centro),
  };
}

const media = (pontos) => pontos.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(pontos.length);
const raioDe = (pontos, centro) => Math.max(...pontos.map((p) => p.distanceTo(centro))) + 0.75;

// Raiz perto do meio do molde: a dobra fica mais bonita
function raizCentral(celulas) {
  const c = media(celulas.map(([x, y]) => new THREE.Vector3(x, 0, y)));
  let melhor = 0;
  celulas.forEach(([x, y], i) => {
    const [mx, my] = celulas[melhor];
    if (Math.hypot(x - c.x, y - c.z) < Math.hypot(mx - c.x, my - c.z)) melhor = i;
  });
  return melhor;
}

/*
  Molde que não fecha: a raiz vira o tampo, e o fundo do cubo não aparece
  (a câmera olha de cima). Escolhe uma raiz que deixe o buraco e as faces
  repetidas fora do fundo, para a pessoa ver o erro.
*/
function raizQueMostraOErro(celulas) {
  const { normais } = simular(celulas, 0);
  const contagem = new Map();
  for (const n of normais) contagem.set(chave(n.toArray()), (contagem.get(chave(n.toArray())) || 0) + 1);
  const LADOS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const problemas = LADOS.map(chave).filter((k) => (contagem.get(k) || 0) !== 1);
  const boas = [0, 1, 2, 3, 4, 5].filter((i) =>
    !problemas.includes(chave(normais[i].clone().negate().toArray())));
  if (!boas.length) return raizCentral(celulas);
  // Entre as boas, a mais perto do meio do molde
  const c = media(celulas.map(([x, y]) => new THREE.Vector3(x, 0, y)));
  return boas.reduce((melhor, i) =>
    (Math.hypot(celulas[i][0] - c.x, celulas[i][1] - c.z)
      < Math.hypot(celulas[melhor][0] - c.x, celulas[melhor][1] - c.z) ? i : melhor));
}

export function criarQuadro({ pergunta, moldes: tipo, erradas }) {
  const lista = moldes();
  const qual = pergunta === 'mistura' ? umDe(['fecha', 'opostas']) : pergunta;
  // Vira e gira o molde no papel, para não aparecer sempre do mesmo jeito
  const virar = (celulas) => encostar(celulas.map(umDe(SIMETRIAS)));

  if (qual === 'fecha') {
    const fecha = Math.random() < 0.5;
    const celulas = virar(umDe(fecha ? lista[tipo] : lista[erradas]));
    const raiz = fecha ? raizCentral(celulas) : raizQueMostraOErro(celulas);
    const dobra = simular(celulas, raiz);
    return { pergunta: qual, celulas, raiz, fecha, ...dobra, marcas: {}, vista: vistaDoErro(dobra) };
  }

  // "opostas": molde que fecha, com ★ e ● em dois quadrados
  const celulas = virar(umDe(lista[tipo]));
  const { normais } = simular(celulas, 0);
  const opostas = Math.random() < 0.5;
  const pares = [];
  for (let a = 0; a < 6; a++) {
    for (let b = a + 1; b < 6; b++) {
      const sao = normais[a].dot(normais[b]) === -1;
      if (sao === opostas) pares.push(Math.random() < 0.5 ? [a, b] : [b, a]);
    }
  }
  const [estrela, bola] = umDe(pares);
  // A raiz (o tampo do cubo) não pode ser ★ nem ●, nem o lado oposto a elas:
  // assim as duas ficam nos lados do cubo e aparecem na volta.
  const raizes = [0, 1, 2, 3, 4, 5].filter((i) =>
    normais[i].dot(normais[estrela]) === 0 && normais[i].dot(normais[bola]) === 0);
  const raiz = umDe(raizes);
  const dobra = simular(celulas, raiz);
  // No fim da volta, o cubo para virado para as marcas: lado a lado, as duas
  // à vista; frente a frente, a ★ e o lado vizinho.
  const nE = dobra.normais[estrela];
  const nB = dobra.normais[bola];
  const vista = opostas ? nE.clone().add(new THREE.Vector3(0, 1, 0).cross(nE)) : nE.clone().add(nB);
  return {
    pergunta: qual, celulas, raiz, fecha: true, opostas,
    ...dobra, marcas: { [estrela]: 'estrela', [bola]: 'bola' }, vista,
  };
}

/*
  Para onde o cubo fica virado no fim da volta. Molde que fecha: de quina.
  Que não fecha: para o buraco (ou, se o buraco estiver no tampo, para as
  faces repetidas).
*/
function vistaDoErro({ fecha, normais }) {
  const quina = new THREE.Vector3(1, 0, 1);
  if (fecha) return quina;
  const contagem = new Map();
  for (const n of normais) contagem.set(chave(n.toArray()), (contagem.get(chave(n.toArray())) || 0) + 1);
  const lados = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
  const buraco = lados.find((l) => !contagem.has(chave(l)));
  const repetida = lados.find((l) => contagem.get(chave(l)) > 1);
  const alvo = buraco || repetida;
  if (!alvo) return quina;
  const v = new THREE.Vector3(...alvo);
  // Um pouco de lado, para ver também a face vizinha
  return v.add(new THREE.Vector3(0, 1, 0).cross(v).multiplyScalar(0.6));
}

// ---------- O desenho em 3D ----------

function criarEstrela() {
  const forma2d = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.36 : 0.15;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    if (i === 0) forma2d.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else forma2d.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new THREE.ShapeGeometry(forma2d);
}

function criarPalco(tela) {
  const desenhista = new THREE.WebGLRenderer({ canvas: tela, antialias: true });
  desenhista.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.7));
  const sol = new THREE.DirectionalLight(0xffffff, 1.8);
  sol.position.set(-4, 8, 6);
  cena.add(sol);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const placa = new THREE.PlaneGeometry(0.97, 0.97).rotateX(-Math.PI / 2);
  const bordas = new THREE.EdgesGeometry(placa);
  const estrela = criarEstrela().rotateX(-Math.PI / 2);
  const bola = new THREE.CircleGeometry(0.28, 40).rotateX(-Math.PI / 2);
  const materialBorda = new THREE.LineBasicMaterial({ color: COR_BORDA });
  const materialEstrela = new THREE.MeshBasicMaterial({ color: COR_ESTRELA });
  const materialBola = new THREE.MeshBasicMaterial({ color: COR_BOLA });
  let materiais = [];

  // O giro fica no centro do que se vê; a base anda para o centro ficar no meio
  const giro = new THREE.Object3D();
  cena.add(giro);
  let dobra = null;
  let quadro = null;
  let t = 0;

  function desenhar() {
    if (!dobra) return;
    const largura = tela.clientWidth;
    const altura = tela.clientHeight;
    if (!largura || !altura) return;
    const razao = desenhista.getPixelRatio();
    if (tela.width !== Math.round(largura * razao) || tela.height !== Math.round(altura * razao)) {
      desenhista.setSize(largura, altura, false);
    }
    const fundo = getComputedStyle(tela).getPropertyValue('--md-sys-color-surface-container-lowest').trim();
    desenhista.setClearColor(new THREE.Color(fundo || '#ffffff'));

    aplicarDobra(dobra.nos, t);
    const centro = new THREE.Vector3().lerpVectors(quadro.centroAberto, quadro.centroDobrado, t);
    dobra.base.position.copy(centro).negate();

    camera.aspect = largura / altura;
    const raio = THREE.MathUtils.lerp(quadro.raioAberto, quadro.raioDobrado, t);
    const elevacao = THREE.MathUtils.lerp(ELEVACAO_MOLDE, ELEVACAO_CUBO, t);
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const dist = (raio / Math.sin(Math.min(vfov, hfov) / 2)) * 1.02;
    camera.position.set(0, dist * Math.sin(elevacao), dist * Math.cos(elevacao));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    desenhista.render(cena, camera);
  }

  function limpar() {
    if (dobra) giro.remove(dobra.base);
    for (const m of materiais) m.dispose();
    materiais = [];
  }

  async function animar(relogio, ms, passo) {
    const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduzir) {
      passo(1);
      desenhar();
      await relogio.esperar(600);
      return;
    }
    const inicio = relogio.agora();
    let fim = false;
    const quadroAnimado = () => {
      const p = Math.min(1, (relogio.agora() - inicio) / ms);
      passo(p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
      desenhar();
      if (!fim) requestAnimationFrame(quadroAnimado);
    };
    requestAnimationFrame(quadroAnimado);
    try {
      await relogio.esperar(ms + 50);
    } finally {
      fim = true;
    }
    passo(1);
    desenhar();
  }

  const observador = new ResizeObserver(() => desenhar());
  observador.observe(tela);
  const tema = window.matchMedia?.('(prefers-color-scheme: dark)');
  tema?.addEventListener?.('change', desenhar);

  return {
    mostrar(novo) {
      limpar();
      quadro = novo;
      quadro.centroAberto = media(novo.abertos);
      quadro.centroDobrado = media(novo.dobrados);
      quadro.raioAberto = raioDe(novo.abertos, quadro.centroAberto);
      quadro.raioDobrado = Math.max(raioDe(novo.dobrados, quadro.centroDobrado), 1.6);
      dobra = montarDobra(novo.celulas, novo.raiz, (i) => {
        const material = new THREE.MeshLambertMaterial({ color: COR_FACE, side: THREE.DoubleSide });
        materiais.push(material);
        const face = new THREE.Mesh(placa, material);
        face.add(new THREE.LineSegments(bordas, materialBorda));
        const marca = novo.marcas[i];
        if (marca) {
          const desenho = marca === 'estrela'
            ? new THREE.Mesh(estrela, materialEstrela)
            : new THREE.Mesh(bola, materialBola);
          desenho.position.y = 0.012;
          face.add(desenho);
        }
        face.userData.material = material;
        return face;
      });
      giro.add(dobra.base);
      giro.rotation.y = 0;
      t = 0;
      desenhar();
    },

    // O molde se dobra devagar; no fim, faces no mesmo lugar ficam vermelhas
    async dobrar(relogio) {
      await animar(relogio, DOBRA_MS, (p) => { t = p; });
      dobra.nos.forEach((no, i) => {
        if (quadro.repetidas[i]) no.face.userData.material.color.setHex(COR_ERRO);
      });
      desenhar();
    },

    // O cubo dá uma volta, para mostrar todos os lados, e para virado para
    // quadro.vista (o que explica a resposta). A câmera fica do lado +z.
    async darVolta(relogio) {
      const angulo = Math.atan2(quadro.vista.x, quadro.vista.z);
      // Gira entre meia volta e uma volta e meia, conforme onde precisa parar
      const total = Math.PI * 2 + THREE.MathUtils.euclideanModulo(-angulo + Math.PI, Math.PI * 2) - Math.PI;
      await animar(relogio, VOLTA_MS, (p) => { giro.rotation.y = p * total; });
    },

    desligar() {
      observador.disconnect();
      tema?.removeEventListener?.('change', desenhar);
      limpar();
      for (const g of [placa, bordas, estrela, bola]) g.dispose();
      for (const m of [materialBorda, materialEstrela, materialBola]) m.dispose();
      desenhista.dispose();
      desenhista.forceContextLoss();
    },
  };
}
