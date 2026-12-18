/*
  Protótipo 3D: "Mesma figura?" (rotação mental, Shepard e Metzler, 1971).

  Duas figuras feitas de cubos: A em cima, B embaixo. B é a mesma figura
  girada, ou o espelho dela girado. Sem tempo. Depois da resposta, B gira
  devagar até a posição de A, para a pessoa ver.

  Só desenha quando algo muda (economiza bateria). Three.js (licença MIT)
  está nesta pasta, para funcionar sem outro site.
*/
import * as THREE from './three.module.min.js';

const RODADAS = 10;
const NIVEIS = {
  1: { cubos: 5, eixo: 'vertical', min: 50, max: 130 },
  2: { cubos: 6, eixo: 'vertical', min: 60, max: 160 },
  3: { cubos: 7, eixo: 'qualquer', min: 60, max: 150 },
};
const GIRO_MS = 1800;

const $ = (id) => document.getElementById(id);
const sorte = (a, b) => a + Math.random() * (b - a);
const umDe = (lista) => lista[Math.floor(Math.random() * lista.length)];

// ---------- Figuras (cubos numa grade) ----------

const DIRECOES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const eixoDe = (d) => d.findIndex((v) => v !== 0);
const chave = (c) => c.join(',');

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
const espelho = (cubos) => cubos.map(([x, y, z]) => [-x, y, z]);

// O espelho não pode ser igual à figura girada (senão a resposta seria sempre "iguais")
function temEspelhoDiferente(cubos) {
  const alvo = normalizar(cubos);
  const esp = espelho(cubos);
  return ROTACOES.every((m) => normalizar(esp.map((c) => aplicar(m, c))) !== alvo);
}

function gerarFigura(n) {
  for (let tentativa = 0; tentativa < 500; tentativa++) {
    const cubos = [[0, 0, 0]];
    const ocupados = new Set([chave([0, 0, 0])]);
    let pos = [0, 0, 0];
    let anterior = null;
    const eixos = new Set();
    let ok = true;
    while (cubos.length < n && ok) {
      const opcoes = DIRECOES.filter((d) => !anterior || eixoDe(d) !== eixoDe(anterior));
      const dir = umDe(opcoes);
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
    if (ok && eixos.size === 3 && temEspelhoDiferente(cubos)) return cubos;
  }
  throw new Error('não consegui montar uma figura');
}

// ---------- Cena ----------

const tela = $('tela');
const desenhista = new THREE.WebGLRenderer({ canvas: tela, antialias: true });
desenhista.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
desenhista.setClearColor(0xffffff);

const cena = new THREE.Scene();
cena.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 1.6));
const sol = new THREE.DirectionalLight(0xffffff, 2.2);
sol.position.set(-4, 8, 6);
cena.add(sol);

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

const caixa = new THREE.BoxGeometry(0.97, 0.97, 0.97);
const bordas = new THREE.EdgesGeometry(caixa);
const material = new THREE.MeshLambertMaterial({ color: 0x3d8fd6 });
const materialBorda = new THREE.LineBasicMaterial({ color: 0x0b2747 });

function montarGrupo(cubos) {
  const grupo = new THREE.Group();
  const centro = [0, 1, 2].map((i) => cubos.reduce((s, c) => s + c[i], 0) / cubos.length);
  for (const c of cubos) {
    const p = new THREE.Vector3(c[0] - centro[0], c[1] - centro[1], c[2] - centro[2]);
    const cubo = new THREE.Mesh(caixa, material);
    cubo.position.copy(p);
    const linhas = new THREE.LineSegments(bordas, materialBorda);
    linhas.position.copy(p);
    grupo.add(cubo, linhas);
  }
  grupo.userData.raio = Math.max(...cubos.map((c) => Math.hypot(c[0] - centro[0], c[1] - centro[1], c[2] - centro[2]))) + 0.87;
  return grupo;
}

let grupoA = null;
let grupoB = null;

