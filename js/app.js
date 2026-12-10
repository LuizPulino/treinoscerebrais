/*
  Ponto de entrada do app.
  Carregado com <script type="module">: o navegador roda este arquivo
  depois que a página termina de carregar, e ele pode usar import/export.
*/

import { lerConfig, salvarConfig, aplicarConfig } from './core/settings.js';
import { jogoDoDia } from './core/jogos.js';
import { treinouHoje, diasTreinadosNoMes, nomeDoMes } from './core/progresso.js';
import { abrirJogo, encerrarJogo } from './telas/jogo.js';
import { iniciarAtualizacao } from './core/atualizacao.js';

// ---------- Service Worker: offline, versão e atualização (D19) ----------
// Faz um elemento pulsar (reinicia a animação se ela já tiver acontecido)
function pulsar(elemento) {
  elemento.classList.remove('pulsar');
  void elemento.offsetWidth; // força o navegador a "esquecer" a animação anterior
  elemento.classList.add('pulsar');
}

iniciarAtualizacao({
  aoVersao(versao) {
    const elemento = document.getElementById('versao');
    elemento.textContent = `v${versao}`;
    pulsar(elemento);
  },
  aoNovaVersao(versao, atualizar) {
    const elemento = document.getElementById('atualizacao-versao');
    elemento.textContent = versao ? `v${versao}` : '';
    pulsar(elemento);
    document.getElementById('atualizacao').hidden = false;
    document.body.dataset.atualizacao = 'sim';
    document.getElementById('atualizar').onclick = (evento) => {
      evento.currentTarget.disabled = true;
      evento.currentTarget.textContent = 'Atualizando…';
      atualizar();
    };
  },
});

// ---------- Configurações ----------
const config = lerConfig();
aplicarConfig(config);

const form = document.getElementById('form-config');

// Preenche o formulário com o que está salvo
form.elements.tamanhoFonte.value = config.tamanhoFonte;
form.elements.tema.value = config.tema;
form.elements.altoContraste.checked = config.altoContraste;
form.elements.semTempo.checked = config.semTempo;
form.elements.som.checked = config.som;

// Qualquer mudança no formulário é salva e aplicada na hora
form.addEventListener('change', () => {
  salvarConfig({
    tamanhoFonte: form.elements.tamanhoFonte.value,
    tema: form.elements.tema.value,
    altoContraste: form.elements.altoContraste.checked,
    semTempo: form.elements.semTempo.checked,
    som: form.elements.som.checked,
  });
});

// ---------- Navegação entre telas ----------
// Cada tela é um elemento com data-tela="nome". O endereço #nome mostra a tela;
// sem # (ou com um nome desconhecido), mostra a inicial.
// Usar o # faz o botão "voltar" do celular funcionar naturalmente.
const telas = document.querySelectorAll('[data-tela]');

function mostrarTela({ focar }) {
  const pedida = location.hash.slice(1);
  const existe = [...telas].some((tela) => tela.dataset.tela === pedida);
  const nome = existe ? pedida : 'inicio';

  telas.forEach((tela) => {
    tela.hidden = tela.dataset.tela !== nome;
  });

  window.scrollTo(0, 0);

  // Leva o foco para o título da tela, para quem usa leitor de tela saber onde está
  if (focar) document.querySelector(`[data-tela="${nome}"] h1`)?.focus();

  return nome;
}

// O que fazer ao entrar ou sair de cada tela
function aoTrocarTela(anterior, nova) {
  document.body.dataset.tela = nova; // o CSS esconde o card de atualização durante o jogo
  if (anterior === 'jogo' && nova !== 'jogo') encerrarJogo();
  if (nova === 'jogo' && anterior !== 'jogo') abrirJogo(jogoDoDia(), { avisarErro: avisar });
  if (nova === 'inicio') atualizarInicio();
  // Saindo do jogo com uma versão nova esperando: o card reaparece pulsando
  if (anterior === 'jogo' && nova !== 'jogo' && !document.getElementById('atualizacao').hidden) {
    pulsar(document.getElementById('atualizacao-versao'));
  }
}

let telaAtual = mostrarTela({ focar: false });
let veioDoInicio = false;

window.addEventListener('hashchange', () => {
  const nova = mostrarTela({ focar: true });
  aoTrocarTela(telaAtual, nova);
  veioDoInicio = telaAtual === 'inicio' && nova !== 'inicio';
  telaAtual = nova;
});

// Voltar: se viemos da tela inicial, usa o histórico (como o botão do celular);
// se a pessoa abriu direto em #config, vai para a inicial.
document.getElementById('voltar').addEventListener('click', () => {
  if (veioDoInicio && history.length > 1) {
    history.back();
  } else {
    location.hash = '';
  }
});

// ---------- Saudação ----------
const hora = new Date().getHours();
const saudacao =
  hora >= 5 && hora < 12 ? 'Bom dia!' :
  hora >= 12 && hora < 18 ? 'Boa tarde!' :
  'Boa noite!';
document.getElementById('saudacao').textContent = saudacao;

// ---------- Aviso rápido (snackbar) ----------
// (function: pode ser usada antes desta linha, pois o JavaScript "eleva" funções)
const avisoRapido = document.getElementById('aviso-rapido');
let temporizador;

function avisar(texto) {
  avisoRapido.textContent = texto;
  avisoRapido.classList.add('visivel');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => avisoRapido.classList.remove('visivel'), 4000);
}

// ---------- Tela inicial: já treinou hoje? ----------
function atualizarInicio() {
  const jaTreinou = treinouHoje();
  document.getElementById('hoje').hidden = !jaTreinou;
  document.getElementById('convite').textContent = jaTreinou
    ? 'Quer treinar mais um pouco?'
    : 'Que tal um treino de 1 minuto?';
  if (jaTreinou) {
    const dias = diasTreinadosNoMes();
    document.getElementById('hoje-texto').textContent =
      `Você já treinou hoje. ${dias} ${dias === 1 ? 'dia treinado' : 'dias treinados'} em ${nomeDoMes()}.`;
  }
}

// ---------- Treinar agora: abre o jogo do dia ----------
document.getElementById('treinar').addEventListener('click', () => {
  location.hash = 'jogo';
});

// Primeira abertura: prepara a tela em que o app abriu
aoTrocarTela(null, telaAtual);
