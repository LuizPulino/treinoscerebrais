/*
  Pinte o Cubo — lógica do jogo (D47). Categoria Escola.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  Em cima, um molde aberto (planificação) com alguns quadrados coloridos.
  Embaixo, um cubo 3D branco. A pessoa escolhe uma cor e toca nas faces do
  cubo para pintar o cubo que o molde forma, fechado. Botões ← → ↑ ↓ giram
  o cubo para mostrar todas as faces.

  Vale qualquer posição do cubo: a conferência testa os 24 jeitos de virar
  um cubo. O que importa é cada cor no lugar certo em relação às outras.

  Toque (D20): encostar o dedo numa face pinta. Tocar com a mesma cor numa
  face já pintada dela apaga. Sem "perder": "Conferir" marca com X as faces
  diferentes; a pessoa ajusta e confere de novo, ou vê a resposta. O acerto
  (e os pontos) conta quando a primeira conferência já está certa.

  Usa a Three.js (js/lib/three, licença MIT) e os moldes do Fecha o Cubo? (D42).
*/

import * as THREE from '../../js/lib/three/three.module.min.js';
import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { erroCancelado } from '../../js/core/relogio.js';
import { tocarAcerto, tocarErro } from '../../js/core/som.js';
import { moldes, simular, SIMETRIAS, encostar } from '../cubo/cubo.js';

/*
  O que cada nível significa: quantos quadrados do molde são coloridos,
  quantas cores diferentes e que moldes (como no Fecha o Cubo?).
*/
const NIVEIS = {
  1: { faces: 2, cores: 2, moldes: 'cruz' },
  2: { faces: 3, cores: 2, moldes: 'cruz' },
  3: { faces: 3, cores: 3, moldes: 'cruz' },
  4: { faces: 3, cores: 3, moldes: 'todos' },
  5: { faces: 4, cores: 3, moldes: 'cruz' },
  6: { faces: 4, cores: 4, moldes: 'todos' },
  7: { faces: 5, cores: 3, moldes: 'todos' },
  8: { faces: 6, cores: 3, moldes: 'todos' },
  9: { faces: 6, cores: 4, moldes: 'dificeis' },
  10: { faces: 6, cores: 6, moldes: 'dificeis' },
};

/*
  As cores (fixas, como as do 3D nos outros jogos: o WebGL não lê os
  tokens). Cada uma tem nome, para o leitor de tela e para quem confunde cores.
*/
const CORES = [
  { nome: 'vermelho', hex: '#e03131' },
  { nome: 'azul', hex: '#1c7ed6' },
  { nome: 'amarelo', hex: '#f2b134' },
  { nome: 'verde', hex: '#2f9e44' },
  { nome: 'roxo', hex: '#9c36b5' },
  { nome: 'laranja', hex: '#f76707' },
];
const COR_BRANCA = 0xf4f6f9;
const COR_BORDA = 0x0b2747;
const COR_X = 0xc92a2a;
const GIRO_MS = 380;
const VOLTA_MS = 2600;
const AZIMUTE = 0.65;
const ELEVACAO = 0.5;

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

const umDe = (lista) => lista[Math.floor(Math.random() * lista.length)];
const embaralhar = (lista) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};
const chave = (v) => `${v.x},${v.y},${v.z}`;

// As 6 faces do cubo, pelo lado para onde apontam
const LADOS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
  .map((n) => new THREE.Vector3(...n));

// Os 24 jeitos de virar um cubo (rotações de 90°)
const ROTACOES = (() => {
  const achadas = new Map();
  const fila = [new THREE.Quaternion()];
  const passos = [
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2),
  ];
  while (fila.length) {
    const q = fila.pop();
    const k = LADOS.map((n) => chave(n.clone().applyQuaternion(q).round())).join('|');
    if (achadas.has(k)) continue;
    achadas.set(k, q);
    for (const p of passos) fila.push(q.clone().multiply(p));
  }
  return [...achadas.values()];
})();

