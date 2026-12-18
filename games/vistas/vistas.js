/*
  Vistas — lógica do jogo (D43). Categoria Escola.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  Uma construção de cubos em 3D e uma seta laranja que mostra de onde se
  olha (de cima, de frente ou da direita). A pessoa escolhe, entre 3 ou 4
  desenhos, qual é a vista. Dá para girar a construção arrastando o dedo.
  Sem tempo para responder (D23 e D25). Depois da resposta, a câmera vai
  devagar até o lugar da seta, e a construção vira o desenho certo.

  A construção é um "mapa de alturas": quantos cubos empilhados em cada casa
  do chão. As vistas saem desse mapa, e as opções erradas são vistas de
  construções parecidas (um cubo a mais ou a menos) ou a vista espelhada.

  Usa a Three.js (js/lib/three, licença MIT), como o Mesma Figura? (D38).
*/

import * as THREE from '../../js/lib/three/three.module.min.js';
import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { erroCancelado } from '../../js/core/relogio.js';
import { tocarAcerto, tocarErro } from '../../js/core/som.js';

/*
  O que cada nível significa: tamanho do chão (colunas × fundo), quantos
  cubos, altura máxima, que vistas podem ser pedidas, quantas opções e se
  as opções erradas são parecidas com a certa.
*/
const NIVEIS = {
  1: { colunas: 3, fundo: 3, cubos: [4, 5], altura: 2, vistas: ['cima'], opcoes: 3, parecidas: false },
  2: { colunas: 3, fundo: 3, cubos: [4, 5], altura: 2, vistas: ['frente'], opcoes: 3, parecidas: false },
  3: { colunas: 3, fundo: 3, cubos: [5, 6], altura: 2, vistas: ['cima', 'frente'], opcoes: 3, parecidas: true },
  4: { colunas: 3, fundo: 3, cubos: [6, 7], altura: 3, vistas: ['cima', 'frente', 'direita'], opcoes: 4, parecidas: false },
  5: { colunas: 3, fundo: 3, cubos: [7, 8], altura: 3, vistas: ['cima', 'frente', 'direita'], opcoes: 4, parecidas: true },
  6: { colunas: 4, fundo: 3, cubos: [8, 9], altura: 3, vistas: ['cima', 'frente', 'direita'], opcoes: 4, parecidas: true },
  7: { colunas: 4, fundo: 4, cubos: [9, 10], altura: 3, vistas: ['cima', 'frente', 'direita'], opcoes: 4, parecidas: true },
  8: { colunas: 4, fundo: 4, cubos: [10, 12], altura: 3, vistas: ['frente', 'direita'], opcoes: 4, parecidas: true },
  9: { colunas: 4, fundo: 4, cubos: [12, 13], altura: 4, vistas: ['cima', 'frente', 'direita'], opcoes: 4, parecidas: true },
  10: { colunas: 4, fundo: 4, cubos: [13, 15], altura: 4, vistas: ['frente', 'direita'], opcoes: 4, parecidas: true },
};

const NOMES = { cima: 'de cima', frente: 'de frente', direita: 'da direita' };
const CAMERA_MS = 2400;
const ANTES_DO_BOTAO_MS = 600;
const COR_CUBO = 0x3d8fd6;
const COR_BORDA = 0x0b2747;
const COR_SETA = 0xe8590c;
const COR_CHAO = 0x9aa6b8;
// Posição da câmera antes da resposta: de frente e à direita, um pouco de cima
const AZIMUTE_INICIAL = 0.65;
const ELEVACAO_INICIAL = 0.6;
const ALVOS = {
  cima: { azimute: 0, elevacao: Math.PI / 2 - 0.0005 },
  frente: { azimute: 0, elevacao: 0 },
  direita: { azimute: Math.PI / 2, elevacao: 0 },
};

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

const LETRAS = ['A', 'B', 'C', 'D'];

