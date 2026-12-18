/*
  Construa pelas Vistas — lógica do jogo (D45). Categoria Escola.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  O caminho inverso do Vistas (D43): a pessoa monta uma construção de cubos
  tocando nas casas de um chão em 3D.
  - Níveis 1 a 3: copia um modelo 3D que aparece em cima.
  - Níveis 4 a 10: recebe só os desenhos (de cima, de frente e da direita)
    e monta uma construção que combine com eles. Vale qualquer construção
    que tenha as mesmas vistas.

  Toque (D20): encostar o dedo numa casa (ou numa pilha) põe um cubo ali;
  com "Tirar" ligado, tira. Girar é por botões de 90°, nunca arrastando,
  para o toque de pôr cubo não se confundir com o gesto de girar.

  Sem "perder" (D23 e D25): se a conferência mostrar diferenças, a pessoa
  ajusta e confere de novo, ou pede para ver a resposta. O acerto (e os
  pontos) conta quando a primeira conferência já está certa.
*/

import * as THREE from '../../js/lib/three/three.module.min.js';
import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { erroCancelado } from '../../js/core/relogio.js';
import { tocarAcerto, tocarErro } from '../../js/core/som.js';
import { gerarConstrucao, alturaDe, vistaDe } from '../vistas/vistas.js';

/*
  O que cada nível significa: modo ('copiar' ou 'vistas'), tamanho do chão,
  quantos cubos tem a construção certa, altura máxima e que desenhos aparecem.
*/
const NIVEIS = {
  1: { modo: 'copiar', lado: 3, cubos: [3, 4], altura: 2 },
  2: { modo: 'copiar', lado: 3, cubos: [5, 6], altura: 2 },
  3: { modo: 'copiar', lado: 3, cubos: [6, 8], altura: 3 },
  4: { modo: 'vistas', lado: 3, cubos: [4, 5], altura: 2, vistas: ['cima', 'frente'] },
  5: { modo: 'vistas', lado: 3, cubos: [5, 6], altura: 2, vistas: ['cima', 'frente', 'direita'] },
  6: { modo: 'vistas', lado: 3, cubos: [6, 8], altura: 3, vistas: ['cima', 'frente', 'direita'] },
  7: { modo: 'vistas', lado: 3, cubos: [8, 10], altura: 3, vistas: ['cima', 'frente', 'direita'] },
  8: { modo: 'vistas', lado: 4, cubos: [7, 9], altura: 3, vistas: ['cima', 'frente', 'direita'] },
  9: { modo: 'vistas', lado: 4, cubos: [9, 11], altura: 3, vistas: ['cima', 'frente', 'direita'] },
  10: { modo: 'vistas', lado: 4, cubos: [11, 13], altura: 4, vistas: ['cima', 'frente', 'direita'] },
};

const NOMES = { cima: 'De cima', frente: 'De frente', direita: 'Da direita' };
const GIRO_MS = 450;
const COR_CUBO = 0x3d8fd6;
const COR_MODELO = 0x7c8ea6;
const COR_BORDA = 0x0b2747;
const COR_CASA = 0xd5dde8;
const COR_CASA_ERRADA = 0xf0a39b;
const COR_ERRADO = 0xd9534f;
const COR_SETA = 0xe8590c;
const ELEVACAO = 0.62;
const AZIMUTE = 0.65;

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export function criarQuadro({ modo, lado, cubos, altura, vistas = [] }) {
  for (let tentativa = 0; tentativa < 100; tentativa++) {
    const alvo = gerarConstrucao(lado, lado, entre(...cubos), altura);
    const h = alturaDe(alvo);
    // Vista toda cheia não ajuda: sorteia outra
    if (vistas.some((v) => vistaDe(alvo, v, h).every((l) => l.every((c) => c === 1)))) continue;
    return { modo, lado, altura, vistas, alvo };
  }
  return { modo, lado, altura, vistas, alvo: gerarConstrucao(lado, lado, cubos[0], altura) };
}

