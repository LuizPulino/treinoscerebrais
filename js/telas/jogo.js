/*
  Moldura dos jogos: tudo o que é comum a todos eles.

  1. Apresentação: nome, habilidade, "Por que treinar isso?", "Como jogar?",
     "Níveis" (prévias do nível 1, 5 e 10, D41) e o botão Começar.
  2. Partida: chama iniciar() do jogo, com botão de pausa e de sair.
  3. Fim: salva o resultado, celebra (D11) e oferece "Mais um?" (outro
     jogo) ou "Jogar de novo" (o mesmo).

  O jogo em si (games/<id>/<id>.js) não sabe nada disso.
*/

import { carregarJogo, proximoJogo } from '../core/jogos.js';
import { compartilhar, enderecoDoApp } from '../core/compartilhar.js';
import { criarRelogio } from '../core/relogio.js';
import { nivelInicial } from '../core/difficulty.js';
import { lerConfig } from '../core/settings.js';
import { preparar as prepararSom, tocarFim, tocarSininhos } from '../core/som.js';
import {
  registrarPartida, nivelSalvo, diasTreinadosNoMes, nomeDoMes, partidasHoje,
} from '../core/progresso.js';
import { registrarRecorde } from '../core/recordes.js';
import { animarPartida, pararAnimacao, textoValor } from './recordes.js';
import { desenharPrevias } from './previas.js';

const $ = (id) => document.getElementById(id);

const el = {
  titulo: $('jogo-titulo'),
  pausar: $('jogo-pausar'),
  sair: $('jogo-sair'),
  apresentacao: $('jogo-apresentacao'),
  habilidade: $('jogo-habilidade'),
  comecar: $('jogo-comecar'),
  compartilhar: $('jogo-compartilhar'),
  passos: $('jogo-passos'),
  porque: $('jogo-porque'),
  refs: $('jogo-refs'),
  niveis: $('jogo-niveis'),
  niveisDobra: $('jogo-niveis-dobra'),
  area: $('jogo-area'),
  fim: $('jogo-fim'),
  fimTitulo: $('fim-titulo'),
  fimResultado: $('fim-resultado'),
  verRecordes: $('jogo-ver-recordes'),
  fimRecordesTitulo: $('fim-recordes-titulo'),
  fimRecordes: $('fim-recordes'),
  fimRecordeFrase: $('fim-recorde-frase'),
  fimDias: $('fim-dias'),
  fimDescanso: $('fim-descanso'),
  fimMais: $('fim-mais'),
  fimMaisNome: $('fim-mais-nome'),
  fimRepetir: $('fim-repetir'),
  fimInicio: $('fim-inicio'),
  pausa: $('jogo-pausa'),
  continuar: $('pausa-continuar'),
  pausaSair: $('pausa-sair'),
};

let jogoAtual = null;   // info.js do jogo aberto
let controle = null;    // AbortController da partida em andamento
let relogio = null;
let avisar = () => {}; // aviso rápido (snackbar) da tela, vindo do app.js
let voltarParaLista = () => { location.hash = 'jogos'; }; // vindo do app.js

// Texto vindo de dados vira texto, nunca HTML
function texto(valor) {
  const span = document.createElement('span');
  span.textContent = valor;
  return span.innerHTML;
}

function mostrarParte(parte) {
  el.apresentacao.hidden = parte !== 'apresentacao';
  el.area.hidden = parte !== 'partida';
  el.fim.hidden = parte !== 'fim';
  el.pausar.hidden = parte !== 'partida';
  // O CSS esconde o card de atualização só durante a partida (não na apresentação nem no fim)
  document.body.toggleAttribute('data-partida', parte === 'partida');
}

// ---------- 1. Apresentação ----------
export function abrirJogo(info, opcoes = {}) {
  encerrarJogo();
  jogoAtual = info;
  if (opcoes.avisar) avisar = opcoes.avisar;
  if (opcoes.voltar) voltarParaLista = opcoes.voltar;

  carregarCss(`games/${info.id}/${info.id}.css`);
  carregarJogo(info).catch(() => {}); // já começa a baixar o código

  el.titulo.textContent = info.nome;
  el.verRecordes.href = `#recordes/${info.id}`;
  el.habilidade.textContent = info.habilidade;
  el.passos.innerHTML = info.comoJogar.map((p) => `<li>${texto(p)}</li>`).join('');
  el.porque.innerHTML = info.porQue.map((p) => `<p>${texto(p)}</p>`).join('');
  el.refs.innerHTML = info.referencias.map((r) => `
    <li>
      ${texto(r.autores)} (${texto(r.ano)}). <cite>${texto(r.titulo)}</cite>. ${texto(r.revista)}.
      <a href="https://doi.org/${texto(r.doi)}" target="_blank" rel="noopener">doi.org/${texto(r.doi)}</a>
      ${r.idioma === 'en' ? '<span class="nota">(em inglês)</span>' : ''}
      ${r.conferida ? '' : '<span class="nota">(em verificação)</span>'}
    </li>`).join('');

  // Prévias dos níveis (D41): só aparece se o jogo descreveu os exemplos
  el.niveis.innerHTML = desenharPrevias(info.niveis || []);
  el.niveisDobra.hidden = !info.niveis?.length;

  mostrarParte('apresentacao');
}

function carregarCss(href) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.append(link);
}

