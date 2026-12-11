/*
  Contas — lógica do jogo (cálculo mental).

  Aparece uma conta ("7 + 5 = ?") e 3 ou 4 respostas em botões grandes,
  em ordem crescente (mais fácil de ler). Sem teclado e sem tempo.

  Sem "perder" (D23):
  - errou: o jogo mostra a resposta certa, com calma, e segue em frente;
  - sem som de erro, sem vermelho.

  Dificuldade (criarAjuste: 2 acertos seguidos sobem meio nível, 1 erro
  desce meio nível). Cada nível é um tipo de conta (ver NIVEIS).

  Pontos para os recordes: cada conta certa vale o nível em que foi feita
  (1 a 10). Assim, quem faz contas mais difíceis sobe na lista.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, semTempo, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }
    desempate = erros (menos é melhor).
*/

import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { tocarAcerto, tocarNota, NOTAS } from '../../js/core/som.js';

const sortear = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const ICONE = (nome) => `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;

// Monta uma conta: texto na tela, texto falado (leitor de tela) e resposta
function soma(a, b) {
  return { texto: `${a} + ${b}`, falado: `${a} mais ${b}`, resposta: a + b };
}
function subtracao(a, b) {
  return { texto: `${a} − ${b}`, falado: `${a} menos ${b}`, resposta: a - b };
}
function multiplicacao(a, b) {
  return { texto: `${a} × ${b}`, falado: `${a} vezes ${b}`, resposta: a * b, fatores: [a, b] };
}
function somaMenos(a, b, c) {
  return { texto: `${a} + ${b} − ${c}`, falado: `${a} mais ${b} menos ${c}`, resposta: a + b - c };
}
function vezesMais(a, b, c) {
  return { texto: `${a} × ${b} + ${c}`, falado: `${a} vezes ${b} mais ${c}`, resposta: a * b + c, fatores: [a, b] };
}

const metade = () => Math.random() < 0.5;

// O que cada nível significa
const NIVEIS = {
  // 1. Somas com resultado até 10
  1: () => { const a = sortear(1, 8); return soma(a, sortear(1, 10 - a)); },
  // 2. Somas com resultado até 20
  2: () => soma(sortear(2, 12), sortear(2, 8)),
  // 3. Somas e subtrações até 20
  3: () => {
    if (metade()) return soma(sortear(3, 12), sortear(2, 8));
    const a = sortear(6, 20);
    return subtracao(a, sortear(2, Math.min(9, a - 1)));
  },
  // 4. Dezena com unidade (ex.: 34 + 7, 41 − 6)
  4: () => {
    const a = sortear(12, 45);
    return metade() ? soma(a, sortear(3, 9)) : subtracao(a, sortear(3, 9));
  },
  // 5. Duas dezenas, até 100 (ex.: 38 + 25, 72 − 31)
  5: () => {
    if (metade()) { const a = sortear(11, 60); return soma(a, sortear(11, Math.min(39, 99 - a))); }
    const a = sortear(30, 95);
    return subtracao(a, sortear(11, a - 5));
  },
  // 6. Tabuada do 2 ao 5
  6: () => multiplicacao(sortear(2, 5), sortear(2, 10)),
  // 7. Tabuada do 2 ao 9
  7: () => multiplicacao(sortear(3, 9), sortear(3, 9)),
  // 8. Dois passos pequenos (ex.: 8 + 6 − 3)
  8: () => { const a = sortear(3, 12); const b = sortear(2, 9); return somaMenos(a, b, sortear(2, a + b - 1)); },
  // 9. Tabuada e soma (ex.: 4 × 7 + 5)
  9: () => vezesMais(sortear(2, 6), sortear(2, 9), sortear(2, 9)),
  // 10. Dois passos até 100 (ex.: 35 + 28 − 14)
  10: () => {
    if (metade()) return vezesMais(sortear(3, 9), sortear(3, 9), sortear(5, 19));
    const a = sortear(12, 50); const b = sortear(11, 40);
    return somaMenos(a, b, sortear(5, a + b - 5));
  },
};

// Respostas erradas parecidas com a certa (perto dela), sem repetir e sem negativos
function opcoes(conta, quantidade) {
  const r = conta.resposta;
  const candidatas = [r - 1, r + 1, r - 2, r + 2, r - 10, r + 10, r + 3, r - 3];
  if (conta.fatores) {
    const [a, b] = conta.fatores;
    candidatas.push(r + a, r - a, r + b, r - b); // tabuada "vizinha": (a ± 1) × b
  }
  const escolhidas = new Set([r]);
  const embaralhadas = candidatas.sort(() => Math.random() - 0.5);
  for (const c of embaralhadas) {
    if (escolhidas.size >= quantidade) break;
    if (c >= 0) escolhidas.add(c);
  }
  for (let extra = 4; escolhidas.size < quantidade; extra++) escolhidas.add(r + extra);
  return [...escolhidas].sort((x, y) => x - y); // ordem crescente
}

export { NIVEIS, opcoes }; // usados só nos testes

export async function iniciar(area, { nivel, semTempo, som, relogio, rodadas = 10 }) {
  area.innerHTML = `
    <div class="ct">
      <p class="ct-rodada" id="ct-rodada"></p>
      <p class="ct-conta" id="ct-conta" aria-live="polite"></p>
      <div class="ct-opcoes" id="ct-opcoes"></div>
      <p class="ct-retorno" id="ct-retorno" aria-live="polite"></p>
    </div>`;

  const el = {
    rodada: area.querySelector('#ct-rodada'),
    conta: area.querySelector('#ct-conta'),
    opcoes: area.querySelector('#ct-opcoes'),
    retorno: area.querySelector('#ct-retorno'),
  };

  const ajuste = criarAjuste(nivel);
  const pausaAcerto = semTempo ? 1600 : 1100;
  const pausaErro = semTempo ? 3200 : 2200;
  let acertos = 0;
  let erros = 0;
  let pontos = 0;
  const tempos = [];

  for (let rodada = 1; rodada <= rodadas; rodada++) {
    const nivelDaConta = Math.floor(ajuste.nivel);
    const conta = NIVEIS[nivelDaConta]();
    const lista = opcoes(conta, nivelDaConta <= 2 ? 3 : 4);

    el.rodada.textContent = `Conta ${rodada} de ${rodadas}`;
    el.conta.innerHTML = `<span aria-hidden="true">${conta.texto} = <span class="ct-incognita">?</span></span>`
      + `<span class="visualmente-oculto">${conta.falado}, igual a quanto?</span>`;
    el.retorno.className = 'ct-retorno';
    el.retorno.textContent = '';
    el.opcoes.style.setProperty('--colunas', lista.length === 3 ? 3 : 2);
    el.opcoes.innerHTML = lista.map((n) => `
      <button type="button" class="ct-opcao" data-valor="${n}"><span>${n}</span></button>`).join('');

    const inicio = relogio.agora();
    const escolha = Number(await aguardarEscolha(el.opcoes, relogio));
    tempos.push(Math.round(relogio.agora() - inicio));

    const botao = (n) => el.opcoes.querySelector(`[data-valor="${n}"]`);
    el.opcoes.classList.add('respondida');
    botao(conta.resposta).classList.add('certa');
    el.conta.innerHTML = `<span aria-hidden="true">${conta.texto} = <span class="ct-resposta">${conta.resposta}</span></span>`;

    if (escolha === conta.resposta) {
      acertos += 1;
      pontos += nivelDaConta;
      el.retorno.classList.add('acerto');
      el.retorno.innerHTML = `${ICONE('check_circle-fill')} Isso!`;
      if (som) tocarAcerto();
      ajuste.registrar(true);
      await relogio.esperar(pausaAcerto);
    } else {
      erros += 1;
      botao(escolha).classList.add('escolhida');
      el.retorno.textContent = `Quase! ${conta.falado} é ${conta.resposta}.`;
      if (som) tocarNota(NOTAS[2], 200); // som neutro: não é um "erro"
      ajuste.registrar(false);
      await relogio.esperar(pausaErro);
    }
    el.opcoes.classList.remove('respondida');
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((s, t) => s + t, 0) / tempos.length)
    : null;

  return { acertos, erros, tempoMedioMs, nivelFinal: ajuste.nivel, pontos, desempate: erros };
}