/*
  Confere a construção da pessoa. Copiar: casa por casa. Vistas: cada
  desenho, quadradinho por quadradinho (vale qualquer construção com as
  mesmas vistas). Devolve o que está diferente, para marcar.
*/
export function conferir(quadro, minha) {
  if (quadro.modo === 'copiar') {
    const erradas = [];
    quadro.alvo.forEach((linha, z) => linha.forEach((h, x) => {
      if (minha[z][x] !== h) erradas.push([x, z]);
    }));
    return { certo: erradas.length === 0, erradas };
  }
  const hAlvo = alturaDe(quadro.alvo);
  const hMinha = alturaDe(minha);
  const maisAlta = hMinha > hAlvo;
  const diferencas = {};
  for (const v of quadro.vistas) {
    const a = vistaDe(quadro.alvo, v, hAlvo);
    // Na mesma altura dos desenhos (pilha mais alta aparece como cheia)
    const m = vistaDe(minha, v, hAlvo);
    const lista = [];
    a.forEach((linha, i) => linha.forEach((c, j) => { if (m[i][j] !== c) lista.push(`${i},${j}`); }));
    diferencas[v] = lista;
  }
  const certo = !maisAlta && quadro.vistas.every((v) => diferencas[v].length === 0);
  return { certo, diferencas, maisAlta };
}

// Desenho de uma vista (SVG); `erradas` marca quadradinhos diferentes
function desenharVista(grade, vista, erradas = []) {
  const linhas = grade.length;
  const colunas = grade[0].length;
  const lado = Math.max(linhas, colunas);
  const T = 10;
  const f = 0.8;
  const x0 = ((lado - colunas) * T) / 2;
  const y0 = vista === 'cima' ? ((lado - linhas) * T) / 2 : (lado - linhas) * T;
  const marcadas = new Set(erradas);
  let corpo = '';
  grade.forEach((linha, i) => linha.forEach((v, j) => {
    const classe = (v ? 'cv-cheia' : 'cv-vazia') + (marcadas.has(`${i},${j}`) ? ' cv-errada' : '');
    corpo += `<rect class="${classe}" x="${x0 + j * T + f}" y="${y0 + i * T + f}" width="${T - f * 2}" height="${T - f * 2}" rx="1"/>`;
  }));
  return `<svg class="cv-desenho" viewBox="-1 -1 ${lado * T + 2} ${lado * T + 2}" aria-hidden="true">${corpo}</svg>`;
}

