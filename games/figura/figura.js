/*
  Mesma Figura? — lógica do jogo (D38). Primeiro jogo em 3D.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }

  Duas figuras feitas de cubos: A em cima, B embaixo. B é A girada, ou o
  espelho de A girado (rotação mental, Shepard e Metzler, 1971). Sem tempo
  para responder (D23 e D25). Depois da resposta, B gira devagar até a
  posição de A, para a pessoa ver por que eram iguais ou não.

  O desenho 3D usa a Three.js (js/lib/three, licença MIT) e só acontece
  quando algo muda: parado, não gasta bateria.
*/

import * as THREE from '../../js/lib/three/three.module.min.js';
import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { erroCancelado } from '../../js/core/relogio.js';
import { tocarAcerto, tocarErro } from '../../js/core/som.js';

/*
  O que cada nível significa: quantos cubos, em volta de que eixo B está
  girada (só o vertical é mais fácil) e quanto (graus, para um lado ou outro).
*/
const NIVEIS = {
  1: { cubos: 5, eixo: 'vertical', min: 40, max: 90 },
  2: { cubos: 5, eixo: 'vertical', min: 60, max: 140 },
  3: { cubos: 6, eixo: 'vertical', min: 60, max: 150 },
  4: { cubos: 6, eixo: 'vertical', min: 90, max: 180 },
  5: { cubos: 6, eixo: 'qualquer', min: 40, max: 90 },
  6: { cubos: 7, eixo: 'qualquer', min: 60, max: 120 },
  7: { cubos: 7, eixo: 'qualquer', min: 80, max: 150 },
  8: { cubos: 8, eixo: 'qualquer', min: 80, max: 150 },
  9: { cubos: 8, eixo: 'qualquer', min: 100, max: 180 },
  10: { cubos: 9, eixo: 'qualquer', min: 100, max: 180 },
};

const GIRO_MS = 2200;
// Para um toque duplo não responder sem querer
const ANTES_DO_BOTAO_MS = 800;
const ELEVACAO = 0.42; // a câmera olha um pouco de cima (radianos)
const COR_CUBO = 0x3d8fd6;
const COR_BORDA = 0x0b2747;

