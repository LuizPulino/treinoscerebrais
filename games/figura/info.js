/*
  Mesma Figura? — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5. Primeiro jogo em 3D (D38).
*/

export default {
  id: 'figura',
  nome: 'Mesma Figura?',
  habilidade: 'Visão espacial',
  frase: 'Duas figuras de cubos: são a mesma, só girada, ou uma é o espelho da outra?',
  icone: 'deployed_code', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 10,
  unidade: 'figuras',
  resumo: (r) => `Você acertou ${r.acertos} de ${r.acertos + r.erros} figuras e somou ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): cada acerto vale o nível da rodada (1 a 10 pontos)
  recorde: { singular: 'ponto', plural: 'pontos' },
  comoJogar: [
    'Aparecem duas figuras feitas de cubos: A, em cima, e B, embaixo.',
    'Às vezes B é a mesma figura que A, só que girada. Toque em “Iguais”.',
    'Às vezes B é o espelho de A: parece igual, mas nenhum giro deixa igual, como a mão direita e a esquerda. Toque em “Diferentes”.',
    'Não tem pressa. Depois da resposta, B gira devagar até a posição de A, para você ver.',
    'Cada acerto vale pontos. São 10 figuras.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '5 cubos, giro só de lado',
      desenho: { tipo: 'cubos', cubos: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 1, 1]] } },
    { nivel: 5, frase: '6 cubos, giro em qualquer direção',
      desenho: { tipo: 'cubos', cubos: [[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [2, 2, 1]] } },
    { nivel: 10, frase: '9 cubos, giro grande',
      desenho: { tipo: 'cubos', cubos: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 2, 0], [2, 2, 1], [2, 2, 2], [1, 2, 2], [0, 2, 2]] } },
  ],
  porQue: [
    'Imaginar um objeto girando ajuda no dia a dia: encaixar a chave na fechadura, arrumar as compras na sacola, montar um móvel ou saber para que lado virar olhando um mapa. Este jogo exercita isso: girar uma figura na mente para comparar com outra.',
    'É um teste clássico. Em 1971, dois pesquisadores mostraram que, quanto mais uma figura está girada, mais tempo levamos para comparar, como se a mente girasse a figura de verdade. Por isso o jogo começa com giros pequenos e só depois aumenta.',
    'Uma revisão reuniu 217 estudos sobre treino de noção de espaço. Em média, quem treinou melhorou, e a melhora também apareceu em outras tarefas do mesmo tipo. Este jogo, porém, nunca foi testado em pesquisas. Por isso, pense nele como um exercício para a mente, e não como um remédio.',
  ],
  // Metadados conferidos no Crossref em 2026-12-18; faltam os artigos completos (D05)
  referencias: [
    {
      autores: 'Shepard, R. N.; Metzler, J.',
      ano: 1971,
      titulo: 'Mental Rotation of Three-Dimensional Objects',
      revista: 'Science, 171(3972), 701–703',
      doi: '10.1126/science.171.3972.701',
      idioma: 'en',
      conferida: false,
    },
    {
      autores: 'Uttal, D. H.; Meadow, N. G.; Tipton, E.; Hand, L. L.; Alden, A. R.; Warren, C.; Newcombe, N. S.',
      ano: 2013,
      titulo: 'The malleability of spatial skills: A meta-analysis of training studies',
      revista: 'Psychological Bulletin, 139(2), 352–402',
      doi: '10.1037/a0028446',
      idioma: 'en',
      conferida: false,
    },
  ],
};
