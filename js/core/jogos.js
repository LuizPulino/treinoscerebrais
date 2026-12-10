/*
  Lista de jogos do app e escolha do "jogo do dia".

  Para adicionar um jogo:
  1. crie games/<id>/info.js e games/<id>/<id>.js (contrato em dev/plano-jogos.md, 2.5);
  2. importe o info.js aqui e inclua na lista JOGOS;
  3. inclua os arquivos do jogo no sw.js e aumente a VERSAO.
*/

import sequencia from '../../games/sequencia/info.js';

export const JOGOS = [sequencia];

export function buscarJogo(id) {
  return JOGOS.find((jogo) => jogo.id === id) || null;
}

// Alterna os jogos ao longo dos dias (mesmo jogo o dia todo)
export function jogoDoDia(data = new Date()) {
  const inicioDoAno = new Date(data.getFullYear(), 0, 0);
  const diaDoAno = Math.floor((data - inicioDoAno) / 86400000);
  return JOGOS[diaDoAno % JOGOS.length];
}

// Carrega o código do jogo só quando ele vai ser jogado
export function carregarJogo(info) {
  return import(`../../games/${info.id}/${info.id}.js`);
}
