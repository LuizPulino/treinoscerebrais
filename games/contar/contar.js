/*
  Quantos Cubos? — lógica do jogo (D46). Categoria Escola.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  Uma pilha de cubos em 3D: quantos cubos tem? A graça está nos escondidos
  (atrás e embaixo dos outros). Nos níveis altos, blocos retangulares
  cheios, para chegar ao volume: comprimento × largura × altura.

  Sem tempo para responder (D23 e D25). Depois da resposta, a pilha se
  separa andar por andar; os cubos que não apareciam ficam amarelos, e o
  texto conta andar por andar (ou mostra a multiplicação, nos blocos).

  Quais cubos aparecem é calculado com "raios de visão" a partir da
  câmera, nos mesmos cubos que estão na tela.

  Usa a Three.js (js/lib/three, licença MIT) e as construções do Vistas (D43).
*/

import * as THREE from '../../js/lib/three/three.module.min.js';
import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { erroCancelado } from '../../js/core/relogio.js';
import { tocarAcerto, tocarErro } from '../../js/core/som.js';
import { gerarConstrucao, alturaDe } from '../vistas/vistas.js';

/*
  Níveis 1 a 7: pilhas (chão, quantos cubos, altura máxima).
  Níveis 8 a 10: blocos cheios (colunas × fundo × andares, sorteados).
*/
const NIVEIS = {
  1: { tipo: 'pilha', lado: 3, cubos: [3, 5], altura: 2, opcoes: 3 },
  2: { tipo: 'pilha', lado: 3, cubos: [5, 7], altura: 2, opcoes: 3 },
  3: { tipo: 'pilha', lado: 3, cubos: [6, 9], altura: 3, opcoes: 3 },
  4: { tipo: 'pilha', lado: 3, cubos: [8, 11], altura: 3, opcoes: 4 },
  5: { tipo: 'pilha', lado: 4, cubos: [9, 12], altura: 3, opcoes: 4 },
  6: { tipo: 'pilha', lado: 4, cubos: [11, 14], altura: 3, opcoes: 4 },
  7: { tipo: 'pilha', lado: 4, cubos: [13, 17], altura: 4, opcoes: 4 },
  8: { tipo: 'bloco', colunas: [2, 3], fundo: [2, 3], andares: [2, 2], opcoes: 4 },
  9: { tipo: 'bloco', colunas: [2, 4], fundo: [2, 3], andares: [2, 3], opcoes: 4 },
  10: { tipo: 'bloco', colunas: [3, 4], fundo: [3, 4], andares: [2, 4], opcoes: 4 },
};

const SEPARA_MS = 1800;
const ANTES_DO_BOTAO_MS = 700;
const COR_CUBO = 0x3d8fd6;
const COR_ESCONDIDO = 0xf2b134;
const COR_BORDA = 0x0b2747;
const COR_CASA = 0xd5dde8;
const AZIMUTE = 0.65;
const ELEVACAO = 0.6;
const VAO = 0.75; // espaço entre os andares, quando a pilha se separa

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const umDe = (lista) => lista[Math.floor(Math.random() * lista.length)];
const ORDINAIS = ['1º', '2º', '3º', '4º'];

// ---------- Os cubos e quais aparecem ----------

function cubosDe(alturas) {
  const lista = [];
  alturas.forEach((linha, z) => linha.forEach((h, x) => {
    for (let y = 0; y < h; y++) lista.push([x, y, z]);
  }));
  return lista;
}

const direcaoDaCamera = (azimute) => new THREE.Vector3(
  Math.cos(ELEVACAO) * Math.sin(azimute),
  Math.sin(ELEVACAO),
  Math.cos(ELEVACAO) * Math.cos(azimute),
).normalize();

