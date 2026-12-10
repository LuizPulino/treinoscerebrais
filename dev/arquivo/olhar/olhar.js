/*
  Olhar Rápido — lógica do jogo.
  Inspirado no treino de "campo de visão útil" (estudo ACTIVE).

  Cada rodada:
  1. cruz no centro (fixar o olhar);
  2. por um instante: um veículo no centro (carro ou caminhão) e uma
     estrela numa das 8 casas em volta (com triângulos para confundir
     nos níveis mais altos);
  3. "máscara" (padrão quadriculado) apaga a imagem da memória visual;
  4. perguntas: qual veículo? onde estava a estrela? Sem limite de tempo.

  Contrato (dev/plano-jogos.md, seção 2.5):
    iniciar(area, { nivel, semTempo, som, relogio, rodadas })
    → Promise com { acertos, erros, tempoMedioMs, nivelFinal }
*/

import { criarAjuste } from '../../js/core/difficulty.js';
import { aguardarEscolha } from '../../js/core/toque.js';
import { tocarAcerto, tocarErro } from '../../js/core/som.js';

// Tempo de exibição (ms) e quantidade de triângulos que confundem, por nível.
// Começa devagar (1,5 s) e cada nível fica cerca de 28% mais rápido que o anterior.
const NIVEIS = {
  1: { exibicaoMs: 1500, distracoes: 0 },
  2: { exibicaoMs: 1080, distracoes: 0 },
  3: { exibicaoMs: 780, distracoes: 0 },
  4: { exibicaoMs: 565, distracoes: 0 },
  5: { exibicaoMs: 410, distracoes: 2 },
  6: { exibicaoMs: 295, distracoes: 2 },
  7: { exibicaoMs: 215, distracoes: 4 },
  8: { exibicaoMs: 155, distracoes: 4 },
  9: { exibicaoMs: 110, distracoes: 6 },
  10: { exibicaoMs: 80, distracoes: 7 },
};

const VEICULOS = {
  carro: { icone: 'directions_car-fill', nome: 'carro' },
  caminhao: { icone: 'local_shipping-fill', nome: 'caminhão' },
};

// Casas em volta do centro (grade 3x3, índice 4 é o centro)
const CASAS = [0, 1, 2, 3, 5, 6, 7, 8];
const NOME_CASA = {
  0: 'em cima, à esquerda', 1: 'em cima', 2: 'em cima, à direita',
  3: 'à esquerda', 5: 'à direita',
  6: 'embaixo, à esquerda', 7: 'embaixo', 8: 'embaixo, à direita',
};

const ICONE = (nome, classe = 'ic') =>
  `<svg class="${classe}" aria-hidden="true"><use href="#${nome}"/></svg>`;