// ---------- As rodadas ----------

export function criarQuadro({ faces, cores, moldes: tipo }) {
  const celulas = encostar(umDe(moldes()[tipo]).map(umDe(SIMETRIAS)));
  const { normais } = simular(celulas, 0);
  // Quais quadrados ganham cor, e que cor (cada cor usada pelo menos uma vez)
  const pintados = embaralhar([0, 1, 2, 3, 4, 5]).slice(0, faces);
  const paleta = embaralhar(CORES.map((_, i) => i)).slice(0, cores);
  const corDe = pintados.map((_, i) => (i < cores ? paleta[i] : umDe(paleta)));
  const cor = new Array(6).fill(null);
  pintados.forEach((celula, i) => { cor[celula] = corDe[i]; });
  // O cubo certo: cada lado (do cubo dobrado) com a cor do seu quadrado
  const alvo = {};
  for (const n of LADOS) alvo[chave(n)] = null;
  normais.forEach((n, i) => { alvo[chave(n)] = cor[i]; });
  return { celulas, cor, alvo, paleta: [...paleta].sort((a, b) => a - b) };
}

/*
  Confere o cubo da pessoa contra o certo, nos 24 jeitos de virar. Devolve
  se está certo e, no jeito mais parecido, quais lados estão diferentes.
*/
export function conferir(alvo, meu) {
  let melhor = { iguais: -1, diferentes: [] };
  for (const q of ROTACOES) {
    const diferentes = [];
    for (const n of LADOS) {
      const virado = chave(n.clone().applyQuaternion(q).round());
      if (meu[chave(n)] !== alvo[virado]) diferentes.push(chave(n));
    }
    const iguais = 6 - diferentes.length;
    if (iguais > melhor.iguais) melhor = { iguais, diferentes };
  }
  return { certo: melhor.iguais === 6, diferentes: melhor.diferentes };
}

// ---------- O molde (SVG) ----------

function desenharMolde({ celulas, cor }) {
  const colunas = Math.max(...celulas.map((c) => c[0])) + 1;
  const linhas = Math.max(...celulas.map((c) => c[1])) + 1;
  const T = 10;
  const f = 0.5;
  const corpo = celulas.map(([x, y], i) => {
    const preenchida = cor[i] === null ? '' : ` style="fill:${CORES[cor[i]].hex}"`;
    return `<rect class="pc-quadrado${cor[i] === null ? ' pc-branco' : ''}"${preenchida}
      x="${x * T + f}" y="${y * T + f}" width="${T - 2 * f}" height="${T - 2 * f}"/>`;
  }).join('');
  return `<svg class="pc-molde" viewBox="-0.5 -0.5 ${colunas * T + 1} ${linhas * T + 1}" aria-hidden="true">${corpo}</svg>`;
}

function descreverMolde({ cor }) {
  const nomes = cor.filter((c) => c !== null).map((c) => CORES[c].nome);
  return `Um molde aberto de 6 quadrados; ${nomes.length} coloridos: ${nomes.join(', ')}.`;
}

// ---------- O jogo ----------

