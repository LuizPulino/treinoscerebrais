/*
  Fecha o Cubo? — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5. Categoria Escola (D42).
*/

export default {
  id: 'cubo',
  nome: 'Fecha o Cubo?',
  habilidade: 'Geometria',
  frase: 'Um molde de papel aberto: dobrando, ele fecha um cubo?',
  icone: 'molde_cubo', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 10,
  unidade: 'moldes',
  resumo: (r) => `Você acertou ${r.acertos} de ${r.acertos + r.erros} moldes e somou ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): cada acerto vale o nível da rodada (1 a 10 pontos)
  recorde: { singular: 'ponto', plural: 'pontos' },
  comoJogar: [
    'Aparece um molde de papel aberto, feito de 6 quadrados, como uma caixa desmontada.',
    'Imagine o molde sendo dobrado nas linhas. Ele fecha um cubo? Toque em “Fecha” ou “Não fecha”.',
    'Nos níveis mais altos, dois quadrados têm uma marca, ★ e ●. Dobrando, elas ficam frente a frente ou lado a lado?',
    'Não tem pressa. Depois da resposta, o molde se dobra sozinho e o cubo dá uma volta, para você ver.',
    'Cada acerto vale pontos. São 10 moldes.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: 'Fecha o cubo? Moldes simples',
      desenho: { tipo: 'grade', molde: true, colunas: 4, linhas: 3, acesas: [1, 4, 5, 6, 7, 9] } },
    { nivel: 5, frase: '★ e ● ficam frente a frente?',
      desenho: { tipo: 'grade', molde: true, colunas: 4, linhas: 3, acesas: [1, 4, 5, 6, 7, 9], rotulos: { 4: '★', 6: '●' } } },
    { nivel: 10, frase: 'Moldes difíceis, as duas perguntas',
      desenho: { tipo: 'grade', molde: true, colunas: 5, linhas: 2, acesas: [0, 1, 2, 7, 8, 9], rotulos: { 0: '★', 9: '●' } } },
  ],
  porQue: [
    'Montar e desmontar uma caixa na cabeça é conteúdo de geometria na escola: planificação, faces, arestas e vértices. Ajuda também a entender área, volume e desenho técnico.',
    'É um exercício de visão espacial: imaginar um objeto mudando de forma, sem tocar nele. Uma revisão reuniu 217 estudos sobre treino de noção de espaço. Em média, quem treinou melhorou, e a melhora durou e apareceu em outras tarefas do mesmo tipo.',
    'Num estudo com crianças, um treino curto de girar figuras na mente melhorou as contas de matemática logo depois. Ainda é pouca pesquisa, e este jogo nunca foi testado em estudos. Pense nele como um treino que ajuda, junto com o estudo, e não no lugar dele.',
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