/*
  Quais cubos aparecem de onde a câmera olha: para cada cubo, raios saem
  da câmera em direção a 5 pontos de cada face virada para ela. Se algum
  raio chega nele antes de bater em outro cubo, ele aparece.
*/
export function escondidosDe(cubos, azimute = AZIMUTE) {
  const caixa = new THREE.BoxGeometry(1, 1, 1);
  const grupo = new THREE.Group();
  const malhas = cubos.map(([x, y, z], i) => {
    const m = new THREE.Mesh(caixa);
    m.position.set(x + 0.5, y + 0.5, z + 0.5);
    m.userData.i = i;
    grupo.add(m);
    return m;
  });
  grupo.updateMatrixWorld(true);
  const olhar = direcaoDaCamera(azimute);
  const faces = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]
    .map((n) => new THREE.Vector3(...n)).filter((n) => n.dot(olhar) > 0.01);
  const raio = new THREE.Raycaster();
  const escondidos = new Set();
  const amostras = [[0, 0], [0.38, 0.38], [-0.38, 0.38], [0.38, -0.38], [-0.38, -0.38]];
  malhas.forEach((m, i) => {
    let aparece = false;
    for (const n of faces) {
      // Dois eixos que cruzam a face, para espalhar os pontos nela
      const u = Math.abs(n.y) > 0.5 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      const v = new THREE.Vector3().crossVectors(n, u);
      for (const [a, b] of amostras) {
        const ponto = m.position.clone().addScaledVector(n, 0.5).addScaledVector(u, a).addScaledVector(v, b);
        raio.set(ponto.clone().addScaledVector(olhar, 50), olhar.clone().negate());
        const primeiro = raio.intersectObjects(malhas, false)[0];
        if (primeiro && primeiro.object === m) { aparece = true; break; }
      }
      if (aparece) break;
    }
    if (!aparece) escondidos.add(i);
  });
  caixa.dispose();
  return escondidos;
}

// ---------- As rodadas ----------

function sortearAlturas(params) {
  if (params.tipo === 'bloco') {
    const colunas = entre(...params.colunas);
    const fundo = entre(...params.fundo);
    const andares = entre(...params.andares);
    const lado = Math.max(colunas, fundo);
    const alturas = Array.from({ length: lado }, (_, z) =>
      Array.from({ length: lado }, (__, x) => (x < colunas && z < fundo ? andares : 0)));
    return { alturas, bloco: { colunas, fundo, andares } };
  }
  return { alturas: gerarConstrucao(params.lado, params.lado, entre(...params.cubos), params.altura), bloco: null };
}

export function criarQuadro(params) {
  let melhor = null;
  // Prefere pilhas com algum cubo escondido (é a graça do jogo), menos no nível 1
  for (let tentativa = 0; tentativa < 30; tentativa++) {
    const { alturas, bloco } = sortearAlturas(params);
    const cubos = cubosDe(alturas);
    const escondidos = escondidosDe(cubos);
    melhor = { alturas, bloco, cubos, escondidos };
    if (params.tipo === 'bloco' || escondidos.size > 0 || params.cubos[1] <= 5) break;
  }
  const total = melhor.cubos.length;
  const vistos = total - melhor.escondidos.size;

  // Opções: o total certo; o erro mais comum (contar só o que aparece); e vizinhos
  const candidatos = [vistos, total - 1, total + 1, total - 2, total + 2, total + 3, total - 3]
    .filter((n, i, lista) => n > 0 && n !== total && lista.indexOf(n) === i);
  const erradas = [];
  if (candidatos[0] === vistos && vistos !== total) erradas.push(candidatos.shift());
  while (erradas.length < params.opcoes - 1 && candidatos.length) {
    erradas.push(candidatos.splice(Math.floor(Math.random() * Math.min(3, candidatos.length)), 1)[0]);
  }
  const opcoes = [total, ...erradas].sort((a, b) => a - b);
  return { ...melhor, total, vistos, opcoes, altura: alturaDe(melhor.alturas) };
}