export async function iniciar(area, { nivel, som, relogio, rodadas = 8 }) {
  area.innerHTML = `
    <div class="pc">
      <div class="pc-topo">
        <p class="pc-status" id="pc-status" aria-live="polite"></p>
        <p class="pc-rodada" id="pc-rodada"></p>
      </div>
      <div class="pc-molde-caixa" id="pc-molde" role="img"></div>
      <div class="pc-palco">
        <canvas class="pc-tela" id="pc-tela" role="img"></canvas>
        <button type="button" class="botao botao-tonal pc-girar pc-cima" data-giro="cima" aria-label="Girar para cima">${ICONE('arrow_forward')}</button>
        <button type="button" class="botao botao-tonal pc-girar pc-baixo" data-giro="baixo" aria-label="Girar para baixo">${ICONE('arrow_forward')}</button>
        <button type="button" class="botao botao-tonal pc-girar pc-esq" data-giro="esquerda" aria-label="Girar para a esquerda">${ICONE('arrow_back')}</button>
        <button type="button" class="botao botao-tonal pc-girar pc-dir" data-giro="direita" aria-label="Girar para a direita">${ICONE('arrow_forward')}</button>
      </div>
      <div class="pc-cores" id="pc-cores" role="group" aria-label="Cores"></div>
      <div class="pc-acoes" id="pc-acoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.pc'),
    status: area.querySelector('#pc-status'),
    rodada: area.querySelector('#pc-rodada'),
    molde: area.querySelector('#pc-molde'),
    tela: area.querySelector('#pc-tela'),
    cores: area.querySelector('#pc-cores'),
    acoes: area.querySelector('#pc-acoes'),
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

  let corAtual = null;
  let travado = false;
  const escolherCor = (indice) => {
    corAtual = indice;
    el.cores.querySelectorAll('.pc-cor').forEach((b) => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.cor) === indice));
    });
  };
  el.cores.addEventListener('click', (e) => {
    const b = e.target.closest('.pc-cor');
    if (b && !travado) escolherCor(Number(b.dataset.cor));
  });
  area.querySelectorAll('.pc-girar').forEach((b) => b.addEventListener('click', () => {
    if (!relogio.pausado) palco.girar(b.dataset.giro);
  }));

  const ajuste = criarAjuste(nivel);
  let acertos = 0;
  let erros = 0;
  let pontos = 0;
  const tempos = [];

  try {
    for (let rodada = 1; rodada <= rodadas; rodada++) {
      const nivelRodada = Math.floor(ajuste.nivel);
      const quadro = criarQuadro(NIVEIS[nivelRodada]);
      const meu = {};
      for (const n of LADOS) meu[chave(n)] = null;
      const pedido = 'Pinte o cubo deste molde.';

      el.rodada.textContent = `${rodada}/${rodadas}`;
      el.rodada.setAttribute('aria-label', `Cubo ${rodada} de ${rodadas}`);
      el.status.className = 'pc-status';
      el.status.textContent = pedido;
      el.molde.innerHTML = desenharMolde(quadro);
      el.molde.setAttribute('aria-label', descreverMolde(quadro));
      el.tela.setAttribute('aria-label', 'Um cubo para pintar. Toque numa face para pintar com a cor escolhida.');
      el.cores.innerHTML = quadro.paleta.map((i) => `
        <button type="button" class="pc-cor" data-cor="${i}" aria-pressed="false"
          aria-label="${CORES[i].nome}" style="--cor:${CORES[i].hex}">
          <span class="pc-amostra" aria-hidden="true"></span><span class="pc-nome">${CORES[i].nome}</span>
        </button>`).join('');
      escolherCor(quadro.paleta[0]);
      travado = false;

      palco.mostrar(meu, (lado) => {
        // Toque numa face: pinta; com a mesma cor, apaga
        if (travado || corAtual === null) return;
        meu[lado] = meu[lado] === corAtual ? null : corAtual;
        palco.pintar(meu, []);
        if (el.status.textContent !== pedido) {
          el.status.className = 'pc-status';
          el.status.textContent = pedido;
        }
      });

      el.acoes.innerHTML = BOTAO('conferir', `${ICONE('check')} Conferir`);
      const inicio = relogio.agora();
      let tentativas = 0;

      for (;;) {
        const escolha = await aguardarEscolha(el.acoes, relogio);
        if (escolha === 'resposta') {
          for (const n of LADOS) meu[chave(n)] = quadro.alvo[chave(n)];
          palco.pintar(meu, []);
          el.status.className = 'pc-status';
          el.status.textContent = 'Este é o cubo certo. Veja girando.';
          break;
        }
        tentativas += 1;
        const resultado = conferir(quadro.alvo, meu);
        if (resultado.certo) {
          palco.pintar(meu, []);
          if (tentativas === 1) {
            acertos += 1;
            pontos += nivelRodada;
            tempos.push(relogio.agora() - inicio);
            ajuste.registrar(true);
          }
          el.status.className = 'pc-status acerto';
          el.status.innerHTML = `${ICONE('check_circle-fill')} <span>${tentativas === 1 ? 'Isso! Está certo.' : 'Agora sim! Está certo.'}</span>`;
          if (som) tocarAcerto();
          break;
        }
        if (tentativas === 1) {
          erros += 1;
          ajuste.registrar(false);
        }
        if (som) tocarErro();
        palco.pintar(meu, resultado.diferentes);
        el.status.className = 'pc-status';
        el.status.textContent = resultado.diferentes.length === 1
          ? 'Quase! Uma face tem X. Gire para achar.'
          : `Quase! ${resultado.diferentes.length} faces têm X. Gire para ver.`;
        el.acoes.innerHTML = BOTAO('conferir', `${ICONE('check')} Conferir`)
          + BOTAO('resposta', 'Ver resposta', 'botao-tonal');
      }

      travado = true;
      el.acoes.innerHTML = '';
      await palco.darVolta(relogio);
      el.acoes.innerHTML = BOTAO('seguir', rodada < rodadas ? 'Próximo' : 'Ver resultado');
      while (await aguardarEscolha(el.acoes, relogio) !== 'seguir');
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

// ---------- O desenho em 3D ----------

function criarPalco(tela, relogio) {
  const desenhista = new THREE.WebGLRenderer({ canvas: tela, antialias: true });
  desenhista.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.9));
  const sol = new THREE.DirectionalLight(0xffffff, 1.4);
  sol.position.set(4, 7, 9);
  cena.add(sol);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(
    20 * Math.cos(ELEVACAO) * Math.sin(AZIMUTE),
    20 * Math.sin(ELEVACAO),
    20 * Math.cos(ELEVACAO) * Math.cos(AZIMUTE),
  );
  camera.lookAt(0, 0, 0);

  // Cada face é uma placa com material próprio (para pintar) e borda
  const placa = new THREE.PlaneGeometry(1, 1);
  const bordas = new THREE.EdgesGeometry(placa);
  const barra = new THREE.PlaneGeometry(0.78, 0.1);
  const materialBorda = new THREE.LineBasicMaterial({ color: COR_BORDA });
  const materialX = new THREE.MeshBasicMaterial({ color: COR_X, side: THREE.DoubleSide });
  const cubo = new THREE.Group();
  const faces = LADOS.map((n) => {
    const material = new THREE.MeshLambertMaterial({ color: COR_BRANCA });
    const face = new THREE.Mesh(placa, material);
    face.position.copy(n).multiplyScalar(0.5);
    // A frente da placa (+z) aponta para fora do cubo
    face.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    face.userData.lado = chave(n);
    face.add(new THREE.LineSegments(bordas, materialBorda));
    // O X das faces erradas (escondido até a conferência)
    const x = new THREE.Group();
    for (const angulo of [Math.PI / 4, -Math.PI / 4]) {
      const b = new THREE.Mesh(barra, materialX);
      b.rotation.z = angulo;
      x.add(b);
    }
    x.position.z = 0.01;
    x.visible = false;
    face.add(x);
    face.userData.x = x;
    cubo.add(face);
    return face;
  });
  cena.add(cubo);

  let aoTocar = null;
  let girando = null;

  function desenhar() {
    const largura = tela.clientWidth;
    const altura = tela.clientHeight;
    if (!largura || !altura) return;
    const razao = desenhista.getPixelRatio();
    if (tela.width !== Math.round(largura * razao) || tela.height !== Math.round(altura * razao)) {
      desenhista.setSize(largura, altura, false);
    }
    const fundo = getComputedStyle(tela).getPropertyValue('--md-sys-color-surface-container-lowest').trim();
    desenhista.setClearColor(new THREE.Color(fundo || '#ffffff'));
    // Cabe o cubo em qualquer posição (meia diagonal = 0,87), com folga
    const meia = 0.92;
    const aspecto = largura / altura;
    camera.left = -meia * Math.max(aspecto, 1);
    camera.right = meia * Math.max(aspecto, 1);
    camera.top = meia * Math.max(1 / aspecto, 1);
    camera.bottom = -meia * Math.max(1 / aspecto, 1);
    camera.updateProjectionMatrix();
    desenhista.render(cena, camera);
  }

  // Toque numa face do cubo
  const raios = new THREE.Raycaster();
  tela.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !aoTocar || relogio.pausado) return;
    e.preventDefault();
    const caixa = tela.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - caixa.left) / caixa.width) * 2 - 1,
      -((e.clientY - caixa.top) / caixa.height) * 2 + 1,
    );
    raios.setFromCamera(ndc, camera);
    const achado = raios.intersectObjects(faces, false)[0];
    if (achado) aoTocar(achado.object.userData.lado);
  });

  const observador = new ResizeObserver(() => desenhar());
  observador.observe(tela);
  const tema = window.matchMedia?.('(prefers-color-scheme: dark)');
  tema?.addEventListener?.('change', desenhar);

  const reduzir = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Eixos dos giros, em relação à tela (a câmera não se mexe)
  const GIROS = {
    direita: [new THREE.Vector3(0, 1, 0), 1],
    esquerda: [new THREE.Vector3(0, 1, 0), -1],
    cima: [new THREE.Vector3(1, 0, 0), -1],
    baixo: [new THREE.Vector3(1, 0, 0), 1],
  };

  return {
    mostrar(meu, tocar) {
      aoTocar = tocar;
      girando = null;
      cubo.quaternion.identity();
      this.pintar(meu, []);
    },

    pintar(meu, diferentes) {
      for (const face of faces) {
        const c = meu[face.userData.lado];
        face.material.color.set(c === null ? COR_BRANCA : CORES[c].hex);
        face.userData.x.visible = diferentes.includes(face.userData.lado);
      }
      desenhar();
    },

    // Gira o cubo 90° (giros seguidos se somam)
    girar(qual) {
      const [eixo, sentido] = GIROS[qual];
      const de = cubo.quaternion.clone();
      const base = girando ? girando.para : de;
      const para = new THREE.Quaternion().setFromAxisAngle(eixo, (sentido * Math.PI) / 2).multiply(base);
      const inicio = performance.now();
      girando = { para };
      const passo = () => {
        if (girando?.para !== para) return;
        const t = reduzir() ? 1 : Math.min(1, (performance.now() - inicio) / GIRO_MS);
        cubo.quaternion.slerpQuaternions(de, para, t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
        desenhar();
        if (t < 1) requestAnimationFrame(passo);
        else girando = null;
      };
      requestAnimationFrame(passo);
    },

    // Uma volta inteira, inclinada, para mostrar as faces de cima e de baixo
    async darVolta() {
      girando = null;
      const de = cubo.quaternion.clone();
      const eixo = new THREE.Vector3(1, 1, 0).normalize();
      if (reduzir()) {
        await relogio.esperar(400);
        return;
      }
      const inicio = relogio.agora();
      let fim = false;
      const passo = () => {
        const t = Math.min(1, (relogio.agora() - inicio) / VOLTA_MS);
        const suave = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        cubo.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(eixo, suave * Math.PI * 2).multiply(de));
        desenhar();
        if (!fim) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
      try {
        await relogio.esperar(VOLTA_MS + 50);
      } finally {
        fim = true;
      }
      cubo.quaternion.copy(de);
      desenhar();
    },

    desligar() {
      observador.disconnect();
      tema?.removeEventListener?.('change', desenhar);
      girando = null;
      for (const g of [placa, bordas, barra]) g.dispose();
      for (const f of faces) f.material.dispose();
      for (const m of [materialBorda, materialX]) m.dispose();
      desenhista.dispose();
      desenhista.forceContextLoss();
    },
  };
}
