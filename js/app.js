/*
  Ponto de entrada do app.
  Carregado com <script type="module">: o navegador roda este arquivo
  depois que a página termina de carregar, e ele pode usar import/export.
*/

import { lerConfig, salvarConfig, aplicarConfig } from './core/settings.js';
import { CATEGORIAS, jogoDoDia, buscarJogo } from './core/jogos.js';
import { treinouHoje, diasTreinadosNoMes, nomeDoMes } from './core/progresso.js';
import { abrirJogo, encerrarJogo } from './telas/jogo.js';
import { iniciarAtualizacao } from './core/atualizacao.js';
import { compartilhar, enderecoDoApp } from './core/compartilhar.js';
import { lerRecordes } from './core/recordes.js';
import { desenharLista } from './telas/recordes.js';
import { tamanhoDoApp, formatarMB } from './core/espaco.js';
import { iniciarInstalacao } from './core/instalar.js';
import { lerDados, salvarDados } from './core/storage.js';

// ---------- Ícones (D23) ----------
// O arquivo de ícones é colocado DENTRO da página, e os ícones usam só
// <use href="#nome"/>. Antes eles apontavam para "img/simbolos.svg#nome",
// e o navegador podia reaproveitar uma cópia velha desse arquivo depois de
// uma atualização (ícones novos apareciam vazios).
fetch('img/simbolos.svg')
  .then((resposta) => resposta.text())
  .then((svg) => {
    const caixa = document.createElement('div');
    caixa.hidden = true;
    caixa.setAttribute('aria-hidden', 'true');
    caixa.innerHTML = svg;
    document.body.prepend(caixa);
  })
  .catch(() => {}); // sem ícones, o app continua funcionando (os botões têm texto ou aria-label)

// ---------- Espaço ocupado no aparelho (D30) ----------
// Calculado quando a versão em uso é conhecida e a cada volta à tela inicial
// (os recordes e o progresso crescem um pouquinho a cada partida).
let versaoAtiva = null;

async function atualizarEspaco() {
  const bytes = await tamanhoDoApp(versaoAtiva);
  const card = document.getElementById('espaco');
  if (bytes === null) return; // ainda guardando os arquivos: o card fica escondido
  document.getElementById('espaco-texto').textContent = `Este app ocupa apenas ${formatarMB(bytes)} no seu celular.`;
  card.hidden = false;
}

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
    versaoAtiva = versao;
    atualizarEspaco();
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
// Cada jogo tem o próprio endereço, #jogo/<id> (ex.: #jogo/pares), que pode
// ser compartilhado. #jogo sozinho abre a sugestão do dia.
// Usar o # faz o botão "voltar" do celular funcionar naturalmente.
const telas = document.querySelectorAll('[data-tela]');

function lerEndereco() {
  const [pedida, detalhe = ''] = location.hash.slice(1).split('/');
  const existe = [...telas].some((tela) => tela.dataset.tela === pedida);
  return { nome: existe ? pedida : 'inicio', detalhe };
}

function mostrarTela({ focar }) {
  const endereco = lerEndereco();

  telas.forEach((tela) => {
    tela.hidden = tela.dataset.tela !== endereco.nome;
  });

  window.scrollTo(0, 0);

  // Leva o foco para o título da tela, para quem usa leitor de tela saber onde está
  if (focar) document.querySelector(`[data-tela="${endereco.nome}"] h1`)?.focus();

  return endereco;
}

// O que fazer ao entrar ou sair de cada tela
function aoTrocarTela(anterior, nova) {
  document.body.dataset.tela = nova.nome;
  if (anterior?.nome === 'jogo' && nova.nome !== 'jogo') encerrarJogo();
  // Abre o jogo do endereço (ou a sugestão do dia, se não houver um jogo válido).
  // Também ao trocar de um jogo para outro ("Mais um?").
  if (nova.nome === 'jogo' && (anterior?.nome !== 'jogo' || anterior.detalhe !== nova.detalhe)) {
    abrirJogo(buscarJogo(nova.detalhe) || jogoDoDia(), { avisar, voltar: voltarParaLista });
  }
  if (nova.nome === 'jogos') montarListaJogos();
  if (nova.nome === 'recordes') abrirRecordes(nova.detalhe);
  if (nova.nome === 'inicio') atualizarInicio();
  // Saindo do jogo com uma versão nova esperando: o card reaparece pulsando
  if (anterior?.nome === 'jogo' && nova.nome !== 'jogo' && !document.getElementById('atualizacao').hidden) {
    pulsar(document.getElementById('atualizacao-versao'));
  }
}

let telaAtual = mostrarTela({ focar: false });
let veioDoInicio = false;
let telaAnterior = null;

window.addEventListener('hashchange', () => {
  const nova = mostrarTela({ focar: true });
  aoTrocarTela(telaAtual, nova);
  veioDoInicio = telaAtual.nome === 'inicio' && nova.nome !== 'inicio';
  telaAnterior = telaAtual;
  telaAtual = nova;
});

// Voltar: se viemos da tela inicial, usa o histórico (como o botão do celular);
// se a pessoa abriu direto em #config ou #jogos, vai para a inicial.
function voltar() {
  if (veioDoInicio && history.length > 1) {
    history.back();
  } else {
    location.hash = '';
  }
}
// Voltar das Configurações: para a tela de onde a pessoa veio (a engrenagem
// está em todas as telas); aberta direto pelo endereço, vai para a inicial.
document.getElementById('voltar').addEventListener('click', () => {
  if (telaAnterior && history.length > 1) {
    history.back();
  } else {
    location.hash = '';
  }
});

