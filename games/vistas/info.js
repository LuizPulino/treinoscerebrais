/*
  Vistas — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5. Categoria Escola (D43).
*/

// Cubos empilhados a partir de um mapa de alturas (só para as prévias)
const pilhas = (alturas) => alturas.flatMap((linha, z) =>
  linha.flatMap((h, x) => [...Array(h)].map((_, y) => [x, y, z])));

export default {
  id: 'vistas',
  nome: 'Vistas',
  habilidade: 'Geometria',
  frase: 'Uma construção de cubos: como ela fica vista de cima, de frente ou de lado?',
  icone: 'vistas_cubos', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 10,
  unidade: 'construções',
  resumo: (r) => `Você acertou ${r.acertos} de ${r.acertos + r.erros} construções e somou ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): cada acerto vale o nível da rodada (1 a 10 pontos)
  recorde: { singular: 'ponto', plural: 'pontos' },
  comoJogar: [
    'Aparece uma construção de cubos e uma seta laranja. A seta mostra de onde você está olhando: de cima, de frente ou da direita.',
    'Escolha, entre os desenhos, o que você veria olhando na direção da seta. Na vista de cima, a frente fica embaixo do desenho; na vista da direita, a frente fica à esquerda.',
    'Para ver melhor, arraste o dedo na construção: ela gira.',
    'Não tem pressa. Depois da resposta, a câmera vai até a seta, e a construção fica igual ao desenho certo.',
    'Cada acerto vale pontos. São 10 construções.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '4 ou 5 cubos, vista de cima, 3 desenhos',
      desenho: { tipo: 'cubos', cubos: pilhas([[0, 1, 0], [1, 2, 0], [0, 1, 0]]) } },
    { nivel: 5, frase: '7 ou 8 cubos, três vistas, desenhos parecidos',
      desenho: { tipo: 'cubos', cubos: pilhas([[1, 2, 0], [0, 3, 1], [0, 1, 0]]) } },
    { nivel: 10, frase: 'Até 15 cubos, 4 andares, desenhos quase iguais',
      desenho: { tipo: 'cubos', cubos: pilhas([[1, 2, 0, 1], [2, 4, 1, 0], [0, 2, 1, 0], [0, 1, 0, 0]]) } },
  ],
  porQue: [
    'Desenhar um objeto visto de cima, de frente e de lado é conteúdo de geometria na escola. É também a base do desenho técnico, usado em arquitetura, engenharia e marcenaria.',
    'Para acertar, você precisa imaginar a construção de outro ponto de vista e lembrar dos cubos que ficam escondidos atrás de outros. É um exercício de visão espacial. Uma revisão reuniu 217 estudos sobre treino de noção de espaço. Em média, quem treinou melhorou, e a melhora durou e apareceu em outras tarefas do mesmo tipo.',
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
