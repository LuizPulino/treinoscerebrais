/*
  Espelho — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'espelho',
  nome: 'Espelho',
  habilidade: 'Memória e noção de espaço',
  frase: 'Olhe o desenho de luzes. Quando ele se apagar, acenda o reflexo do outro lado.',
  icone: 'flip', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 8,
  unidade: 'reflexos',
  resumo: (r) => `Você fez ${r.acertos} de ${r.acertos + r.erros} reflexos certinhos e somou ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): pontos dos reflexos (as luzes no lugar certo)
  recorde: { singular: 'ponto', plural: 'pontos' },
  comoJogar: [
    'O quadro é dividido ao meio por uma linha, que funciona como um espelho.',
    'De um lado da linha há um desenho de luzes. Olhe com calma e toque em “Já vi”: as luzes se apagam.',
    'Do outro lado, toque nos quadrados para acender o reflexo. O que está perto da linha de um lado fica perto da linha do outro.',
    'Tocou no quadrado errado? Toque nele de novo para apagar. Esqueceu o desenho? Toque em “Ver de novo”, quantas vezes quiser.',
    'Quando terminar, toque em “Pronto”. Cada luz no lugar certo vale 1 ponto.',
    'Nos níveis mais altos, a linha pode ficar deitada: o reflexo passa a ser em cima ou embaixo.',
    'São 8 reflexos, sem pressa.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '2 luzes, linha em pé',
      desenho: { tipo: 'grade', colunas: 4, acesas: [1, 8], linha: 'em-pe' } },
    { nivel: 5, frase: '5 luzes, quadro maior',
      desenho: { tipo: 'grade', colunas: 6, acesas: [0, 7, 14, 19, 26], linha: 'em-pe' } },
    { nivel: 10, frase: '8 luzes, linha deitada',
      desenho: { tipo: 'grade', colunas: 6, acesas: [0, 3, 5, 8, 9, 13, 14, 16], linha: 'deitada' } },
  ],
  porQue: [
    'Usamos a noção de espaço para estacionar o carro, arrumar a mala, montar um móvel ou entender um mapa. Este jogo exercita essa habilidade junto com a memória: guardar onde cada luz estava e imaginar a mesma posição do outro lado.',
    'As pesquisas mostram que percebemos a simetria com rapidez e que a direção do espelho faz diferença. É por isso que o jogo começa com a linha em pé e só depois a deita.',
    'Uma revisão reuniu 217 estudos sobre treino de noção de espaço. Em média, quem treinou melhorou, e a melhora também apareceu em outras tarefas do mesmo tipo. Este jogo, porém, nunca foi testado em pesquisas. Por isso, pense nele como um exercício para a mente, e não como um remédio.',
  ],
  // Resumos (abstracts) lidos no PubMed em 2026-12-14; faltam os artigos completos (D05)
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
      autores: 'Wagemans, J.',
      ano: 1997,
      titulo: 'Characteristics and models of human symmetry detection',
      revista: 'Trends in Cognitive Sciences, 1(9), 346–352',
      doi: '10.1016/S1364-6613(97)01105-4',
      idioma: 'en',
      conferida: false,
    },
  ],
};