function desenhar() {
  const largura = tela.clientWidth;
  const altura = tela.clientHeight;
  if (tela.width !== Math.round(largura * desenhista.getPixelRatio())) desenhista.setSize(largura, altura, false);
  const meia = altura / 2;
  camera.aspect = largura / meia;
  // Distância para a figura caber, olhando um pouco de cima
  const raio = Math.max(grupoA?.userData.raio ?? 3, 2.5);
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

new ResizeObserver(() => grupoA && desenhar()).observe(tela);

// ---------- Posições em que todos os cubos aparecem ----------

const ELEVACAO = 0.42; // a câmera olha um pouco de cima (radianos)

/*
  Quão bem a figura aparece nesta posição: a menor distância, na tela, entre
  os centros de dois cubos. Perto de zero = um cubo escondido atrás do outro.
*/
function nitidez(cubos, q) {
  const centro = [0, 1, 2].map((i) => cubos.reduce((s, c) => s + c[i], 0) / cubos.length);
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

// ---------- Jogo ----------

const jogo = { rodada: 0, nivel: 1, acertos: 0, seguidosCertos: 0, seguidosErrados: 0 };
let atual = null;

function novaRodada() {
  jogo.rodada++;
  const n = NIVEIS[jogo.nivel];
  const figura = gerarFigura(n.cubos);
  const iguais = Math.random() < 0.5;

  if (grupoA) cena.remove(grupoA, grupoB);
  grupoA = montarGrupo(figura);
  grupoB = montarGrupo(iguais ? figura : espelho(figura));

  // A numa posição em que todos os cubos aparecem; B = A girada, também bem visível
  const cubosB = iguais ? figura : espelho(figura);
  const sortearA = () => new THREE.Quaternion().setFromEuler(
    new THREE.Euler(sorte(-0.6, 0.6), sorte(0, Math.PI * 2), sorte(-0.4, 0.4)));
  const sortearGiro = () => {
    const eixo = n.eixo === 'vertical'
      ? new THREE.Vector3(0, 1, 0)
      : new THREE.Vector3(sorte(-1, 1), sorte(-1, 1), sorte(-1, 1)).normalize();
    const angulo = THREE.MathUtils.degToRad(sorte(n.min, n.max)) * (Math.random() < 0.5 ? -1 : 1);
    return new THREE.Quaternion().setFromAxisAngle(eixo, angulo);
  };
  // Vale a pior das duas: A e B precisam aparecer bem ao mesmo tempo
  let qA = null;
  let qB = null;
  let nota = -1;
  for (let i = 0; i < 50; i++) {
    const a = sortearA();
    const notaA = nitidez(figura, a);
    if (notaA <= nota) continue;
    for (let j = 0; j < 25; j++) {
      const b = sortearGiro().multiply(a);
      const n2 = Math.min(notaA, nitidez(cubosB, b));
      if (n2 > nota) { nota = n2; qA = a; qB = b; }
    }
  }
  grupoA.quaternion.copy(qA);
  grupoB.quaternion.copy(qB);
  cena.add(grupoA, grupoB);

  atual = { iguais, qA, qB };
  $('rodada').textContent = `${jogo.rodada} de ${RODADAS}`;
  $('nivel').textContent = `nível ${jogo.nivel}`;
  $('retorno').textContent = '';
  $('retorno').className = 'retorno';
  $('respostas').hidden = false;
  $('seguir').hidden = true;
  document.querySelectorAll('[data-resposta]').forEach((b) => { b.disabled = false; });
  desenhar();
}

function girarAteA() {
  const inicio = performance.now();
  const { qA, qB } = atual;
  return new Promise((pronto) => {
    function passo(agora) {
      const t = Math.min(1, (agora - inicio) / GIRO_MS);
      const suave = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      grupoB.quaternion.slerpQuaternions(qB, qA, suave);
      desenhar();
      if (t < 1) requestAnimationFrame(passo);
      else pronto();
    }
    requestAnimationFrame(passo);
  });
}

async function responder(resposta) {
  if (!atual || atual.respondida) return;
  atual.respondida = true;
  document.querySelectorAll('[data-resposta]').forEach((b) => { b.disabled = true; });
  const certo = (resposta === 'iguais') === atual.iguais;
  if (certo) {
    jogo.acertos++;
    jogo.seguidosCertos++;
    jogo.seguidosErrados = 0;
  } else {
    jogo.seguidosErrados++;
    jogo.seguidosCertos = 0;
  }
  const retorno = $('retorno');
  retorno.className = certo ? 'retorno certo' : 'retorno';
  retorno.textContent = certo ? 'Isso! Veja B girando…' : 'Quase! Veja B girando…';
  await girarAteA();
  retorno.textContent = atual.iguais
    ? `${certo ? 'Isso! ' : ''}Girando, B fica igual a A: são a mesma figura.`
    : `${certo ? 'Isso! ' : ''}Mesmo girando, B não fica igual a A: é o espelho dela.`;

  // Nível: 3 certas seguidas sobe; 2 erradas seguidas desce
  if (jogo.seguidosCertos >= 3 && jogo.nivel < 3) { jogo.nivel++; jogo.seguidosCertos = 0; }
  if (jogo.seguidosErrados >= 2 && jogo.nivel > 1) { jogo.nivel--; jogo.seguidosErrados = 0; }

  $('respostas').hidden = true;
  $('seguir').hidden = false;
  $('proxima').textContent = jogo.rodada >= RODADAS ? 'Ver resultado' : 'Próxima';
  $('proxima').focus({ preventScroll: true });
}

function fim() {
  $('retorno').className = 'retorno certo';
  $('retorno').textContent = `Você acertou ${jogo.acertos} de ${RODADAS}. Cada treino conta!`;
  $('proxima').textContent = 'Jogar de novo';
  atual = null;
}

document.querySelectorAll('[data-resposta]').forEach((b) => b.addEventListener('click', () => responder(b.dataset.resposta)));
$('proxima').addEventListener('click', () => {
  if (!atual && jogo.rodada >= RODADAS) {
    Object.assign(jogo, { rodada: 0, nivel: 1, acertos: 0, seguidosCertos: 0, seguidosErrados: 0 });
    novaRodada();
  } else if (jogo.rodada >= RODADAS) {
    fim();
  } else {
    novaRodada();
  }
});

novaRodada();
