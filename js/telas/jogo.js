/*
  Moldura dos jogos: tudo o que é comum a todos eles.

  1. Apresentação: nome, frase, "Como jogar?" e "Por que treinar isso?".
  2. Partida: chama iniciar() do jogo, com botão de pausa e de sair.
  3. Fim: salva o resultado, celebra (D11) e oferece "Mais um?" (outro
     jogo) ou "Jogar de novo" (o mesmo).

  O jogo em si (games/<id>/<id>.js) não sabe nada disso.
*/

import { carregarJogo, proximoJogo } from '../core/jogos.js';
import { criarRelogio } from '../core/relogio.js';
import { nivelInicial } from '../core/difficulty.js';
import { lerConfig } from '../core/settings.js';
import { preparar as prepararSom, tocarFim } from '../core/som.js';
import {
  registrarPartida, nivelSalvo, diasTreinadosNoMes, nomeDoMes, partidasHoje,
} from '../core/progresso.js';

const $ = (id) => document.getElementById(id);

const el = {
  titulo: $('jogo-titulo'),
  pausar: $('jogo-pausar'),
  sair: $('jogo-sair'),
  apresentacao: $('jogo-apresentacao'),
  habilidade: $('jogo-habilidade'),
  frase: $('jogo-frase'),
  comecar: $('jogo-comecar'),
  compartilhar: $('jogo-compartilhar'),
  passos: $('jogo-passos'),
  porque: $('jogo-porque'),
  refs: $('jogo-refs'),
  area: $('jogo-area'),
  fim: $('jogo-fim'),
  fimTitulo: $('fim-titulo'),
  fimResultado: $('fim-resultado'),
  fimComparacao: $('fim-comparacao'),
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

  carregarCss(`games/${info.id}/${info.id}.css`);
  carregarJogo(info).catch(() => {}); // já começa a baixar o código

  el.titulo.textContent = info.nome;
  el.habilidade.textContent = info.habilidade;
  el.frase.textContent = info.frase;
  el.passos.innerHTML = info.comoJogar.map((p) => `<li>${texto(p)}</li>`).join('');
  el.porque.innerHTML = info.porQue.map((p) => `<p>${texto(p)}</p>`).join('');
  el.refs.innerHTML = info.referencias.map((r) => `
    <li>
      ${texto(r.autores)} (${texto(r.ano)}). <cite>${texto(r.titulo)}</cite>. ${texto(r.revista)}.
      <a href="https://doi.org/${texto(r.doi)}" target="_blank" rel="noopener">doi.org/${texto(r.doi)}</a>
      ${r.idioma === 'en' ? '<span class="nota">(em inglês)</span>' : ''}
      ${r.conferida ? '' : '<span class="nota">(em verificação)</span>'}
    </li>`).join('');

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
  controle?.abort();
  controle = null;
  el.pausa.hidden = true;
}

// ---------- 3. Fim e celebração ----------
function mostrarFim(info, resultado, config) {
  const { anterior } = registrarPartida(info.id, resultado);
  const total = resultado.acertos + resultado.erros;

  el.fimResultado.textContent = info.resumo
    ? info.resumo(resultado)
    : `Você acertou ${resultado.acertos} de ${total} ${info.unidade || 'rodadas'}.`;

  // Compara só com a própria pessoa, e sempre com gentileza.
  // Usa a proporção de acertos (o tamanho da partida pode mudar com o nível).
  const proporcao = (r) => r.acertos / Math.max(1, r.acertos + r.erros);
  let comparacao;
  if (!anterior) comparacao = 'Primeira partida! Agora você já sabe como é.';
  else if (proporcao(resultado) > proporcao(anterior) + 0.01) comparacao = 'Melhor que na última vez!';
  else if (Math.abs(proporcao(resultado) - proporcao(anterior)) <= 0.01) comparacao = 'Igual à última vez. Constância é o que conta!';
  else comparacao = 'Cada dia é diferente. O importante é ter treinado.';
  el.fimComparacao.textContent = comparacao;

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
}

// ---------- Eventos ----------
el.comecar.addEventListener('click', comecar);
el.fimRepetir.addEventListener('click', comecar);
// "Mais um?" vai para o endereço do próximo jogo; o app.js abre a apresentação
el.fimMais.addEventListener('click', () => {
  location.hash = `jogo/${proximoJogo(jogoAtual).id}`;
});

// ---------- Compartilhar ----------
// No celular abre a janela de compartilhar do aparelho (WhatsApp, e-mail…);
// onde não houver, copia o link. O link leva direto a este jogo (#jogo/<id>).
async function compartilhar() {
  if (!jogoAtual) return;
  const url = `${location.origin}${location.pathname}#jogo/${jogoAtual.id}`;
  const texto = `Experimente o jogo “${jogoAtual.nome}” no Treinos Cerebrais: gratuito, sem cadastro e sem anúncios.`;
  if (navigator.share) {
    try {
      await navigator.share({ title: `${jogoAtual.nome} — Treinos Cerebrais`, text: texto, url });
    } catch {
      // a pessoa fechou a janela de compartilhar: nada a fazer
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(`${texto} ${url}`);
    avisar('Link copiado. Agora é só colar no WhatsApp.');
  } catch {
    avisar(`Copie este link: ${url}`);
  }
}
el.compartilhar.addEventListener('click', compartilhar);
el.pausar.addEventListener('click', pausar);
el.continuar.addEventListener('click', continuar);

function sair() {
  encerrarJogo();
  location.hash = '';
}
el.sair.addEventListener('click', sair);
el.pausaSair.addEventListener('click', sair);
el.fimInicio.addEventListener('click', sair);

// Se a pessoa trocar de app ou bloquear a tela no meio da partida, pausa sozinho
document.addEventListener('visibilitychange', () => {
  if (document.hidden && controle && !relogio.pausado) pausar();
});