export async function iniciar(area, { nivel, som, relogio, rodadas = 8 }) {
  area.innerHTML = `
    <div class="cv">
      <div class="cv-topo">
        <p class="cv-status" id="cv-status" aria-live="polite"></p>
        <p class="cv-rodada" id="cv-rodada"></p>
      </div>
      <div class="cv-vistas" id="cv-vistas"></div>
      <div class="cv-palco" id="cv-palco">
        <canvas class="cv-tela" id="cv-tela" role="img"></canvas>
        <span class="cv-rotulo cv-rotulo-modelo" aria-hidden="true">Modelo</span>
        <span class="cv-rotulo cv-rotulo-sua" aria-hidden="true">Sua construção</span>
      </div>
      <div class="cv-controles">
        <button type="button" class="botao botao-tonal cv-girar" id="cv-esq" aria-label="Girar para a esquerda">${ICONE('replay')}</button>
        <button type="button" class="botao cv-modo" id="cv-por" aria-pressed="true">Pôr</button>
        <button type="button" class="botao botao-tonal cv-modo" id="cv-tirar" aria-pressed="false">Tirar</button>
        <button type="button" class="botao botao-tonal cv-girar cv-girar-dir" id="cv-dir" aria-label="Girar para a direita">${ICONE('replay')}</button>
      </div>
      <div class="cv-acoes" id="cv-acoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.cv'),
    rodada: area.querySelector('#cv-rodada'),
    status: area.querySelector('#cv-status'),
    vistas: area.querySelector('#cv-vistas'),
    palco: area.querySelector('#cv-palco'),
    tela: area.querySelector('#cv-tela'),
    por: area.querySelector('#cv-por'),
    tirar: area.querySelector('#cv-tirar'),
    esq: area.querySelector('#cv-esq'),
    dir: area.querySelector('#cv-dir'),
    acoes: area.querySelector('#cv-acoes'),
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

  // Pôr ou tirar cubos
  let tirando = false;
  const escolherModo = (tirar) => {
    tirando = tirar;
    el.por.setAttribute('aria-pressed', String(!tirar));
    el.tirar.setAttribute('aria-pressed', String(tirar));
    el.por.classList.toggle('botao-tonal', tirar);
    el.tirar.classList.toggle('botao-tonal', !tirar);
  };
  el.por.addEventListener('click', () => escolherModo(false));
  el.tirar.addEventListener('click', () => escolherModo(true));
  el.esq.addEventListener('click', () => { if (!relogio.pausado) palco.girar(-1); });
  el.dir.addEventListener('click', () => { if (!relogio.pausado) palco.girar(1); });

  const ajuste = criarAjuste(nivel);
  let acertos = 0;
  let erros = 0;
  let pontos = 0;
  const tempos = [];

  const mostrarVistas = (quadro, resultado) => {
    if (quadro.modo !== 'vistas') { el.vistas.innerHTML = ''; return; }
    const h = alturaDe(quadro.alvo);
    el.vistas.innerHTML = quadro.vistas.map((v) => `
      <figure class="cv-vista">
        ${desenharVista(vistaDe(quadro.alvo, v, h), v, resultado?.diferencas?.[v])}
        <figcaption>${NOMES[v]}</figcaption>
      </figure>`).join('');
  };

  try {
    for (let rodada = 1; rodada <= rodadas; rodada++) {
      const nivelRodada = Math.floor(ajuste.nivel);
      const quadro = criarQuadro(NIVEIS[nivelRodada]);
      const minha = quadro.alvo.map((l) => l.map(() => 0));
      escolherModo(false);

      el.palco.classList.toggle('copiar', quadro.modo === 'copiar');
      el.jogo.classList.toggle('com-vistas', quadro.modo === 'vistas');
      mostrarVistas(quadro);
      const pedido = quadro.modo === 'copiar'
        ? 'Monte igual ao modelo.'
        : 'Monte com estas vistas. A seta laranja é a frente.';
      el.rodada.textContent = `${rodada}/${rodadas}`;
      el.rodada.setAttribute('aria-label', `Construção ${rodada} de ${rodadas}`);
      el.status.className = 'cv-status';
      el.status.textContent = pedido;
      el.tela.setAttribute('aria-label', quadro.modo === 'copiar'
        ? 'Em cima, o modelo. Embaixo, o chão quadriculado da sua construção.'
        : 'O chão quadriculado da sua construção, com uma seta laranja na frente.');

      palco.mostrar(quadro, minha, (x, z) => {
        // Toque numa casa: põe ou tira um cubo
        const h = minha[z][x];
        if (tirando) {
          if (h > 0) minha[z][x] = h - 1;
        } else if (h < quadro.altura) {
          minha[z][x] = h + 1;
        } else {
          el.status.className = 'cv-status';
          el.status.textContent = `Esta pilha já tem ${quadro.altura} andares, o máximo.`;
          return;
        }
        // Mexeu: as marcas vermelhas da última conferência já não valem
        palco.marcar([], false);
        palco.atualizar(minha);
        mostrarVistas(quadro);
        if (el.status.textContent !== pedido) {
          el.status.className = 'cv-status';
          el.status.textContent = pedido;
        }
      });

      el.acoes.innerHTML = BOTAO('conferir', `${ICONE('check')} Conferir`);
      const inicio = relogio.agora();
      let tentativas = 0;
      let resolvido = false;

      while (!resolvido) {
        const escolha = await aguardarEscolha(el.acoes, relogio);
        if (escolha === 'resposta') {
          quadro.alvo.forEach((l, z) => l.forEach((h, x) => { minha[z][x] = h; }));
          palco.atualizar(minha);
          palco.marcar([]);
          mostrarVistas(quadro);
          el.status.className = 'cv-status';
          el.status.textContent = 'Esta é uma resposta certa. Compare com a sua.';
          resolvido = true;
          break;
        }
        tentativas += 1;
        const resultado = conferir(quadro, minha);
        if (resultado.certo) {
          resolvido = true;
          palco.marcar([]);
          mostrarVistas(quadro);
          if (tentativas === 1) {
            acertos += 1;
            pontos += nivelRodada;
            tempos.push(relogio.agora() - inicio);
            ajuste.registrar(true);
          }
          el.status.className = 'cv-status acerto';
          el.status.innerHTML = `${ICONE('check_circle-fill')} <span>${tentativas === 1 ? 'Isso! Está certa.' : 'Agora sim! Está certa.'}</span>`;
          if (som) tocarAcerto();
        } else {
          if (tentativas === 1) {
            erros += 1;
            ajuste.registrar(false);
          }
          if (som) tocarErro();
          el.status.className = 'cv-status';
          if (quadro.modo === 'copiar') {
            palco.marcar(resultado.erradas);
            el.status.textContent = 'Quase! As casas em vermelho estão diferentes do modelo.';
          } else {
            mostrarVistas(quadro, resultado);
            el.status.textContent = resultado.maisAlta
              ? 'Quase! Sua construção está mais alta que os desenhos.'
              : 'Quase! Os quadradinhos em vermelho não batem com a sua construção.';
          }
          el.acoes.innerHTML = BOTAO('conferir', `${ICONE('check')} Conferir`)
            + BOTAO('resposta', 'Ver resposta', 'botao-tonal');
        }
      }

      el.acoes.innerHTML = BOTAO('seguir', rodada < rodadas ? 'Próxima' : 'Ver resultado');
      palco.travar(true);
      while (await aguardarEscolha(el.acoes, relogio) !== 'seguir');
      palco.travar(false);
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
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.0);
  sol.position.set(5, 9, 7);
  cena.add(sol);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const caixa = new THREE.BoxGeometry(0.98, 0.98, 0.98);
  const bordas = new THREE.EdgesGeometry(caixa);
  const placa = new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2);
  const materialCubo = new THREE.MeshLambertMaterial({ color: COR_CUBO });
  const materialModelo = new THREE.MeshLambertMaterial({ color: COR_MODELO });
  const materialBorda = new THREE.LineBasicMaterial({ color: COR_BORDA });
  const materialSeta = new THREE.MeshLambertMaterial({ color: COR_SETA });
  const materialErrado = new THREE.MeshLambertMaterial({ color: COR_ERRADO });
  const setaGeo = new THREE.ConeGeometry(0.42, 0.95, 3).rotateX(-Math.PI / 2);
  let marcadas = new Set();
  let materiaisCasas = [];

  let quadro = null;
  let ultima = null; // a construção da pessoa, para redesenhar com as marcas
  let modelo = null;
  let sua = null;
  let casas = [];
  let aoTocar = null;
  let travado = false;
  let azimute = AZIMUTE;
  // Metade da largura e da altura que a construção pode ocupar na tela
  let meiaL = 2;
  let meiaA = 2;
  let centro = new THREE.Vector3();

  const pilha = (alturas, material, comMarcas = false) => {
    const g = new THREE.Group();
    alturas.forEach((linha, z) => linha.forEach((h, x) => {
      const errada = comMarcas && marcadas.has(`${x},${z}`);
      for (let y = 0; y < h; y++) {
        const cubo = new THREE.Mesh(caixa, errada ? materialErrado : material);
        cubo.position.set(x + 0.5, y + 0.5, z + 0.5).sub(centro);
        cubo.userData.casa = [x, z];
        const linhas = new THREE.LineSegments(bordas, materialBorda);
        linhas.position.copy(cubo.position);
        g.add(cubo, linhas);
      }
    }));
    return g;
  };

  function viewport(nome) {
    const largura = tela.clientWidth;
    const altura = tela.clientHeight;
    if (quadro?.modo !== 'copiar') return { x: 0, y: 0, w: largura, h: altura };
    // Espaço baixo e largo (Letra Maior, tela pequena): lado a lado; senão, um em cima do outro
    if (ladoALado()) {
      const meia = largura / 2;
      return nome === 'modelo' ? { x: 0, y: 0, w: meia, h: altura } : { x: meia, y: 0, w: largura - meia, h: altura };
    }
    const meia = altura / 2;
    return nome === 'modelo' ? { x: 0, y: meia, w: largura, h: meia } : { x: 0, y: 0, w: largura, h: meia };
  }

  // Escolhe a arrumação em que os cubos ficam maiores
  const tamanhoDosCubos = (w, h) => Math.min(w / (2 * meiaL), h / (2 * meiaA));
  const ladoALado = () => {
    const w = tela.clientWidth;
    const h = tela.clientHeight;
    return tamanhoDosCubos(w / 2, h) > tamanhoDosCubos(w, h / 2);
  };

  function ajustarCamera(v) {
    const aspecto = v.w / v.h;
    // Enquadramento justo: cabe a construção mais alta possível, em qualquer giro
    const meiaAltura = aspecto >= meiaL / meiaA ? meiaA : meiaL / aspecto;
    camera.left = -meiaAltura * aspecto;
    camera.right = meiaAltura * aspecto;
    camera.top = meiaAltura;
    camera.bottom = -meiaAltura;
    const d = 20;
    camera.position.set(
      d * Math.cos(ELEVACAO) * Math.sin(azimute),
      d * Math.sin(ELEVACAO),
      d * Math.cos(ELEVACAO) * Math.cos(azimute),
    );
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  function desenhar() {
    if (!sua) return;
    const largura = tela.clientWidth;
    const altura = tela.clientHeight;
    if (!largura || !altura) return;
    const razao = desenhista.getPixelRatio();
    if (tela.width !== Math.round(largura * razao) || tela.height !== Math.round(altura * razao)) {
      desenhista.setSize(largura, altura, false);
    }
    const fundo = getComputedStyle(tela).getPropertyValue('--md-sys-color-surface-container-lowest').trim();
    desenhista.setClearColor(new THREE.Color(fundo || '#ffffff'));
    tela.parentElement.classList.toggle('lado', quadro.modo === 'copiar' && ladoALado());
    desenhista.setScissorTest(true);
    const partes = quadro.modo === 'copiar' ? ['modelo', 'sua'] : ['sua'];
    for (const nome of partes) {
      const v = viewport(nome);
      desenhista.setViewport(v.x, v.y, v.w, v.h);
      desenhista.setScissor(v.x, v.y, v.w, v.h);
      ajustarCamera(v);
      if (modelo) modelo.visible = nome === 'modelo';
      if (chaoModelo) chaoModelo.visible = nome === 'modelo';
      sua.visible = nome === 'sua';
      chaoSua.visible = nome === 'sua';
      desenhista.render(cena, camera);
    }
  }

  // O chão da sua construção (casas que recebem o toque) e a seta da frente.
  // O modelo tem um chão igual, só para comparar as posições.
  let chaoSua = new THREE.Group();
  let chaoModelo = null;
  const materialChaoModelo = new THREE.MeshLambertMaterial({ color: COR_CASA, side: THREE.DoubleSide });

  function montarChao() {
    cena.remove(chaoSua);
    if (chaoModelo) cena.remove(chaoModelo);
    for (const m of materiaisCasas) m.dispose();
    materiaisCasas = [];
    chaoSua = new THREE.Group();
    casas = [];
    chaoModelo = null;
    if (quadro.modo === 'copiar') {
      chaoModelo = new THREE.Group();
      for (let z = 0; z < quadro.lado; z++) {
        for (let x = 0; x < quadro.lado; x++) {
          const casa = new THREE.Mesh(placa, materialChaoModelo);
          casa.position.set(x + 0.5, 0.002, z + 0.5).sub(centro);
          chaoModelo.add(casa);
        }
      }
      cena.add(chaoModelo);
    }
    for (let z = 0; z < quadro.lado; z++) {
      for (let x = 0; x < quadro.lado; x++) {
        const material = new THREE.MeshLambertMaterial({ color: COR_CASA, side: THREE.DoubleSide });
        materiaisCasas.push(material);
        const casa = new THREE.Mesh(placa, material);
        casa.position.set(x + 0.5, 0.002, z + 0.5).sub(centro);
        casa.userData.casa = [x, z];
        chaoSua.add(casa);
        casas.push(casa);
      }
    }
    if (quadro.modo === 'vistas') {
      const seta = new THREE.Mesh(setaGeo, materialSeta);
      // Na frente do chão, apontando para a construção (olhar "de frente")
      seta.position.set(quadro.lado / 2, 0.05, quadro.lado + 0.6).sub(centro);
      seta.position.y = 0.05 - centro.y;
      chaoSua.add(seta);
    }
    cena.add(chaoSua);
  }

  // Toque: descobre a casa (no chão ou numa pilha) embaixo do dedo
  const raios = new THREE.Raycaster();
  tela.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || travado || !aoTocar || relogio.pausado) return;
    e.preventDefault();
    const caixaTela = tela.getBoundingClientRect();
    const px = e.clientX - caixaTela.left;
    const py = e.clientY - caixaTela.top;
    const v = viewport('sua');
    // viewport tem origem embaixo; o toque, em cima
    const yDeBaixo = caixaTela.height - py;
    if (yDeBaixo < v.y || yDeBaixo > v.y + v.h) return;
    const ndc = new THREE.Vector2(((px - v.x) / v.w) * 2 - 1, ((yDeBaixo - v.y) / v.h) * 2 - 1);
    ajustarCamera(v);
    raios.setFromCamera(ndc, camera);
    const alvos = [...casas, ...sua.children.filter((o) => o.isMesh)];
    const achado = raios.intersectObjects(alvos, false)[0];
    if (!achado) return;
    const [x, z] = achado.object.userData.casa;
    aoTocar(x, z);
  });

  const observador = new ResizeObserver(() => desenhar());
  observador.observe(tela);
  const tema = window.matchMedia?.('(prefers-color-scheme: dark)');
  tema?.addEventListener?.('change', desenhar);

  let girando = null;

  return {
    mostrar(novo, minha, tocar) {
      quadro = novo;
      aoTocar = tocar;
      travado = false;
      marcadas = new Set();
      azimute = AZIMUTE;
      centro = new THREE.Vector3(novo.lado / 2, novo.altura / 2, novo.lado / 2);
      // Vista de quina (o pior giro): meia diagonal do chão na largura; na altura,
      // meia altura da pilha mais alta mais a profundidade do chão inclinado
      const diagonal = novo.lado / Math.SQRT2;
      const folga = 0.12;
      // No modo vistas, a seta laranja fica fora do chão, na frente
      const alcance = Math.max(diagonal, novo.modo === 'vistas' ? novo.lado / 2 + 1.1 : 0);
      meiaL = alcance + folga;
      meiaA = (novo.altura / 2) * Math.cos(ELEVACAO) + alcance * Math.sin(ELEVACAO) + folga;
      if (modelo) cena.remove(modelo);
      modelo = novo.modo === 'copiar' ? pilha(novo.alvo, materialModelo) : null;
      if (modelo) cena.add(modelo);
      montarChao();
      this.atualizar(minha);
    },

    atualizar(minha) {
      ultima = minha;
      if (sua) cena.remove(sua);
      sua = pilha(minha, materialCubo, true);
      cena.add(sua);
      desenhar();
    },

    // Pinta de vermelho as casas (e os cubos delas) diferentes do modelo
    marcar(erradas, redesenhar = true) {
      const antes = marcadas.size;
      marcadas = new Set(erradas.map(([x, z]) => `${x},${z}`));
      for (const casa of casas) {
        casa.material.color.setHex(marcadas.has(casa.userData.casa.join(',')) ? COR_CASA_ERRADA : COR_CASA);
      }
      if (redesenhar && (antes || marcadas.size) && ultima) this.atualizar(ultima);
    },

    travar(sim) {
      travado = sim;
    },

    // Gira a câmera 90° (as duas construções juntas), com uma animação curta
    girar(sentido) {
      const de = azimute;
      const para = (girando?.para ?? azimute) + (sentido * Math.PI) / 2;
      const inicio = performance.now();
      const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      girando = { para };
      const passo = () => {
        if (girando?.para !== para) return;
        const t = reduzir ? 1 : Math.min(1, (performance.now() - inicio) / GIRO_MS);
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
      for (const g of [caixa, bordas, placa, setaGeo]) g.dispose();
      for (const m of [materialCubo, materialModelo, materialBorda, materialSeta, materialChaoModelo, materialErrado, ...materiaisCasas]) m.dispose();
      desenhista.dispose();
      desenhista.forceContextLoss();
    },
  };
}