export async function iniciar(area, { nivel, som, relogio, rodadas = 10 }) {
  area.innerHTML = `
    <div class="vis">
      <p class="vis-rodada" id="vis-rodada"></p>
      <p class="vis-status" id="vis-status" aria-live="polite"></p>
      <div class="vis-palco">
        <canvas class="vis-tela" id="vis-tela" role="img"></canvas>
      </div>
      <div class="vis-opcoes" id="vis-opcoes"></div>
      <div class="vis-acoes" id="vis-acoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.vis'),
    rodada: area.querySelector('#vis-rodada'),
    status: area.querySelector('#vis-status'),
    tela: area.querySelector('#vis-tela'),
    opcoes: area.querySelector('#vis-opcoes'),
    acoes: area.querySelector('#vis-acoes'),
  };

  let palco;
  try {
    palco = criarPalco(el.tela);
  } catch {
    // Celular sem 3D (WebGL): avisa e espera a pessoa sair pelo botão da moldura
    el.status.textContent = 'Este celular não consegue mostrar figuras em 3D. Toque em sair e escolha outro jogo.';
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
      palco.mostrar(quadro);

      el.rodada.textContent = `Construção ${rodada} de ${rodadas}`;
      el.status.className = 'vis-status';
      el.status.textContent = `Qual é a vista ${NOMES[quadro.vista]}?`;
      el.tela.setAttribute('aria-label',
        `Uma construção de ${quadro.total} cubos. A seta mostra a vista ${NOMES[quadro.vista]}.`);
      el.acoes.innerHTML = '';
      el.opcoes.innerHTML = quadro.opcoes.map((desenho, i) => `
        <button type="button" class="vis-opcao" data-valor="${i}" aria-label="Desenho ${LETRAS[i]}">
          ${desenharVista(desenho, quadro.vista)}
          <span class="vis-letra" aria-hidden="true">${LETRAS[i]}</span>
        </button>`).join('');
      el.opcoes.classList.remove('respondido');
      const botoes = [...el.opcoes.querySelectorAll('.vis-opcao')];
      // Para um toque duplo não responder sem querer
      botoes.forEach((b) => { b.disabled = true; });
      await relogio.esperar(ANTES_DO_BOTAO_MS);
      botoes.forEach((b) => { b.disabled = false; });
      palco.permitirGiro(true);

      const inicio = relogio.agora();
      const resposta = Number(await aguardarEscolha(el.opcoes, relogio));
      const tempoMs = relogio.agora() - inicio;
      const acertou = resposta === quadro.certa;
      palco.permitirGiro(false);

      // Marca a certa (e a escolhida, se errou); as opções deixam de ser botões
      el.opcoes.classList.add('respondido');
      botoes.forEach((b, i) => {
        b.removeAttribute('data-valor');
        b.disabled = true;
        if (i === quadro.certa) b.classList.add('certa');
        else if (i === resposta) b.classList.add('escolhida');
      });

      if (acertou) {
        acertos += 1;
        pontos += nivelRodada;
        tempos.push(tempoMs);
        el.status.className = 'vis-status acerto';
        el.status.innerHTML = `${ICONE('check_circle-fill')} <span>Isso! Veja pela seta…</span>`;
        if (som) tocarAcerto();
      } else {
        erros += 1;
        el.status.textContent = `Quase! A certa é a ${LETRAS[quadro.certa]}. Veja pela seta…`;
        if (som) tocarErro();
      }
      ajuste.registrar(acertou);

      await palco.irParaVista(relogio);

      const explicacao = `Olhando ${NOMES[quadro.vista]}, a construção fica igual ao desenho ${LETRAS[quadro.certa]}.`;
      if (acertou) {
        el.status.innerHTML = `${ICONE('check_circle-fill')} <span>${explicacao}</span>`;
      } else {
        el.status.textContent = explicacao;
      }

      // A pessoa olha o resultado o quanto quiser
      el.acoes.innerHTML = BOTAO('seguir', rodada < rodadas ? 'Próxima' : 'Ver resultado');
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

// ---------- As construções (mapa de alturas) ----------

const umDe = (lista) => lista[Math.floor(Math.random() * lista.length)];
const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const embaralhar = (lista) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

// alturas[z][x]: z = 0 é o fundo, z = fundo - 1 é a frente
export function gerarConstrucao(colunas, fundo, cubos, alturaMax) {
  const alturas = Array.from({ length: fundo }, () => Array(colunas).fill(0));
  alturas[Math.floor(fundo / 2)][Math.floor(colunas / 2)] = 1;
  let total = 1;
  while (total < cubos) {
    // Casas que podem receber um cubo: vizinhas do que já existe, ou em cima
    const possiveis = [];
    for (let z = 0; z < fundo; z++) {
      for (let x = 0; x < colunas; x++) {
        const h = alturas[z][x];
        if (h >= alturaMax) continue;
        const vizinha = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) =>
          (alturas[z + dz]?.[x + dx] || 0) > 0);
        if (h > 0 || vizinha) possiveis.push([x, z]);
      }
    }
    const [x, z] = umDe(possiveis);
    alturas[z][x] += 1;
    total += 1;
  }
  return alturas;
}

export const alturaDe = (alturas) => Math.max(...alturas.flat());

/*
  As vistas, como grades de 0 e 1 (linhas de cima para baixo):
  - cima: o chão visto de cima, com a frente embaixo;
  - frente: olhando da frente, a coluna mais alta de cada x;
  - direita: olhando da direita; a frente fica à esquerda do desenho.
*/
export function vistaDe(alturas, vista, altura) {
  const fundo = alturas.length;
  const colunas = alturas[0].length;
  if (vista === 'cima') return alturas.map((linha) => linha.map((h) => (h > 0 ? 1 : 0)));
  if (vista === 'frente') {
    const topo = [...Array(colunas)].map((_, x) => Math.max(...alturas.map((l) => l[x])));
    return [...Array(altura)].map((_, i) => topo.map((h) => (h >= altura - i ? 1 : 0)));
  }
  const topo = [...Array(fundo)].map((_, z) => Math.max(...alturas[fundo - 1 - z]));
  return [...Array(altura)].map((_, i) => topo.map((h) => (h >= altura - i ? 1 : 0)));
}

const texto = (grade) => grade.map((l) => l.join('')).join('/');
const espelhar = (grade) => grade.map((l) => [...l].reverse());
const ehVazia = (grade) => grade.every((l) => l.every((v) => v === 0));

// Um cubo a mais ou a menos, sem deixar cubo voando
function vizinhaDe(alturas, alturaMax) {
  const nova = alturas.map((l) => [...l]);
  const casas = [];
  nova.forEach((l, z) => l.forEach((h, x) => casas.push([x, z, h])));
  if (Math.random() < 0.5) {
    const [x, z] = umDe(casas.filter(([, , h]) => h > 0));
    nova[z][x] -= 1;
  } else {
    const [x, z] = umDe(casas.filter(([, , h]) => h < alturaMax));
    nova[z][x] += 1;
  }
  return nova;
}

export function criarQuadro({ colunas, fundo, cubos, altura: alturaMax, vistas, opcoes: quantas, parecidas }) {
  for (let tentativa = 0; tentativa < 200; tentativa++) {
    const vista = umDe(vistas);
    const alturas = gerarConstrucao(colunas, fundo, entre(...cubos), alturaMax);
    const altura = alturaDe(alturas);
    const certa = vistaDe(alturas, vista, altura);
    // Vista sem graça (tudo cheio): sorteia outra construção
    const cheia = certa.every((l) => l.every((v) => v === 1));
    if (cheia) continue;

    const usadas = new Set([texto(certa)]);
    const erradas = [];
    const tentar = (grade) => {
      if (!grade || ehVazia(grade) || erradas.length >= quantas - 1) return;
      const k = texto(grade);
      if (usadas.has(k)) return;
      usadas.add(k);
      erradas.push(grade);
    };

    if (parecidas) {
      // A vista espelhada e vistas de construções quase iguais
      tentar(espelhar(certa));
      for (let i = 0; i < 60 && erradas.length < quantas - 1; i++) {
        tentar(vistaDe(vizinhaDe(alturas, alturaMax), vista, altura));
      }
    } else {
      // Vistas de outras construções, bem diferentes
      for (let i = 0; i < 60 && erradas.length < quantas - 1; i++) {
        const outra = gerarConstrucao(colunas, fundo, entre(...cubos), alturaMax);
        const grade = vistaDe(outra, vista, altura);
        const diferencas = grade.flat().filter((v, j) => v !== certa.flat()[j]).length;
        if (diferencas >= 2) tentar(grade);
      }
    }
    if (erradas.length < quantas - 1) continue;

    const todas = embaralhar([certa, ...erradas]);
    return {
      vista, alturas, altura,
      total: alturas.flat().reduce((s, h) => s + h, 0),
      opcoes: todas,
      certa: todas.indexOf(certa),
    };
  }
  throw new Error('Não consegui montar uma construção');
}

// ---------- Os desenhos das opções (SVG) ----------

function desenharVista(grade, vista) {
  const linhas = grade.length;
  const colunas = grade[0].length;
  const lado = Math.max(linhas, colunas);
  const T = 10;
  const folga = 0.8;
  // Centralizado num quadrado, para todas as opções terem o mesmo tamanho
  const x0 = ((lado - colunas) * T) / 2;
  // Vistas de frente e da direita ficam apoiadas no chão (embaixo)
  const y0 = vista === 'cima' ? ((lado - linhas) * T) / 2 : (lado - linhas) * T;
  let corpo = '';
  grade.forEach((linha, i) => linha.forEach((v, j) => {
    corpo += `<rect class="${v ? 'vis-cheia' : 'vis-vazia'}" x="${x0 + j * T + folga}" y="${y0 + i * T + folga}"
      width="${T - folga * 2}" height="${T - folga * 2}" rx="1"/>`;
  }));
  return `<svg class="vis-desenho" viewBox="-1 -1 ${lado * T + 2} ${lado * T + 2}" aria-hidden="true">${corpo}</svg>`;
}

// ---------- O desenho em 3D ----------

function criarPalco(tela) {
  const desenhista = new THREE.WebGLRenderer({ canvas: tela, antialias: true });
  desenhista.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.0);
  sol.position.set(5, 9, 7);
  cena.add(sol);

  // Câmera sem perspectiva: de frente, a construção vira exatamente o desenho
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const caixa = new THREE.BoxGeometry(0.98, 0.98, 0.98);
  const bordas = new THREE.EdgesGeometry(caixa);
  const material = new THREE.MeshLambertMaterial({ color: COR_CUBO });
  const materialBorda = new THREE.LineBasicMaterial({ color: COR_BORDA });
  const materialChao = new THREE.LineBasicMaterial({ color: COR_CHAO });
  const materialSeta = new THREE.MeshLambertMaterial({ color: COR_SETA });
  const geometrias = [caixa, bordas];

  const giro = new THREE.Object3D();
  cena.add(giro);
  let grupo = null;
  let seta = null;
  let quadro = null;
  let azimute = AZIMUTE_INICIAL;
  let elevacao = ELEVACAO_INICIAL;
  let raio = 3;

  function montar(novo) {
    const g = new THREE.Group();
    const fundo = novo.alturas.length;
    const colunas = novo.alturas[0].length;
    // Centro da construção na origem
    const cx = colunas / 2;
    const cz = fundo / 2;
    const cy = novo.altura / 2;
    novo.alturas.forEach((linha, z) => linha.forEach((h, x) => {
      for (let y = 0; y < h; y++) {
        const p = new THREE.Vector3(x + 0.5 - cx, y + 0.5 - cy, z + 0.5 - cz);
        const cubo = new THREE.Mesh(caixa, material);
        cubo.position.copy(p);
        const linhas = new THREE.LineSegments(bordas, materialBorda);
        linhas.position.copy(p);
        g.add(cubo, linhas);
      }
    }));

    // Grade do chão: mostra as casas vazias e onde fica a frente
    const pontos = [];
    for (let x = 0; x <= colunas; x++) pontos.push(x - cx, -cy, -cz, x - cx, -cy, fundo - cz);
    for (let z = 0; z <= fundo; z++) pontos.push(-cx, -cy, z - cz, colunas - cx, -cy, z - cz);
    const chaoGeo = new THREE.BufferGeometry();
    chaoGeo.setAttribute('position', new THREE.Float32BufferAttribute(pontos, 3));
    geometrias.push(chaoGeo);
    g.add(new THREE.LineSegments(chaoGeo, materialChao));

    // Seta laranja: de onde se olha
    const s = new THREE.Group();
    const corpoGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.9, 16);
    const pontaGeo = new THREE.ConeGeometry(0.26, 0.5, 24);
    geometrias.push(corpoGeo, pontaGeo);
    const corpo = new THREE.Mesh(corpoGeo, materialSeta);
    corpo.position.y = 0.45;
    const ponta = new THREE.Mesh(pontaGeo, materialSeta);
    ponta.position.y = -0.25;
    ponta.rotation.x = Math.PI; // aponta para baixo (-y)
    s.add(corpo, ponta);
    // Montada apontando para -y; gira para apontar para a construção
    const longe = 0.9;
    if (novo.vista === 'cima') {
      s.position.set(0, cy + longe, 0);
    } else if (novo.vista === 'frente') {
      s.rotation.x = -Math.PI / 2; // aponta para -z
      s.position.set(0, 0, cz + longe);
    } else {
      s.rotation.z = -Math.PI / 2; // aponta para -x
      s.position.set(cx + longe, 0, 0);
    }
    g.add(s);
    seta = s;

    raio = Math.hypot(colunas, fundo, novo.altura) / 2 + longe + 0.6;
    return g;
  }

  function desenhar() {
    if (!grupo) return;
    const largura = tela.clientWidth;
    const altura = tela.clientHeight;
    if (!largura || !altura) return;
    const razao = desenhista.getPixelRatio();
    if (tela.width !== Math.round(largura * razao) || tela.height !== Math.round(altura * razao)) {
      desenhista.setSize(largura, altura, false);
    }
    const fundo = getComputedStyle(tela).getPropertyValue('--md-sys-color-surface-container-lowest').trim();
    desenhista.setClearColor(new THREE.Color(fundo || '#ffffff'));

    const aspecto = largura / altura;
    const meiaAltura = aspecto >= 1 ? raio : raio / aspecto;
    camera.left = -meiaAltura * aspecto;
    camera.right = meiaAltura * aspecto;
    camera.top = meiaAltura;
    camera.bottom = -meiaAltura;
    const d = 20;
    camera.position.set(
      d * Math.cos(elevacao) * Math.sin(azimute),
      d * Math.sin(elevacao),
      d * Math.cos(elevacao) * Math.cos(azimute),
    );
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    desenhista.render(cena, camera);
  }

  // Arrastar o dedo gira a construção (só antes da resposta)
  let podeGirar = false;
  let arrasto = null;
  tela.addEventListener('pointerdown', (e) => {
    if (!podeGirar || !e.isPrimary) return;
    arrasto = { x: e.clientX, giro: giro.rotation.y };
    tela.setPointerCapture?.(e.pointerId);
  });
  tela.addEventListener('pointermove', (e) => {
    if (!arrasto || !podeGirar) return;
    giro.rotation.y = arrasto.giro + ((e.clientX - arrasto.x) / Math.max(tela.clientWidth, 1)) * Math.PI * 1.5;
    desenhar();
  });
  const soltar = () => { arrasto = null; };
  tela.addEventListener('pointerup', soltar);
  tela.addEventListener('pointercancel', soltar);

  const observador = new ResizeObserver(() => desenhar());
  observador.observe(tela);
  const tema = window.matchMedia?.('(prefers-color-scheme: dark)');
  tema?.addEventListener?.('change', desenhar);

  function limpar() {
    if (grupo) giro.remove(grupo);
    for (const g of geometrias.splice(2)) g.dispose();
  }

  return {
    mostrar(novo) {
      limpar();
      quadro = novo;
      grupo = montar(novo);
      giro.add(grupo);
      giro.rotation.y = 0;
      azimute = AZIMUTE_INICIAL;
      elevacao = ELEVACAO_INICIAL;
      desenhar();
    },

    permitirGiro(sim) {
      podeGirar = sim;
      if (!sim) arrasto = null;
    },

    // A câmera vai devagar até o lugar da seta (e o giro do dedo volta a zero)
    async irParaVista(relogio) {
      seta.visible = false;
      const alvo = ALVOS[quadro.vista];
      const de = { azimute, elevacao, giro: giro.rotation.y };
      // O giro do dedo volta pelo caminho mais curto
      const giroFinal = Math.round(de.giro / (Math.PI * 2)) * Math.PI * 2;
      const passo = (p) => {
        azimute = THREE.MathUtils.lerp(de.azimute, alvo.azimute, p);
        elevacao = THREE.MathUtils.lerp(de.elevacao, alvo.elevacao, p);
        giro.rotation.y = THREE.MathUtils.lerp(de.giro, giroFinal, p);
      };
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
        const t = Math.min(1, (relogio.agora() - inicio) / CAMERA_MS);
        passo(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
        desenhar();
        if (!fim) requestAnimationFrame(quadroAnimado);
      };
      requestAnimationFrame(quadroAnimado);
      try {
        await relogio.esperar(CAMERA_MS + 50);
      } finally {
        fim = true;
      }
      passo(1);
      desenhar();
    },

    desligar() {
      observador.disconnect();
      tema?.removeEventListener?.('change', desenhar);
      limpar();
      for (const g of geometrias) g.dispose();
      for (const m of [material, materialBorda, materialChao, materialSeta]) m.dispose();
      desenhista.dispose();
      desenhista.forceContextLoss();
    },
  };
}
