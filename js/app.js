/*
  Ponto de entrada do app.
  Carregado com <script type="module">: o navegador roda este arquivo
  depois que a página termina de carregar, e ele pode usar import/export.
*/

import { lerConfig, salvarConfig, aplicarConfig } from './core/settings.js';

// ---------- Service Worker (funcionar offline) ----------
// Navegadores antigos não têm 'serviceWorker': o app funciona normalmente, só sem offline.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .catch((erro) => console.warn('Service Worker não registrado:', erro));
  });
}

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

let telaAtual = mostrarTela({ focar: false });
let veioDoInicio = false;

window.addEventListener('hashchange', () => {
  const nova = mostrarTela({ focar: true });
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
const avisoRapido = document.getElementById('aviso-rapido');
let temporizador;

function avisar(texto) {
  avisoRapido.textContent = texto;
  avisoRapido.classList.add('visivel');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => avisoRapido.classList.remove('visivel'), 4000);
}

// ---------- Treinar agora ----------
// Ainda não há jogos: por enquanto, só avisa.
document.getElementById('treinar').addEventListener('click', () => {
  avisar('O primeiro jogo está chegando. Volte em breve!');
});
