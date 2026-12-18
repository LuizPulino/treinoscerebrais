/*
  Prévias dos níveis na apresentação do jogo (D41): três desenhos pequenos
  (nível 1, 5 e 10), feitos aqui mesmo em SVG, sem imagens.

  Cada jogo descreve os exemplos no info.js, em `niveis` (só dados):
    [{ nivel: 1, frase: '3 luzes num quadro 3×3', desenho: {...} }, ...]

  Tipos de desenho:
    grade   → { tipo: 'grade', colunas, linhas, acesas: [índices], rotulos: { índice: 'A' },
                cartas: true (todas viradas), linha: 'em-pe' | 'deitada',
                pessoa: índice, bandeira: índice }
    texto   → { tipo: 'texto', texto: '7 + 5' }
    palavras→ { tipo: 'palavras', palavras: ['banana', ...] }
    cubos   → { tipo: 'cubos', cubos: [[x, y, z], ...] }  (vista de cima, de lado)

  As cores vêm de classes do CSS (tokens), para seguir o tema.
*/

const esc = (valor) => String(valor)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function desenharPrevias(niveis) {
  return niveis.map(({ nivel, frase, desenho }) => `
    <figure class="previa">
      <div class="previa-desenho">${desenhar(desenho)}</div>
      <figcaption>
        <span class="previa-nivel">Nível ${esc(nivel)}</span>
        <span class="previa-frase">${esc(frase)}</span>
      </figcaption>
    </figure>`).join('');
}

function desenhar(d) {
  if (d.tipo === 'grade') return grade(d);
  if (d.tipo === 'texto') return linhas([d.texto], 30, 0.5, 'pv-texto');
  if (d.tipo === 'palavras') return linhas(d.palavras, 18, 0.62, 'pv-palavra');
  if (d.tipo === 'cubos') return cubos(d.cubos);
  return '';
}

// ---------- Texto (contas, palavras) ----------
// Em SVG, para o texto encolher junto com o quadro e nunca sair dele.
// largura = largura média de uma letra, em proporção do tamanho da fonte.
// Mais de 4 linhas viram duas colunas, para a letra não ficar miúda.
function linhas(textos, maximo, largura, classe) {
  const colunas = textos.length > 4 ? 2 : 1;
  const porColuna = Math.ceil(textos.length / colunas);
  const maior = Math.max(...textos.map((t) => String(t).length));
  const tamanho = Math.min(maximo, 88 / colunas / (maior * largura), 88 / (porColuna * 1.3));
  const passo = tamanho * 1.3;
  const inicio = 50 - (passo * (porColuna - 1)) / 2;
  const itens = textos.map((t, i) => {
    const coluna = Math.floor(i / porColuna);
    const x = colunas === 1 ? 50 : 28 + coluna * 46;
    const y = inicio + (i % porColuna) * passo;
    return `<text class="${classe}" x="${x}" y="${y.toFixed(1)}" font-size="${tamanho.toFixed(1)}"
      text-anchor="middle" dominant-baseline="central">${esc(t)}</text>`;
  }).join('');
  return `<svg class="pv" viewBox="0 0 100 100" aria-hidden="true">${itens}</svg>`;
}

// ---------- Grade de quadrados (luzes, cartas, números e letras) ----------

// molde: true desenha só os quadrados acesos (planificação do cubo)
function grade({ colunas, linhas = colunas, acesas = [], rotulos = {}, cartas = false, linha, pessoa, bandeira, molde = false }) {
  const T = 10; // tamanho de uma célula
  const folga = 1.2;
  const largura = colunas * T;
  const altura = linhas * T;
  const acesa = new Set(acesas);
  let corpo = '';
  for (let i = 0; i < colunas * linhas; i++) {
    const x = (i % colunas) * T + folga;
    const y = Math.floor(i / colunas) * T + folga;
    const lado = T - folga * 2;
    if (molde && !acesa.has(i)) continue;
    const classe = cartas ? 'pv-carta' : acesa.has(i) ? 'pv-acesa' : 'pv-cel';
    corpo += `<rect class="${classe}" x="${x}" y="${y}" width="${lado}" height="${lado}" rx="1.8"/>`;
    const meio = [x + lado / 2, y + lado / 2];
    if (rotulos[i] !== undefined) {
      corpo += `<text class="pv-rotulo${acesa.has(i) ? ' pv-rotulo-acesa' : ''}" x="${meio[0]}" y="${meio[1]}">${esc(rotulos[i])}</text>`;
    }
    if (i === pessoa) corpo += icone('directions_walk', meio, lado * 0.8);
    if (i === bandeira) corpo += icone('sports_score', meio, lado * 0.8);
  }
  if (linha === 'em-pe') {
    corpo += `<line class="pv-linha" x1="${largura / 2}" y1="0" x2="${largura / 2}" y2="${altura}"/>`;
  } else if (linha === 'deitada') {
    corpo += `<line class="pv-linha" x1="0" y1="${altura / 2}" x2="${largura}" y2="${altura / 2}"/>`;
  }
  return `<svg class="pv" viewBox="0 0 ${largura} ${altura}" aria-hidden="true">${corpo}</svg>`;
}

// Ícone do sprite (img/simbolos.svg) dentro do desenho, centrado em `meio`
function icone(nome, [cx, cy], tamanho) {
  return `<svg class="pv-icone" x="${cx - tamanho / 2}" y="${cy - tamanho / 2}" width="${tamanho}" height="${tamanho}" viewBox="0 -960 960 960"><use href="#${nome}"/></svg>`;
}

// ---------- Cubos em perspectiva isométrica ----------

const COS30 = Math.cos(Math.PI / 6);
const ponto = (x, y, z) => [(x - z) * COS30, (x + z) * 0.5 - y];

function cubos(lista) {
  // Do fundo para a frente: quem está mais longe é desenhado primeiro
  const ordem = [...lista].sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
  const faces = [];
  const todos = [];
  for (const [x, y, z] of ordem) {
    const topo = [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]];
    const direita = [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]];
    const frente = [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]];
    for (const [classe, cantos] of [['pv-cubo-topo', topo], ['pv-cubo-lado', direita], ['pv-cubo-frente', frente]]) {
      const pts = cantos.map((c) => ponto(...c));
      todos.push(...pts);
      faces.push(`<polygon class="${classe}" points="${pts.map((p) => p.map((v) => v.toFixed(2)).join(',')).join(' ')}"/>`);
    }
  }
  const xs = todos.map((p) => p[0]);
  const ys = todos.map((p) => p[1]);
  const m = 0.2;
  const minX = Math.min(...xs) - m;
  const minY = Math.min(...ys) - m;
  const larg = Math.max(...xs) - minX + m;
  const alt = Math.max(...ys) - minY + m;
  return `<svg class="pv pv-cubos" viewBox="${minX.toFixed(2)} ${minY.toFixed(2)} ${larg.toFixed(2)} ${alt.toFixed(2)}" aria-hidden="true">${faces.join('')}</svg>`;
}
