/*
  Lista de recordes (D28): usada no fim da partida (com a animação) e na
  página #recordes/<id> (parada).

  Cada card: [lugar] [medalha, só nos 3 primeiros] [valor unidade] [desempate].
  Ouro, prata e bronze vêm do CSS (posição na lista), então o card que sobe
  ganha a cor certa sozinho.
*/

import { MAX_RECORDES } from '../core/recordes.js';

const SVG = 'http://www.w3.org/2000/svg';

function icone(nome, classe) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', classe);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', `#${nome}`);
  svg.append(use);
  return svg;
}

export function textoValor(config, valor) {
  return `${valor} ${valor === 1 ? config.singular : config.plural}`;
}

function criarCard(info, entrada, ehPartida = false) {
  const config = info.recorde;
  const item = document.createElement('li');
  item.className = ehPartida ? 'rec-card rec-partida' : 'rec-card';

  const lugar = document.createElement('span');
  lugar.className = 'rec-lugar';

  const textoBloco = document.createElement('span');
  textoBloco.className = 'rec-texto';
  if (ehPartida) {
    const selo = document.createElement('span');
    selo.className = 'rec-selo';
    selo.append(icone('star-fill', 'ic'), 'Esta partida');
    textoBloco.append(selo, ' ');
  }
  const valor = document.createElement('span');
  valor.className = 'rec-valor';
  valor.textContent = textoValor(config, entrada.valor);
  textoBloco.append(valor);
  if (config.desempate && entrada.desempate != null) {
    const desempate = document.createElement('span');
    desempate.className = 'rec-desempate';
    desempate.textContent = config.desempate(entrada.desempate);
    textoBloco.append(' ', desempate);
  }

  item.append(lugar, icone('workspace_premium-fill', 'ic rec-medalha'), textoBloco);
  return item;
}

// Escreve "1º", "2º"… conforme a posição atual; depois do 10º, sem número
function renumerar(lista) {
  [...lista.children].forEach((item, i) => {
    item.querySelector('.rec-lugar').textContent = i < MAX_RECORDES ? `${i + 1}º` : '';
  });
}

// Lista parada (página de recordes)
export function desenharLista(lista, info, recordes) {
  lista.replaceChildren(...recordes.map((entrada) => criarCard(info, entrada)));
  renumerar(lista);
}

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

// Troca o card com o de cima, deslizando os dois em 0,1 s (técnica FLIP)
function subirUm(card) {
  const acima = card.previousElementSibling;
  const antes = [card, acima].map((e) => e.getBoundingClientRect().top);
  acima.before(card);
  [card, acima].forEach((e, i) => {
    const deslocamento = antes[i] - e.getBoundingClientRect().top;
    e.animate(
      [{ transform: `translateY(${deslocamento}px)` }, { transform: 'none' }],
      { duration: 100, easing: 'ease-out' },
    );
  });
}

let geracao = 0; // cancela uma animação antiga se outra começar

/*
  Fim da partida: a lista como estava + o card "Esta partida" logo abaixo
  do último (11º com a lista cheia). Depois de uma pausa, sobe uma posição
  a cada 0,1 s até o lugar final. Quem passou para 11º sai da lista.
  Devolve true se terminou (false se foi cancelada).
*/
export async function animarPartida(lista, info, { anteriores, partida, posicao }) {
  const minha = ++geracao;
  const card = criarCard(info, partida, true);
  lista.replaceChildren(...anteriores.map((entrada) => criarCard(info, entrada)), card);
  renumerar(lista);

  const inicio = anteriores.length;
  const destino = posicao === -1 ? inicio : posicao;
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (destino < inicio) {
    if (reduzido) {
      lista.children[destino].before(card);
      renumerar(lista);
    } else {
      await esperar(500);
      for (let i = inicio; i > destino; i--) {
        if (minha !== geracao) return false;
        subirUm(card);
        renumerar(lista);
        await esperar(100);
      }
    }
  }
  if (minha !== geracao) return false;

  // Lista cheia e a partida entrou: o antigo 10º sai
  const sobrando = lista.children[MAX_RECORDES];
  if (posicao !== -1 && sobrando) {
    if (reduzido) {
      sobrando.remove();
    } else {
      sobrando.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
        .finished.then(() => sobrando.remove()).catch(() => {});
    }
  }
  return true;
}

// Interrompe a animação (ao sair da tela final)
export function pararAnimacao() {
  geracao += 1;
}
