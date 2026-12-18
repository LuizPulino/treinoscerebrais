/*
  Lista de jogos do app e escolha do "jogo do dia".

  Para adicionar um jogo:
  1. crie games/<id>/info.js e games/<id>/<id>.js (contrato em dev/plano-jogos.md, 2.5);
  2. importe o info.js aqui e inclua na lista JOGOS e numa das CATEGORIAS;
  3. inclua os arquivos do jogo no sw.js e aumente a VERSAO.
*/

import sequencia from '../../games/sequencia/info.js';
import pares from '../../games/pares/info.js';
import caminho from '../../games/caminho/info.js';
import contas from '../../games/contas/info.js';
import palavras from '../../games/palavras/info.js';
import desenho from '../../games/desenho/info.js';
import desvio from '../../games/desvio/info.js';
import espelho from '../../games/espelho/info.js';
import mudou from '../../games/mudou/info.js';
import figura from '../../games/figura/info.js';
import cubo from '../../games/cubo/info.js';
import vistas from '../../games/vistas/info.js';
import construa from '../../games/construa/info.js';
import contar from '../../games/contar/info.js';
import pintar from '../../games/pintar/info.js';

export const JOGOS = [sequencia, pares, caminho, contas, palavras, desenho, desvio, espelho, mudou, figura, cubo, vistas, construa, contar, pintar];

/*
  Categorias da tela "Escolha o jogo" (D39). Cada jogo fica sempre no mesmo
  lugar; a sugestão do dia aparece também no alto da lista.
*/
export const CATEGORIAS = [
  // Escola (D42): conteúdo da escola, pensando nos filhos adolescentes dos assistidos
  { nome: 'Escola', jogos: [cubo, vistas, construa, contar, pintar] },
  { nome: 'Memória', jogos: [sequencia, pares, desenho, mudou] },
  { nome: 'Noção de espaço', jogos: [espelho, figura, desvio] },
  { nome: 'Raciocínio', jogos: [caminho, contas, palavras] },
];

export function buscarJogo(id) {
  return JOGOS.find((jogo) => jogo.id === id) || null;
}

// Alterna os jogos ao longo dos dias (mesmo jogo o dia todo)
export function jogoDoDia(data = new Date()) {
  const inicioDoAno = new Date(data.getFullYear(), 0, 0);
  const diaDoAno = Math.floor((data - inicioDoAno) / 86400000);
  return JOGOS[diaDoAno % JOGOS.length];
}

// "Mais um?": o jogo seguinte da lista, de preferência de outra habilidade
export function proximoJogo(atual) {
  const indice = JOGOS.indexOf(atual);
  for (let passo = 1; passo < JOGOS.length; passo++) {
    const candidato = JOGOS[(indice + passo) % JOGOS.length];
    if (candidato.habilidade !== atual.habilidade) return candidato;
  }
  return JOGOS[(indice + 1) % JOGOS.length];
}

// Carrega o código do jogo só quando ele vai ser jogado
export function carregarJogo(info) {
  return import(`../../games/${info.id}/${info.id}.js`);
}