const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export async function iniciar(area, { nivel, semTempo, som, relogio, rodadas = 10 }) {
  area.innerHTML = `
    <div class="olh">
      <p class="olh-rodada" id="olh-rodada"></p>
      <p class="olh-status" id="olh-status" aria-live="polite"></p>

      <div class="olh-palco" id="olh-palco" aria-hidden="true">
        ${Array.from({ length: 9 }, () => '<div class="olh-casa"></div>').join('')}
      </div>

      <div class="olh-veiculos" id="olh-veiculos" hidden>
        ${Object.entries(VEICULOS).map(([valor, v]) => `
          <button type="button" class="olh-opcao" data-valor="${valor}">
            ${ICONE(v.icone, 'ic olh-opcao-ic')}
            <span>${v.nome[0].toUpperCase() + v.nome.slice(1)}</span>
          </button>`).join('')}
      </div>

      <div class="olh-posicoes" id="olh-posicoes" hidden>
        ${Array.from({ length: 9 }, (_, i) => i === 4
          ? `<div class="olh-centro-vazio">${ICONE('add', 'ic olh-fixacao')}</div>`
          : `<button type="button" class="olh-posicao" data-valor="${i}" aria-label="${NOME_CASA[i]}"></button>`
        ).join('')}
      </div>

      <p class="olh-retorno" id="olh-retorno" aria-live="assertive"></p>
    </div>`;

  const el = {
    rodada: area.querySelector('#olh-rodada'),
    status: area.querySelector('#olh-status'),
    palco: area.querySelector('#olh-palco'),
    casas: [...area.querySelectorAll('.olh-casa')],
    veiculos: area.querySelector('#olh-veiculos'),
    posicoes: area.querySelector('#olh-posicoes'),
    retorno: area.querySelector('#olh-retorno'),
  };

  const ajuste = criarAjuste(nivel);
  // Modo sem cronômetro: a imagem fica 50% mais tempo na tela
  const fator = semTempo ? 1.5 : 1;
  let acertos = 0;
  let erros = 0;
  const tempos = [];

  const limparPalco = () => el.casas.forEach((casa) => {
    casa.className = 'olh-casa';
    casa.innerHTML = '';
  });

  const mostrar = (parte) => {
    el.palco.hidden = parte !== 'palco';
    el.veiculos.hidden = parte !== 'veiculos';
    el.posicoes.hidden = parte !== 'posicoes';
  };

  for (let rodada = 1; rodada <= rodadas; rodada++) {
    const params = NIVEIS[Math.floor(ajuste.nivel)];
    const veiculo = sortear(Object.keys(VEICULOS));
    const casaEstrela = sortear(CASAS);
    const casasDistracao = embaralhar(CASAS.filter((c) => c !== casaEstrela)).slice(0, params.distracoes);

    el.rodada.textContent = `Rodada ${rodada} de ${rodadas}`;
    el.retorno.className = 'olh-retorno';
    el.retorno.innerHTML = '';

    // 1. Fixar o olhar no centro
    mostrar('palco');
    limparPalco();
    el.status.textContent = 'Olhe para o centro…';
    el.casas[4].innerHTML = ICONE('add', 'ic olh-fixacao');
    await relogio.esperar(1000);

    // 2. A imagem rápida
    const tempoJogo0 = relogio.agora();
    const tempoReal0 = performance.now();
    el.status.textContent = '';
    el.casas[4].innerHTML = ICONE(VEICULOS[veiculo].icone, 'ic olh-figura');
    el.casas[casaEstrela].innerHTML = ICONE('star-fill', 'ic olh-figura');
    casasDistracao.forEach((c) => {
      el.casas[c].innerHTML = ICONE('change_history', 'ic olh-figura');
    });
    await relogio.mostrarPor(params.exibicaoMs * fator);

    // 3. Máscara: apaga a imagem da memória visual
    limparPalco();
    el.casas.forEach((casa) => casa.classList.add('mascara'));
    await relogio.mostrarPor(250);
    limparPalco();

    // Se houve pausa durante a imagem, ela não foi vista: repete a rodada
    const pausaNaImagem = (performance.now() - tempoReal0) - (relogio.agora() - tempoJogo0);
    if (relogio.pausado || pausaNaImagem > 5) {
      await relogio.esperar(1); // só termina depois de "Continuar"
      rodada -= 1;
      continue;
    }

    // 4. Perguntas (sem limite de tempo)
    const inicio = relogio.agora();
    el.status.textContent = 'Qual veículo apareceu no centro?';
    mostrar('veiculos');
    const respostaVeiculo = await aguardarEscolha(el.veiculos, relogio);

    el.status.textContent = 'Onde estava a estrela?';
    mostrar('posicoes');
    const respostaCasa = Number(await aguardarEscolha(el.posicoes, relogio));
    const tempoMs = Math.round(relogio.agora() - inicio);

    const acertouVeiculo = respostaVeiculo === veiculo;
    const acertouCasa = respostaCasa === casaEstrela;
    const acertou = acertouVeiculo && acertouCasa;

    // Retorno: mostra a resposta certa no palco, com ícone + texto + cor
    mostrar('palco');
    el.status.textContent = '';
    el.casas[4].innerHTML = ICONE(VEICULOS[veiculo].icone, 'ic olh-figura');
    el.casas[casaEstrela].innerHTML = ICONE('star-fill', 'ic olh-figura');
    el.casas[4].classList.add(acertouVeiculo ? 'certa' : 'errada');
    el.casas[casaEstrela].classList.add(acertouCasa ? 'certa' : 'errada');

    if (acertou) {
      acertos += 1;
      tempos.push(tempoMs);
      el.retorno.classList.add('acerto');
      el.retorno.innerHTML = `${ICONE('check_circle-fill')} <span>Isso!</span>`;
      if (som) tocarAcerto();
    } else {
      erros += 1;
      const partes = [];
      if (!acertouVeiculo) partes.push(`No centro era o ${VEICULOS[veiculo].nome}.`);
      if (!acertouCasa) partes.push(`A estrela estava ${NOME_CASA[casaEstrela]}.`);
      el.retorno.classList.add('erro');
      el.retorno.innerHTML = `${ICONE('cancel-fill')} <span>Quase! ${partes.join(' ')}</span>`;
      if (som) tocarErro();
    }

    ajuste.registrar(acertou);
    await relogio.esperar(acertou ? 1300 : 2600);
  }

  const tempoMedioMs = tempos.length
    ? Math.round(tempos.reduce((soma, t) => soma + t, 0) / tempos.length)
    : null;

  return { acertos, erros, tempoMedioMs, nivelFinal: ajuste.nivel };
}
