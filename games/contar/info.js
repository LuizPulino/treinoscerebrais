/*
  Quantos Cubos? — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5. Categoria Escola (D46).
*/

// Cubos empilhados a partir de um mapa de alturas (só para as prévias)
const pilhas = (alturas) => alturas.flatMap((linha, z) =>
  linha.flatMap((h, x) => [...Array(h)].map((_, y) => [x, y, z])));

export default {
  id: 'contar',
  nome: 'Quantos Cubos?',
  habilidade: 'Geometria',
  frase: 'Uma pilha de cubos: quantos tem, contando os que ficam escondidos?',
  icone: 'contar_cubos', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 10,
  unidade: 'pilhas',
  resumo: (r) => `Você acertou ${r.acertos} de ${r.acertos + r.erros} pilhas e somou ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): cada acerto vale o nível da rodada (1 a 10 pontos)
  recorde: { singular: 'ponto', plural: 'pontos' },
  comoJogar: [
    'Aparece uma pilha de cubos. Conte quantos cubos ela tem e toque no número.',
    'Atenção aos cubos escondidos: os de baixo seguram os de cima, e alguns ficam atrás dos outros.',
    'Use os botões de girar para ver a pilha de outros lados.',
    'Não tem pressa. Depois da resposta, os andares se separam e os cubos que ficavam escondidos aparecem em amarelo.',
    'Nos níveis mais altos, aparecem blocos cheios. Dica: conte um andar e multiplique pelo número de andares.',
    'Cada acerto vale pontos. São 10 pilhas.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '3 a 5 cubos, quase nada escondido',
      desenho: { tipo: 'cubos', cubos: pilhas([[0, 0, 0], [1, 2, 0], [0, 1, 0]]) } },
    { nivel: 5, frase: '9 a 12 cubos, vários escondidos',
      desenho: { tipo: 'cubos', cubos: pilhas([[2, 1, 0, 0], [3, 2, 1, 0], [1, 1, 0, 0], [0, 0, 0, 0]]) } },
    { nivel: 10, frase: 'Blocos cheios: andar × andares',
      desenho: { tipo: 'cubos', cubos: pilhas([[3, 3, 3], [3, 3, 3], [3, 3, 3]]) } },
  ],
  porQue: [
    'Contar os cubos de uma pilha, incluindo os escondidos, é o começo do volume, conteúdo de matemática na escola. Nos blocos cheios, o jogo mostra o atalho: os cubos de um andar vezes o número de andares, que é a fórmula comprimento × largura × altura.',
    'Para acertar, você precisa imaginar a parte que não aparece: os cubos que seguram os de cima e os que ficam atrás. É um exercício de visão espacial. Uma revisão reuniu 217 estudos sobre treino de noção de espaço. Em média, quem treinou melhorou, e a melhora durou e apareceu em outras tarefas do mesmo tipo.',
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