// ---------- 2. Partida ----------
async function comecar() {
  if (!jogoAtual) return;
  const info = jogoAtual;
  const config = lerConfig();
  if (config.som) prepararSom(); // precisa acontecer dentro do toque
  pararAnimacao(); // "Jogar de novo" no meio da animação dos recordes

  controle = new AbortController();
  relogio = criarRelogio(controle.signal);
  mostrarParte('partida');
  el.titulo.focus();

  try {
    const modulo = await carregarJogo(info);
    const resultado = await modulo.iniciar(el.area, {
      nivel: nivelInicial(nivelSalvo(info.id)),
      semTempo: config.semTempo,
      som: config.som,
      relogio,
      rodadas: info.rodadas,
    });
    mostrarFim(info, resultado, config);
  } catch (erro) {
    if (erro.name === 'AbortError') return; // a pessoa saiu do jogo
    console.error(erro);
    avisar('Algo deu errado no jogo. Tente de novo.');
    mostrarParte('apresentacao');
  } finally {
    controle = null;
  }
}

function pausar() {
  if (!relogio || !controle) return;
  relogio.pausar();
  el.pausa.hidden = false;
  el.continuar.focus();
}

function continuar() {
  el.pausa.hidden = true;
  relogio?.continuar();
  el.pausar.focus();
}

// Cancela a partida em andamento (ao sair, voltar ou trocar de tela)
export function encerrarJogo() {
  pararAnimacao();
  controle?.abort();
  controle = null;
  el.pausa.hidden = true;
}

// ---------- 3. Fim e celebração ----------
function mostrarFim(info, resultado, config) {
  registrarPartida(info.id, resultado);
  const total = resultado.acertos + resultado.erros;

  el.fimResultado.textContent = info.resumo
    ? info.resumo(resultado)
    : `Você acertou ${resultado.acertos} de ${total} ${info.unidade || 'rodadas'}.`;

  const dias = diasTreinadosNoMes();
  el.fimDias.textContent = `${dias} ${dias === 1 ? 'dia treinado' : 'dias treinados'} em ${nomeDoMes()}`;

  // Depois do treino completo (3 partidas), sugere descansar (ética, D11)
  el.fimDescanso.hidden = partidasHoje() < 3;

  // "Mais um?" leva a outro jogo (variar a habilidade treinada)
  const proximo = proximoJogo(info);
  el.fimMais.hidden = proximo === info;
  el.fimMaisNome.textContent = proximo.nome;

  if (config.som) tocarFim();
  mostrarParte('fim');
  el.fimTitulo.focus();
  mostrarRecordes(info, resultado, config);
}

/*
  Recordes (D28): substitui a antiga frase "Melhor que na última vez!".
  O card da partida começa abaixo do último e sobe a cada 0,1 s.
  Sininhos de comemoração quando ele sobe (e no primeiro recorde do jogo).
*/
async function mostrarRecordes(info, resultado, config) {
  const temRecordes = Boolean(info.recorde) && typeof resultado.pontos === 'number';
  el.fimRecordesTitulo.hidden = !temRecordes;
  el.fimRecordes.hidden = !temRecordes;
  el.fimRecordeFrase.textContent = '';
  if (!temRecordes) {
    el.fimRecordes.replaceChildren();
    return;
  }

  const registro = registrarRecorde(info, resultado);
  const { anteriores, partida, posicao } = registro;
  el.fimRecordesTitulo.textContent = `Recordes de ${info.nome}`;

  const terminou = await animarPartida(el.fimRecordes, info, registro);
  if (!terminou) return; // a pessoa saiu ou começou outra partida

  const primeira = anteriores.length === 0;
  const subiu = posicao !== -1 && posicao < anteriores.length;
  let frase;
  if (primeira) frase = 'Primeira partida! Este é o seu primeiro recorde.';
  else if (posicao === 0) frase = 'Novo recorde!';
  else if (subiu) frase = `Sua partida ficou em ${posicao + 1}º lugar!`;
  else if (posicao !== -1) frase = `Sua partida entrou na lista, em ${posicao + 1}º lugar.`;
  else frase = `Esta partida: ${textoValor(info.recorde, partida.valor)}. Cada treino conta!`;
  el.fimRecordeFrase.textContent = frase;

  if (config.som && (primeira || subiu)) tocarSininhos();
}

// ---------- Eventos ----------
el.comecar.addEventListener('click', comecar);
el.fimRepetir.addEventListener('click', comecar);
// "Mais um?" vai para o endereço do próximo jogo; o app.js abre a apresentação
el.fimMais.addEventListener('click', () => {
  location.hash = `jogo/${proximoJogo(jogoAtual).id}`;
});

// ---------- Compartilhar este jogo ----------
// O link leva direto à apresentação deste jogo (#jogo/<id>)
el.compartilhar.addEventListener('click', () => {
  if (!jogoAtual) return;
  compartilhar({
    titulo: `${jogoAtual.nome} — Treinos Cerebrais`,
    texto: `Experimente o jogo “${jogoAtual.nome}” no Treinos Cerebrais: gratuito, sem cadastro e sem anúncios.`,
    url: `${enderecoDoApp()}#jogo/${jogoAtual.id}`,
    avisar,
  });
});
el.pausar.addEventListener('click', pausar);
el.continuar.addEventListener('click', continuar);

function sair() {
  encerrarJogo();
  location.hash = '';
}

// Botão voltar do topo (D29), em todas as partes do jogo:
// - na partida: encerra e volta para a apresentação do jogo;
// - na apresentação e no fim: volta para a lista de jogos.
el.sair.addEventListener('click', () => {
  if (controle) {
    encerrarJogo();
    mostrarParte('apresentacao');
    el.titulo.focus();
    return;
  }
  voltarParaLista();
});
el.pausaSair.addEventListener('click', sair);
el.fimInicio.addEventListener('click', sair);

// Se a pessoa trocar de app ou bloquear a tela no meio da partida, pausa sozinho
document.addEventListener('visibilitychange', () => {
  if (document.hidden && controle && !relogio.pausado) pausar();
});