function explicar(quadro) {
  const { bloco, alturas, total, escondidos } = quadro;
  let texto;
  if (bloco) {
    const porAndar = bloco.colunas * bloco.fundo;
    texto = `Cada andar tem ${bloco.colunas} × ${bloco.fundo} = ${porAndar} cubos. `
      + `São ${bloco.andares} andares: ${bloco.andares} × ${porAndar} = ${total} cubos.`;
  } else {
    const porAndar = [];
    for (let y = 0; y < alturaDe(alturas); y++) {
      porAndar.push(alturas.flat().filter((h) => h > y).length);
    }
    texto = porAndar.length === 1
      ? `Um andar só, com ${total} cubos.`
      : `${porAndar.map((n, i) => `${ORDINAIS[i]} andar: ${n}`).join(', ')}. Total: ${total} cubos.`;
  }
  if (escondidos.size) {
    texto += escondidos.size === 1 ? ' O amarelo ficava escondido.' : ` Os ${escondidos.size} amarelos ficavam escondidos.`;
  }
  return texto;
}

export async function iniciar(area, { nivel, som, relogio, rodadas = 10 }) {
  area.innerHTML = `
    <div class="qc">
      <div class="qc-topo">
        <p class="qc-status" id="qc-status" aria-live="polite"></p>
        <p class="qc-rodada" id="qc-rodada"></p>
      </div>
      <div class="qc-palco">
        <canvas class="qc-tela" id="qc-tela" role="img"></canvas>
        <button type="button" class="botao botao-tonal qc-girar qc-girar-esq" id="qc-esq" aria-label="Girar para a esquerda">${ICONE('replay')}</button>
        <button type="button" class="botao botao-tonal qc-girar qc-girar-dir" id="qc-dir" aria-label="Girar para a direita">${ICONE('replay')}</button>
      </div>
      <p class="qc-explica" id="qc-explica" aria-live="polite"></p>
      <div class="qc-opcoes" id="qc-opcoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.qc'),
    status: area.querySelector('#qc-status'),
    rodada: area.querySelector('#qc-rodada'),
    tela: area.querySelector('#qc-tela'),
    esq: area.querySelector('#qc-esq'),
    dir: area.querySelector('#qc-dir'),
    explica: area.querySelector('#qc-explica'),
    opcoes: area.querySelector('#qc-opcoes'),
  };

  let palco;
  try {
    palco = criarPalco(el.tela, relogio);
  } catch {
    el.status.textContent = 'Este celular não consegue mostrar figuras em 3D. Toque em sair e escolha outro jogo.';
    await new Promise((_, falhar) => {
      if (relogio.sinal.aborted) falhar(erroCancelado());
      relogio.sinal.addEventListener('abort', () => falhar(erroCancelado()));
    });
  }

  let podeGirar = false;
  el.esq.addEventListener('click', () => { if (podeGirar && !relogio.pausado) palco.girar(-1); });
  el.dir.addEventListener('click', () => { if (podeGirar && !relogio.pausado) palco.girar(1); });

  const ajuste = criarAjuste(nivel);
  let acertos = 0;
  let erros = 0;
  let pontos = 0;
  const tempos = [];

  try {
    for (let rodada = 1; rodada <= rodadas; rodada++) {
      const nivelRodada = Math.floor(ajuste.nivel);
      const quadro = criarQuadro(NIVEIS[nivelRodada]);
      palco.mostrar(quadro);
      podeGirar = true;

      el.rodada.textContent = `${rodada}/${rodadas}`;
      el.rodada.setAttribute('aria-label', `Pilha ${rodada} de ${rodadas}`);
      el.status.className = 'qc-status';
      el.status.textContent = 'Quantos cubos tem aqui?';
      el.explica.textContent = 'Conte também os que ficam escondidos.';
      el.tela.setAttribute('aria-label', 'Uma pilha de cubos.');
      el.opcoes.innerHTML = '';
      await relogio.esperar(ANTES_DO_BOTAO_MS);
      el.opcoes.innerHTML = quadro.opcoes.map((n) => BOTAO(n, String(n), 'botao-tonal qc-numero')).join('');

      const inicio = relogio.agora();
      const resposta = Number(await aguardarEscolha(el.opcoes, relogio));
      const tempoMs = relogio.agora() - inicio;
      const acertou = resposta === quadro.total;
      podeGirar = false;

      // Marca a certa e a escolhida
      el.opcoes.querySelectorAll('.qc-numero').forEach((b) => {
        const n = Number(b.dataset.valor);
        b.removeAttribute('data-valor');
        b.disabled = true;
        if (n === quadro.total) b.classList.add('certa');
        else if (n === resposta) b.classList.add('escolhida');
      });

      if (acertou) {
        acertos += 1;
        pontos += nivelRodada;
        tempos.push(tempoMs);
        el.status.className = 'qc-status acerto';
        el.status.innerHTML = `${ICONE('check_circle-fill')} <span>Isso! ${quadro.total} cubos.</span>`;
        if (som) tocarAcerto();
      } else {
        erros += 1;
        el.status.textContent = `Quase! São ${quadro.total} cubos.`;
        if (som) tocarErro();
      }
      ajuste.registrar(acertou);
      el.explica.textContent = 'Veja os andares separados…';

      await palco.separar(relogio);
      el.explica.textContent = explicar(quadro);

      el.opcoes.insertAdjacentHTML('afterend', `<div class="qc-acoes" id="qc-acoes">${BOTAO('seguir', rodada < rodadas ? 'Próxima' : 'Ver resultado')}</div>`);
      const acoes = area.querySelector('#qc-acoes');
      while (await aguardarEscolha(acoes, relogio) !== 'seguir');
      acoes.remove();
    }
  } finally {
    palco.desligar();
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((soma, t) => soma + t, 0) / tempos.length)
    : null;

  return { acertos, erros, tempoMedioMs, nivelFinal: ajuste.nivel, pontos, desempate: null };
}

// ---------- O desenho em 3D ----------

function criarPalco(tela, relogio) {
  const desenhista = new THREE.WebGLRenderer({ canvas: tela, antialias: true });
  desenhista.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.0);
  sol.position.set(5, 9, 7);
  cena.add(sol);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const caixa = new THREE.BoxGeometry(0.98, 0.98, 0.98);
  const bordas = new THREE.EdgesGeometry(caixa);
  const placa = new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2);
  const materialCubo = new THREE.MeshLambertMaterial({ color: COR_CUBO });
  const materialEscondido = new THREE.MeshLambertMaterial({ color: COR_CUBO });
  const materialBorda = new THREE.LineBasicMaterial({ color: COR_BORDA });
  const materialCasa = new THREE.MeshLambertMaterial({ color: COR_CASA, side: THREE.DoubleSide });

  let grupo = null;
  let andares = []; // um grupo por andar, para separar
  let quadro = null;
  let azimute = AZIMUTE;
  let separacao = 0; // 0 = junta, 1 = andares separados
  let lado = 3;
  let altura = 1;

  // Enquadramento justo (como no Construa pelas Vistas, D45), contando a separação
  function medidas() {
    const diagonal = lado / Math.SQRT2;
    const alto = altura + (altura - 1) * VAO * separacao;
    return {
      meiaL: diagonal + 0.15,
      meiaA: (alto / 2) * Math.cos(ELEVACAO) + diagonal * Math.sin(ELEVACAO) + 0.15,
    };
  }

  function desenhar() {
    if (!grupo) return;
    const largura = tela.clientWidth;
    const alturaTela = tela.clientHeight;
    if (!largura || !alturaTela) return;
    const razao = desenhista.getPixelRatio();
    if (tela.width !== Math.round(largura * razao) || tela.height !== Math.round(alturaTela * razao)) {
      desenhista.setSize(largura, alturaTela, false);
    }
    const fundo = getComputedStyle(tela).getPropertyValue('--md-sys-color-surface-container-lowest').trim();
    desenhista.setClearColor(new THREE.Color(fundo || '#ffffff'));

    // Separa os andares para cima, mantendo o conjunto no meio da tela
    andares.forEach((a, y) => { a.position.y = y * VAO * separacao; });
    grupo.position.y = -((altura - 1) * VAO * separacao) / 2;

    const { meiaL, meiaA } = medidas();
    const aspecto = largura / alturaTela;
    const meiaAltura = aspecto >= meiaL / meiaA ? meiaA : meiaL / aspecto;
    camera.left = -meiaAltura * aspecto;
    camera.right = meiaAltura * aspecto;
    camera.top = meiaAltura;
    camera.bottom = -meiaAltura;
    camera.position.copy(direcaoDaCamera(azimute).multiplyScalar(20));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    desenhista.render(cena, camera);
  }

  const observador = new ResizeObserver(() => desenhar());
  observador.observe(tela);
  const tema = window.matchMedia?.('(prefers-color-scheme: dark)');
  tema?.addEventListener?.('change', desenhar);

  async function animar(ms, passo) {
    const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduzir) {
      passo(1);
      desenhar();
      await relogio.esperar(500);
      return;
    }
    const inicio = relogio.agora();
    let fim = false;
    const quadroAnimado = () => {
      const t = Math.min(1, (relogio.agora() - inicio) / ms);
      passo(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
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

  let girando = null;

  function transparente(sim) {
    materialCubo.transparent = sim;
    materialCubo.opacity = sim ? 0.28 : 1;
    materialCubo.depthWrite = !sim;
    materialCubo.needsUpdate = true;
  }

  return {
    mostrar(novo) {
      if (grupo) cena.remove(grupo);
      quadro = novo;
      lado = novo.alturas.length;
      altura = novo.altura;
      azimute = AZIMUTE;
      separacao = 0;
      materialEscondido.color.setHex(COR_CUBO);
      transparente(false);
      const centro = new THREE.Vector3(lado / 2, altura / 2, lado / 2);
      grupo = new THREE.Group();
      andares = [...Array(altura)].map(() => new THREE.Group());
      novo.cubos.forEach(([x, y, z], i) => {
        const material = novo.escondidos.has(i) ? materialEscondido : materialCubo;
        const cubo = new THREE.Mesh(caixa, material);
        cubo.position.set(x + 0.5, y + 0.5, z + 0.5).sub(centro);
        const linhas = new THREE.LineSegments(bordas, materialBorda);
        linhas.position.copy(cubo.position);
        andares[y].add(cubo, linhas);
      });
      // O chão quadriculado, preso ao 1º andar
      for (let z = 0; z < lado; z++) {
        for (let x = 0; x < lado; x++) {
          const casa = new THREE.Mesh(placa, materialCasa);
          casa.position.set(x + 0.5, 0.002, z + 0.5).sub(centro);
          andares[0].add(casa);
        }
      }
      grupo.add(...andares);
      cena.add(grupo);
      desenhar();
    },

    // Separa os andares e pinta de amarelo os cubos que não apareciam
    async separar() {
      girando = null;
      const de = azimute;
      // Volta para o lado de onde os escondidos foram calculados
      const para = AZIMUTE + Math.round((de - AZIMUTE) / (Math.PI * 2)) * Math.PI * 2;
      await animar(SEPARA_MS, (p) => {
        azimute = de + (para - de) * p;
        separacao = p;
      });
      materialEscondido.color.setHex(COR_ESCONDIDO);
      // Os azuis ficam meio transparentes: os amarelos aparecem através deles
      if (quadro.escondidos.size) transparente(true);
      desenhar();
    },

    // Gira a câmera 90°, com uma animação curta
    girar(sentido) {
      const de = azimute;
      const para = (girando?.para ?? azimute) + (sentido * Math.PI) / 2;
      const inicio = performance.now();
      const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      girando = { para };
      const passo = () => {
        if (girando?.para !== para) return;
        const t = reduzir ? 1 : Math.min(1, (performance.now() - inicio) / 450);
        azimute = de + (para - de) * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
        desenhar();
        if (t < 1) requestAnimationFrame(passo);
        else girando = null;
      };
      requestAnimationFrame(passo);
    },

    desligar() {
      observador.disconnect();
      tema?.removeEventListener?.('change', desenhar);
      girando = null;
      for (const g of [caixa, bordas, placa]) g.dispose();
      for (const m of [materialCubo, materialEscondido, materialBorda, materialCasa]) m.dispose();
      desenhista.dispose();
      desenhista.forceContextLoss();
    },
  };
}
