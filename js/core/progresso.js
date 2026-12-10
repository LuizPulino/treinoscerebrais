/*
  Progresso guardado no aparelho (dev/plano-jogos.md, seção 2.6).

  - diasTreinados: lista de datas ('2026-12-10') em que houve pelo menos 1 partida.
  - jogos[id].nivel: nível em que a pessoa terminou a última partida.
  - jogos[id].historico: últimas partidas (acertos, erros, tempo médio).

  Sem sequência que zera (D11): mostramos "dias treinados no mês".
*/

import { lerDados, salvarDados } from './storage.js';

const MAX_HISTORICO = 100;

// Data local no formato AAAA-MM-DD (toISOString usaria o fuso de Londres)
export function hojeLocal(data = new Date()) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

export function nivelSalvo(id) {
  return lerDados().jogos?.[id]?.nivel ?? null;
}

export function treinouHoje() {
  return (lerDados().diasTreinados || []).includes(hojeLocal());
}

export function diasTreinadosNoMes() {
  const mesAtual = hojeLocal().slice(0, 7);
  return (lerDados().diasTreinados || []).filter((d) => d.startsWith(mesAtual)).length;
}

export function nomeDoMes() {
  return new Date().toLocaleDateString('pt-BR', { month: 'long' });
}

export function partidasHoje() {
  const hoje = hojeLocal();
  const jogos = lerDados().jogos || {};
  return Object.values(jogos)
    .flatMap((jogo) => jogo.historico || [])
    .filter((partida) => partida.data === hoje).length;
}

// Salva o resultado e devolve a partida anterior deste jogo (para comparar)
export function registrarPartida(id, resultado) {
  const dados = lerDados();
  const hoje = hojeLocal();

  dados.jogos = dados.jogos || {};
  const jogo = dados.jogos[id] || { nivel: null, historico: [] };
  const anterior = jogo.historico[jogo.historico.length - 1] || null;

  jogo.nivel = resultado.nivelFinal;
  jogo.historico.push({
    data: hoje,
    acertos: resultado.acertos,
    erros: resultado.erros,
    tempoMedioMs: resultado.tempoMedioMs,
  });
  if (jogo.historico.length > MAX_HISTORICO) jogo.historico.shift();
  dados.jogos[id] = jogo;

  dados.diasTreinados = dados.diasTreinados || [];
  if (!dados.diasTreinados.includes(hoje)) dados.diasTreinados.push(hoje);

  salvarDados(dados);
  return { anterior };
}
