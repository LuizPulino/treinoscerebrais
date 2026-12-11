/*
  Palavras — "Qual não combina?" (vocabulário e categorias).

  Aparecem algumas palavras da mesma categoria e UMA de outra categoria
  (ex.: banana, maçã, uva, CADEIRA). A pessoa toca na que não combina.
  Sem tempo.

  Sem "perder" (D23): errou, o jogo mostra qual era e explica por quê
  ("Cadeira é um móvel; as outras são frutas."), sem vermelho e sem som
  de erro.

  Dificuldade (criarAjuste: 2 acertos seguidos sobem meio nível, 1 erro
  desce meio nível):
  - categorias distantes (frutas × móveis) nos níveis baixos;
  - categorias parecidas (frutas × legumes) nos níveis altos;
  - de 4 a 6 palavras.

  Pontos para os recordes: cada acerto vale o nível em que foi feito (1 a 10).

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, semTempo, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal, pontos, desempate }
    desempate = erros (menos é melhor).
*/

import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { tocarAcerto, tocarNota, NOTAS } from '../../js/core/som.js';
import { CATEGORIAS, NAO_JUNTAR } from './categorias.js';

const ICONE = (nome) => `<svg class="ic" aria-hidden="true"><use href="#${nome}"/></svg>`;
const maiuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);

// O que cada nível significa: quantas palavras e se as categorias são parecidas
const NIVEIS = {
  1: { palavras: 4, parecidas: false },
  2: { palavras: 4, parecidas: false },
  3: { palavras: 5, parecidas: false },
  4: { palavras: 5, parecidas: false },
  5: { palavras: 4, parecidas: true },
  6: { palavras: 4, parecidas: true },
  7: { palavras: 5, parecidas: true },
  8: { palavras: 5, parecidas: true },
  9: { palavras: 6, parecidas: true },
  10: { palavras: 6, parecidas: true },
};

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const sortearUm = (lista) => lista[Math.floor(Math.random() * lista.length)];

const podeJuntar = (a, b) => a !== b
  && !NAO_JUNTAR.some(([x, y]) => (x === a.id && y === b.id) || (x === b.id && y === a.id));

// Todos os pares possíveis (base, intrusa) de cada tipo
const PARES = { parecidas: [], distantes: [] };
for (const base of CATEGORIAS) {
  for (const outra of CATEGORIAS) {
    if (!podeJuntar(base, outra)) continue;
    PARES[base.grupo === outra.grupo ? 'parecidas' : 'distantes'].push([base, outra]);
  }
}

// Monta uma rodada; evita repetir a categoria base da rodada anterior
function montarRodada({ palavras, parecidas }, baseAnterior) {
  const opcoes = PARES[parecidas ? 'parecidas' : 'distantes'].filter(([base]) => base !== baseAnterior);
  const [base, outra] = sortearUm(opcoes);
  const daBase = embaralhar(base.palavras).slice(0, palavras - 1);
  const intrusa = sortearUm(outra.palavras);
  return { base, outra, intrusa, lista: embaralhar([...daBase, intrusa]) };
}

export { NIVEIS, PARES, montarRodada }; // usados só nos testes

export async function iniciar(area, { nivel, semTempo, som, relogio, rodadas = 8 }) {
  area.innerHTML = `
    <div class="pl">
      <p class="pl-rodada" id="pl-rodada"></p>
      <p class="pl-pergunta" id="pl-pergunta">Qual não combina?</p>
      <div class="pl-opcoes" id="pl-opcoes"></div>
      <p class="pl-retorno" id="pl-retorno" aria-live="polite"></p>
    </div>`;

  const el = {
    rodada: area.querySelector('#pl-rodada'),
    opcoes: area.querySelector('#pl-opcoes'),
    retorno: area.querySelector('#pl-retorno'),
  };

  const ajuste = criarAjuste(nivel);
  const pausaAcerto = semTempo ? 2600 : 1900;
  const pausaErro = semTempo ? 3800 : 2800;
  let acertos = 0;
  let erros = 0;
  let pontos = 0;
  let baseAnterior = null;
  const tempos = [];

  for (let rodada = 1; rodada <= rodadas; rodada++) {
    const nivelDaRodada = Math.floor(ajuste.nivel);
    const r = montarRodada(NIVEIS[nivelDaRodada], baseAnterior);
    baseAnterior = r.base;

    el.rodada.textContent = `Rodada ${rodada} de ${rodadas}`;
    el.retorno.className = 'pl-retorno';
    el.retorno.textContent = '';
    el.opcoes.innerHTML = r.lista.map((p) => `
      <button type="button" class="pl-opcao" data-valor="${p}"><span>${p}</span></button>`).join('');

    const inicio = relogio.agora();
    const escolha = await aguardarEscolha(el.opcoes, relogio);
    tempos.push(Math.round(relogio.agora() - inicio));

    const botao = (p) => el.opcoes.querySelector(`[data-valor="${p}"]`);
    el.opcoes.classList.add('respondida');
    botao(r.intrusa).classList.add('certa');
    const explicacao = `${maiuscula(r.intrusa)} é ${r.outra.singular}; as outras são ${r.base.plural}.`;

    if (escolha === r.intrusa) {
      acertos += 1;
      pontos += nivelDaRodada;
      el.retorno.classList.add('acerto');
      el.retorno.innerHTML = `${ICONE('check_circle-fill')} <span>Isso! ${explicacao}</span>`;
      if (som) tocarAcerto();
      ajuste.registrar(true);
      await relogio.esperar(pausaAcerto);
    } else {
      erros += 1;
      botao(escolha).classList.add('escolhida');
      el.retorno.textContent = `Quase! ${explicacao}`;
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
