/*
  Pinte o Cubo — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5. Categoria Escola (D47).
*/

export default {
  id: 'pintar',
  nome: 'Pinte o Cubo',
  habilidade: 'Geometria',
  frase: 'Um molde aberto com quadrados coloridos: pinte o cubo que ele forma.',
  icone: 'pintar_cubo', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 8,
  unidade: 'cubos',
  resumo: (r) => `Você acertou de primeira ${r.acertos} de ${r.acertos + r.erros} cubos e somou ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): cada cubo certo de primeira vale o nível da rodada
  recorde: { singular: 'ponto', plural: 'pontos' },
  comoJogar: [
    'Em cima aparece um molde aberto, com alguns quadrados coloridos. Imagine o molde dobrado, formando um cubo.',
    'Escolha uma cor embaixo e toque numa face do cubo para pintar. Tocando de novo com a mesma cor, a face volta a ficar branca.',
    'Use as setas para girar o cubo e ver todas as faces.',
    'Pode pintar com o cubo em qualquer posição: o que importa é cada cor ficar no lugar certo em relação às outras.',
    'Toque em “Conferir”. Se alguma face estiver diferente, ela ganha um X: ajuste e confira de novo, ou toque em “Ver resposta”.',
    'Cubo certo de primeira vale pontos. São 8 cubos.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '2 quadrados coloridos',
      desenho: { tipo: 'grade', molde: true, colunas: 4, linhas: 3, acesas: [1, 4, 5, 6, 7, 9], rotulos: { 1: '●', 9: '●' } } },
    { nivel: 5, frase: '4 quadrados, 3 cores',
      desenho: { tipo: 'grade', molde: true, colunas: 4, linhas: 3, acesas: [1, 4, 5, 6, 7, 9], rotulos: { 1: '●', 4: '■', 6: '▲', 9: '●' } } },
    { nivel: 10, frase: 'Molde difícil, 6 cores',
      desenho: { tipo: 'grade', molde: true, colunas: 5, linhas: 2, acesas: [0, 1, 2, 7, 8, 9], rotulos: { 0: '●', 1: '■', 2: '▲', 7: '★', 8: '◆', 9: '✚' } } },
  ],
  porQue: [
    'Imaginar um molde de papel dobrado, sabendo onde cada parte vai parar, é conteúdo de geometria na escola (planificação) e é o que fazem quem monta caixas, embalagens e maquetes.',
    'Para acertar, você precisa acompanhar na mente cada dobra e lembrar quais faces ficam vizinhas e quais ficam frente a frente. É um exercício de visão espacial. Uma revisão reuniu 217 estudos sobre treino de noção de espaço. Em média, quem treinou melhorou, e a melhora durou e apareceu em outras tarefas do mesmo tipo.',
    'Num estudo com crianças, um treino curto de visão espacial melhorou as contas de matemática logo depois. Ainda é pouca pesquisa, e este jogo nunca foi testado em estudos. Pense nele como um treino que ajuda, junto com o estudo, e não no lugar dele.',
  ],
  // Metadados conferidos no Crossref em 2026-12-18; faltam os artigos completos (D05)
  referencias: [
    {
      autores: 'Uttal, D. H.; Meadow, N. G.; Tipton, E.; Hand, L. L.; Alden, A. R.; Warren, C.; Newcombe, N. S.',
      ano: 2013,
      titulo: 'The malleability of spatial skills: A meta-analysis of training studies',
      revista: 'Psychological Bulletin, 139(2), 352–402',
      doi: '10.1037/a0028446',
      idioma: 'en',
      conferida: false,
    },
    {
      autores: 'Cheng, Y.-L.; Mix, K. S.',
      ano: 2014,
      titulo: 'Spatial Training Improves Children’s Mathematics Ability',
      revista: 'Journal of Cognition and Development, 15(1), 2–11',
      doi: '10.1080/15248372.2012.725186',
      idioma: 'en',
      conferida: false,
    },
  ],
};