const ICONE = (nome) =>
  `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

const BOTAO = (valor, rotulo, classe = '') =>
  `<button type="button" class="botao ${classe}" data-valor="${valor}">${rotulo}</button>`;

export async function iniciar(area, { nivel, som, relogio, rodadas = 10 }) {
  area.innerHTML = `
    <div class="fig">
      <p class="fig-rodada" id="fig-rodada"></p>
      <p class="fig-status" id="fig-status" aria-live="polite"></p>
      <div class="fig-palco">
        <canvas class="fig-tela" id="fig-tela" role="img"></canvas>
        <span class="fig-rotulo fig-rotulo-a" aria-hidden="true">A</span>
        <span class="fig-rotulo fig-rotulo-b" aria-hidden="true">B</span>
      </div>
      <p class="fig-retorno" id="fig-retorno" aria-live="assertive"></p>
      <div class="fig-acoes" id="fig-acoes"></div>
    </div>`;

  const el = {
    jogo: area.querySelector('.fig'),
    rodada: area.querySelector('#fig-rodada'),
    status: area.querySelector('#fig-status'),
    tela: area.querySelector('#fig-tela'),
    retorno: area.querySelector('#fig-retorno'),
    acoes: area.querySelector('#fig-acoes'),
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
      const params = NIVEIS[nivelRodada];
      const quadro = criarQuadro(params);
      palco.mostrar(quadro);

      el.rodada.textContent = `Figura ${rodada} de ${rodadas}`;
      el.status.textContent = 'São a mesma figura, só girada?';
      el.tela.setAttribute('aria-label',
        `Duas figuras feitas de ${params.cubos} cubos, A em cima e B embaixo.`);
      el.retorno.className = 'fig-retorno';
      el.retorno.textContent = '';
      el.acoes.innerHTML = '';
      await relogio.esperar(ANTES_DO_BOTAO_MS);
      el.acoes.innerHTML = BOTAO('iguais', 'Iguais') + BOTAO('diferentes', 'Diferentes', 'botao-tonal');

      const inicio = relogio.agora();
      const resposta = await aguardarEscolha(el.jogo, relogio);
      const tempoMs = relogio.agora() - inicio;
      const acertou = (resposta === 'iguais') === quadro.iguais;
      el.acoes.innerHTML = '';

      if (acertou) {
        acertos += 1;
        pontos += nivelRodada;
        tempos.push(tempoMs);
        el.retorno.className = 'fig-retorno acerto';
        el.retorno.innerHTML = `${ICONE('check_circle-fill')} <span>Isso! Veja B girando…</span>`;
        if (som) tocarAcerto();
      } else {
        erros += 1;
        el.retorno.textContent = 'Quase! Veja B girando…';
        if (som) tocarErro();
      }
      ajuste.registrar(acertou);
      el.status.textContent = '';

      await palco.girarAteA(relogio);

      const explicacao = quadro.iguais
        ? 'Girando, B fica igual a A: são a mesma figura.'
        : 'Mesmo girando, B não fica igual a A: é o espelho dela.';
      if (acertou) {
        el.retorno.innerHTML = `${ICONE('check_circle-fill')} <span>${explicacao}</span>`;
      } else {
        el.retorno.textContent = explicacao;
      }

      // A pessoa olha o resultado o quanto quiser
      await relogio.esperar(ANTES_DO_BOTAO_MS);
      el.acoes.innerHTML = BOTAO('seguir', rodada < rodadas ? 'Próxima' : 'Ver resultado');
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

// ---------- As figuras (cubos numa grade) ----------

const DIRECOES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const eixoDe = (d) => d.findIndex((v) => v !== 0);
const chave = (c) => c.join(',');
const sorte = (a, b) => a + Math.random() * (b - a);
const umDe = (lista) => lista[Math.floor(Math.random() * lista.length)];

function normalizar(cubos) {
  const min = [0, 1, 2].map((i) => Math.min(...cubos.map((c) => c[i])));
  return cubos.map((c) => c.map((v, i) => v - min[i])).map(chave).sort().join('|');
}

// As 24 rotações de 90° de um cubo, como matrizes 3×3
const ROTACOES = (() => {
  const vezes = (a, b) => a.map((l) => [0, 1, 2].map((j) => l.reduce((s, v, k) => s + v * b[k][j], 0)));
  const rx = [[1, 0, 0], [0, 0, -1], [0, 1, 0]];
  const ry = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
  const achadas = new Map();
  const fila = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]];
  while (fila.length) {
    const m = fila.pop();
    const k = JSON.stringify(m);
    if (achadas.has(k)) continue;
    achadas.set(k, m);
    fila.push(vezes(m, rx), vezes(m, ry));
  }
  return [...achadas.values()];
})();
const aplicar = (m, c) => m.map((l) => l[0] * c[0] + l[1] * c[1] + l[2] * c[2]);
export const espelho = (cubos) => cubos.map(([x, y, z]) => [-x, y, z]);

// O espelho tem de ser diferente da figura girada (senão a resposta seria sempre "Iguais")
export function espelhoDiferente(cubos) {
  const alvo = normalizar(cubos);
  const esp = espelho(cubos);
  return ROTACOES.every((m) => normalizar(esp.map((c) => aplicar(m, c))) !== alvo);
}

// Uma fileira de cubos que dobra nas três direções, sem passar duas vezes pelo mesmo lugar
export function gerarFigura(n) {
  for (let tentativa = 0; tentativa < 1000; tentativa++) {
    const cubos = [[0, 0, 0]];
    const ocupados = new Set([chave([0, 0, 0])]);
    let pos = [0, 0, 0];
    let anterior = null;
    const eixos = new Set();
    let ok = true;
    while (cubos.length < n && ok) {
      const dir = umDe(DIRECOES.filter((d) => !anterior || eixoDe(d) !== eixoDe(anterior)));
      const braco = Math.min(n - cubos.length, umDe([1, 2, 2, 3]));
      for (let i = 0; i < braco; i++) {
        pos = pos.map((v, k) => v + dir[k]);
        if (ocupados.has(chave(pos))) { ok = false; break; }
        ocupados.add(chave(pos));
        cubos.push(pos);
      }
      eixos.add(eixoDe(dir));
      anterior = dir;
    }
    if (ok && eixos.size === 3 && espelhoDiferente(cubos)) return cubos;
  }
  throw new Error('Não consegui montar uma figura');
}

/*
  Quão bem a figura aparece numa posição: a menor distância, na tela, entre
  os centros de dois cubos. Perto de zero = um cubo escondido atrás do outro.
*/
function nitidez(cubos, q) {
  const centro = centroDe(cubos);
  const pontos = cubos.map((c) => {
    const v = new THREE.Vector3(c[0] - centro[0], c[1] - centro[1], c[2] - centro[2]).applyQuaternion(q);
    return [v.x, v.y * Math.cos(ELEVACAO) - v.z * Math.sin(ELEVACAO)];
  });
  let menor = Infinity;
  for (let i = 0; i < pontos.length; i++) {
    for (let j = i + 1; j < pontos.length; j++) {
      menor = Math.min(menor, Math.hypot(pontos[i][0] - pontos[j][0], pontos[i][1] - pontos[j][1]));
    }
  }
  return menor;
}

const centroDe = (cubos) => [0, 1, 2].map((i) => cubos.reduce((s, c) => s + c[i], 0) / cubos.length);

/*
  Sorteia a figura, se B é igual ou espelho, e as posições de A e B.
  Das posições sorteadas, fica com a melhor para as duas ao mesmo tempo:
  nenhum cubo escondido atrás de outro, nem em A nem em B.
*/
export function criarQuadro({ cubos: n, eixo, min, max }) {
  const figura = gerarFigura(n);
  const iguais = Math.random() < 0.5;
  const cubosB = iguais ? figura : espelho(figura);

  const sortearA = () => new THREE.Quaternion().setFromEuler(
    new THREE.Euler(sorte(-0.6, 0.6), sorte(0, Math.PI * 2), sorte(-0.4, 0.4)));
  const sortearGiro = () => {
    const direcao = eixo === 'vertical'
      ? new THREE.Vector3(0, 1, 0)
      : new THREE.Vector3(sorte(-1, 1), sorte(-1, 1), sorte(-1, 1)).normalize();
    const angulo = THREE.MathUtils.degToRad(sorte(min, max)) * (Math.random() < 0.5 ? -1 : 1);
    return new THREE.Quaternion().setFromAxisAngle(direcao, angulo);
  };

  let qA = null;
  let qB = null;
  let nota = -1;
  for (let i = 0; i < 50; i++) {
    const a = sortearA();
    const notaA = nitidez(figura, a);
    if (notaA <= nota) continue;
    for (let j = 0; j < 25; j++) {
      const b = sortearGiro().multiply(a);
      const pior = Math.min(notaA, nitidez(cubosB, b));
      if (pior > nota) { nota = pior; qA = a; qB = b; }
    }
  }
  return { figura, cubosB, iguais, qA, qB, nota };
}

// ---------- O desenho em 3D ----------

function criarPalco(tela) {
  const desenhista = new THREE.WebGLRenderer({ canvas: tela, antialias: true });
  desenhista.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(-4, 8, 6);
  cena.add(sol);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const caixa = new THREE.BoxGeometry(0.97, 0.97, 0.97);
  const bordas = new THREE.EdgesGeometry(caixa);
  const material = new THREE.MeshLambertMaterial({ color: COR_CUBO });
  const materialBorda = new THREE.LineBasicMaterial({ color: COR_BORDA });

  let grupoA = null;
  let grupoB = null;
  let quadro = null;

  function montarGrupo(cubos) {
    const grupo = new THREE.Group();
    const centro = centroDe(cubos);
    for (const c of cubos) {
      const p = new THREE.Vector3(c[0] - centro[0], c[1] - centro[1], c[2] - centro[2]);
      const cubo = new THREE.Mesh(caixa, material);
      cubo.position.copy(p);
      const linhas = new THREE.LineSegments(bordas, materialBorda);
      linhas.position.copy(p);
      grupo.add(cubo, linhas);
    }
    grupo.userData.raio = Math.max(...cubos.map((c) =>
      Math.hypot(c[0] - centro[0], c[1] - centro[1], c[2] - centro[2]))) + 0.87;
    return grupo;
  }

  function desenhar() {
    if (!grupoA) return;
    const largura = tela.clientWidth;
    const altura = tela.clientHeight;
    if (!largura || !altura) return;
    const razao = desenhista.getPixelRatio();
    if (tela.width !== Math.round(largura * razao) || tela.height !== Math.round(altura * razao)) {
      desenhista.setSize(largura, altura, false);
    }
    // O fundo segue o tema (claro, escuro, alto contraste)
    const fundo = getComputedStyle(tela).getPropertyValue('--md-sys-color-surface-container-lowest').trim();
    desenhista.setClearColor(new THREE.Color(fundo || '#ffffff'));

    const meia = altura / 2;
    camera.aspect = largura / meia;
    // Mesma distância para A e B: as duas figuras ficam do mesmo tamanho
    const raio = Math.max(grupoA.userData.raio, 2.5);
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const dist = (raio / Math.sin(Math.min(vfov, hfov) / 2)) * 1.02;
    camera.position.set(0, dist * Math.sin(ELEVACAO), dist * Math.cos(ELEVACAO));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    desenhista.setScissorTest(true);
    for (const [grupo, y] of [[grupoA, meia], [grupoB, 0]]) {
      desenhista.setViewport(0, y, largura, meia);
      desenhista.setScissor(0, y, largura, meia);
      grupoA.visible = grupo === grupoA;
      grupoB.visible = grupo === grupoB;
      desenhista.render(cena, camera);
    }
  }

  // Redesenha quando a tela muda de tamanho (girar o celular, letra maior)
  const observador = new ResizeObserver(() => desenhar());
  observador.observe(tela);
  // O tema pode mudar com o jogo aberto (modo escuro automático)
  const tema = window.matchMedia?.('(prefers-color-scheme: dark)');
  tema?.addEventListener?.('change', desenhar);

  return {
    mostrar(novo) {
      quadro = novo;
      if (grupoA) cena.remove(grupoA, grupoB);
      grupoA = montarGrupo(novo.figura);
      grupoB = montarGrupo(novo.cubosB);
      grupoA.quaternion.copy(novo.qA);
      grupoB.quaternion.copy(novo.qB);
      cena.add(grupoA, grupoB);
      desenhar();
    },

    // B gira devagar até a posição de A (pausa junto com o jogo; sem animação se a pessoa pediu menos movimento)
    async girarAteA(relogio) {
      const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduzir) {
        grupoB.quaternion.copy(quadro.qA);
        desenhar();
        await relogio.esperar(600);
        return;
      }
      const inicio = relogio.agora();
      let fim = false;
      const passo = () => {
        const t = Math.min(1, (relogio.agora() - inicio) / GIRO_MS);
        const suave = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        grupoB.quaternion.slerpQuaternions(quadro.qB, quadro.qA, suave);
        desenhar();
        if (!fim) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
      try {
        await relogio.esperar(GIRO_MS + 50);
      } finally {
        fim = true;
      }
      grupoB.quaternion.copy(quadro.qA);
      desenhar();
    },

    desligar() {
      observador.disconnect();
      tema?.removeEventListener?.('change', desenhar);
      caixa.dispose();
      bordas.dispose();
      material.dispose();
      materialBorda.dispose();
      desenhista.dispose();
      desenhista.forceContextLoss();
    },
  };
}
