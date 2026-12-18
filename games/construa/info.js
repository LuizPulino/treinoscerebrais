/*
  Construa pelas Vistas — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5. Categoria Escola (D45).
*/

// Cubos empilhados a partir de um mapa de alturas (só para as prévias)
const pilhas = (alturas) => alturas.flatMap((linha, z) =>
  linha.flatMap((h, x) => [...Array(h)].map((_, y) => [x, y, z])));

export default {
  id: 'construa',
  nome: 'Construa pelas Vistas',
  habilidade: 'Geometria',
  frase: 'Monte uma construção de cubos tocando no chão: igual ao modelo ou pelos desenhos das vistas.',
  icone: 'construa_cubos', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 8,
  unidade: 'construções',
  resumo: (r) => `Você acertou de primeira ${r.acertos} de ${r.acertos + r.erros} construções e somou ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): cada construção certa de primeira vale o nível da rodada
  recorde: { singular: 'ponto', plural: 'pontos' },
  comoJogar: [
    'Toque numa casa do chão para pôr um cubo ali. Tocando de novo, a pilha cresce. Para tirar, toque em “Tirar” e depois na pilha.',
    'Nos primeiros níveis, monte igual ao modelo que aparece em cima.',
    'Depois, aparecem só os desenhos da construção vista de cima, de frente e da direita. Monte uma construção que fique igual aos desenhos. A seta laranja marca a frente.',
    'Use os botões de girar para ver a construção de outros lados.',
    'Toque em “Conferir”. Se algo não bater, aparece em vermelho: ajuste e confira de novo, ou toque em “Ver resposta”.',
    'Construção certa de primeira vale pontos. São 8 construções.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: 'Copiar um modelo de 3 ou 4 cubos',
      desenho: { tipo: 'cubos', cubos: pilhas([[0, 1, 0], [1, 2, 0], [0, 0, 0]]) } },
    { nivel: 5, frase: 'Montar pelas 3 vistas, até 2 andares',
      desenho: { tipo: 'cubos', cubos: pilhas([[1, 2, 0], [0, 2, 1], [0, 1, 0]]) } },
    { nivel: 10, frase: 'Chão 4×4, até 4 andares',
      desenho: { tipo: 'cubos', cubos: pilhas([[1, 3, 1, 0], [2, 4, 1, 0], [0, 1, 0, 1], [0, 0, 0, 1]]) } },
  ],
  porQue: [
    'Montar um objeto a partir dos desenhos de cima, de frente e de lado é o caminho do desenho técnico: é assim que se lê uma planta de casa ou o projeto de uma peça. Também é conteúdo de geometria na escola.',
    'Para acertar, você junta as informações dos três desenhos e imagina o objeto inteiro em 3D. É um exercício de visão espacial. Uma revisão reuniu 217 estudos sobre treino de noção de espaço. Em média, quem treinou melhorou, e a melhora durou e apareceu em outras tarefas do mesmo tipo.',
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