// Voltar de um jogo (D29): para a lista de jogos, pelo histórico se viemos dela
function voltarParaLista() {
  if (telaAnterior?.nome === 'jogos' && history.length > 1) {
    history.back();
  } else {
    location.hash = 'jogos';
  }
}
document.getElementById('jogos-voltar').addEventListener('click', voltar);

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
  if (versaoAtiva) atualizarEspaco();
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

// ---------- Compartilhar o app (tela inicial) ----------
document.getElementById('compartilhar-app').addEventListener('click', () => {
  compartilhar({
    titulo: 'Treinos Cerebrais',
    texto: 'Conheça o Treinos Cerebrais: jogos gratuitos para treinar a mente, um pouquinho por dia. Sem cadastro e sem anúncios.',
    url: enderecoDoApp(),
    avisar,
  });
});

// ---------- Instalar no celular (D33) ----------
iniciarInstalacao({ avisar });

// ---------- Treinar agora: lista de jogos para escolher ----------
document.getElementById('treinar').addEventListener('click', () => {
  location.hash = 'jogos';
});

const listaJogos = document.getElementById('lista-jogos');

const icone = (nome, classe = 'ic') => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', classe);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#${nome}`);
  svg.append(use);
  return svg;
};

// A sugestão do dia vem primeiro, com um selo; depois, os jogos por categoria (D39)
function cartaoJogo(jogo, sugestao) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'cartao-jogo';
  botao.dataset.id = jogo.id;

  const texto = document.createElement('span');
  texto.className = 'cartao-jogo-texto';
  if (sugestao) {
    const selo = document.createElement('span');
    selo.className = 'selo';
    selo.textContent = 'Sugestão de hoje';
    texto.append(selo);
  }
  const nome = document.createElement('span');
  nome.className = 'cartao-jogo-nome';
  nome.textContent = jogo.nome;
  const habilidade = document.createElement('span');
  habilidade.className = 'cartao-jogo-habilidade';
  habilidade.textContent = jogo.habilidade;
  texto.append(nome, habilidade);

  botao.append(icone(jogo.icone, 'ic cartao-jogo-icone'), texto, icone('chevron_right', 'ic cartao-jogo-seta'));
  const item = document.createElement('li');
  item.append(botao);
  return item;
}

function listaDe(itens, rotulo) {
  const lista = document.createElement('ul');
  lista.className = 'lista-jogos';
  if (rotulo) lista.setAttribute('aria-labelledby', rotulo);
  lista.append(...itens);
  return lista;
}

/*
  Cada categoria abre e fecha com um toque (D40). Começam fechadas; o app
  lembra quais a pessoa deixou abertas (dados salvos, categoriasAbertas).
*/
function montarListaJogos() {
  const sugestao = jogoDoDia();
  const abertas = new Set(lerDados().categoriasAbertas || []);
  const partes = [listaDe([cartaoJogo(sugestao, true)])];
  CATEGORIAS.forEach((categoria, i) => {
    const grupo = document.createElement('details');
    grupo.className = 'categoria-jogos';
    grupo.open = abertas.has(categoria.nome);

    const titulo = document.createElement('summary');
    titulo.className = 'categoria-titulo';
    titulo.id = `categoria-${i}`;
    const nome = document.createElement('span');
    nome.className = 'categoria-nome';
    nome.textContent = categoria.nome;
    const quantos = document.createElement('span');
    quantos.className = 'categoria-quantos';
    const n = categoria.jogos.length;
    quantos.textContent = `${n} ${n === 1 ? 'jogo' : 'jogos'}`;
    titulo.append(nome, quantos, icone('chevron_right', 'ic categoria-seta'));

    grupo.append(titulo, listaDe(categoria.jogos.map((jogo) => cartaoJogo(jogo, false)), titulo.id));
    grupo.addEventListener('toggle', () => {
      const dados = lerDados();
      const lista = new Set(dados.categoriasAbertas || []);
      if (grupo.open) lista.add(categoria.nome);
      else lista.delete(categoria.nome);
      dados.categoriasAbertas = [...lista];
      salvarDados(dados);
    });
    partes.push(grupo);
  });
  listaJogos.replaceChildren(...partes);
}

listaJogos.addEventListener('click', (evento) => {
  const botao = evento.target.closest('.cartao-jogo');
  if (!botao) return;
  location.hash = `jogo/${botao.dataset.id}`;
});

// ---------- Recordes de um jogo (#recordes/<id>, D28) ----------
// A lista parada, sem card de partida. Sem partidas ainda: convite para jogar.
const recordesLista = document.getElementById('recordes-lista');

function abrirRecordes(id) {
  const jogo = buscarJogo(id);
  if (!jogo) {
    location.replace('#jogos'); // endereço com jogo desconhecido
    return;
  }
  document.getElementById('recordes-titulo').textContent = `Recordes de ${jogo.nome}`;
  const recordes = lerRecordes(jogo.id);
  desenharLista(recordesLista, jogo, recordes);
  recordesLista.hidden = recordes.length === 0;
  document.getElementById('recordes-vazio').hidden = recordes.length > 0;
  document.getElementById('recordes-jogar').href = `#jogo/${jogo.id}`;
}

// Voltar: para a apresentação do jogo (pelo histórico, se viemos de lá)
document.getElementById('recordes-voltar').addEventListener('click', () => {
  const { detalhe } = telaAtual;
  if (telaAnterior?.nome === 'jogo' && telaAnterior.detalhe === detalhe && history.length > 1) {
    history.back();
  } else {
    location.hash = `jogo/${detalhe}`;
  }
});

// Primeira abertura: prepara a tela em que o app abriu
aoTrocarTela(null, telaAtual);
