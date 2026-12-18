/*
  Sequência de Luzes — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'sequencia',
  nome: 'Sequência de Luzes',
  habilidade: 'Memória de trabalho',
  frase: 'Observe os quadrados que acendem e toque neles na mesma ordem.',
  icone: 'grid_view', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 8,
  unidade: 'sequências', // "Você acertou X de Y sequências."
  resumo: (r) => `Você acertou ${r.acertos} de ${r.acertos + r.erros} sequências, somando ${r.pontos} ${r.pontos === 1 ? 'luz' : 'luzes'}.`,
  // Recordes (D28): soma das luzes das sequências acertadas
  recorde: { singular: 'luz', plural: 'luzes' },
  comoJogar: [
    'Alguns quadrados acendem, um de cada vez.',
    'Quando aparecer “Sua vez!”, toque nos mesmos quadrados, na mesma ordem.',
    'Acertou? A próxima sequência pode ficar um pouco maior. Errou? Ela fica mais curta.',
    'São 8 sequências. Você pode pausar a qualquer momento.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '2 luzes, num quadro 3×3',
      desenho: { tipo: 'grade', colunas: 3, acesas: [1, 6], rotulos: { 1: '1', 6: '2' } } },
    { nivel: 5, frase: '5 luzes, num quadro 4×4',
      desenho: { tipo: 'grade', colunas: 4, acesas: [0, 6, 9, 15, 3], rotulos: { 0: '1', 3: '5', 6: '2', 9: '3', 15: '4' } } },
    { nivel: 10, frase: '9 luzes, mais rápidas',
      desenho: { tipo: 'grade', colunas: 4, acesas: [5, 0, 10, 3, 14, 8, 13, 2, 7], rotulos: { 0: '2', 2: '8', 3: '4', 5: '1', 7: '9', 8: '6', 10: '3', 13: '7', 14: '5' } } },
  ],
  porQue: [
    'A memória de trabalho é como uma mesa de trabalho da mente: guarda, por alguns segundos, o que você precisa usar agora. Por exemplo, um número de telefone, os passos de uma receita ou o caminho até um lugar.',
    'Este jogo exercita a memória de trabalho visual e espacial: lembrar onde e em que ordem as coisas aconteceram. Ele é inspirado no teste dos Blocos de Corsi, usado há décadas por neuropsicólogos.',
    'As pesquisas mostram que treinar melhora o desempenho neste tipo de tarefa. Se essa melhora passa para outras atividades do dia a dia, os cientistas ainda discutem. Por isso, pense no jogo como um exercício para a mente, e não como um remédio.',
  ],
  referencias: [
    {
      autores: 'Kessels, R. P. C.; van Zandvoort, M. J. E.; Postma, A.; Kappelle, L. J.; de Haan, E. H. F.',
      ano: 2000,
      titulo: 'The Corsi Block-Tapping Task: standardization and normative data',
      revista: 'Applied Neuropsychology, 7(4), 252–258',
      doi: '10.1207/S15324826AN0704_8',
      idioma: 'en',
      conferida: false, // metadados conferidos no Crossref em 2026-12-10; falta conferir a conclusão (D05)
    },
    {
      autores: 'Klingberg, T.',
      ano: 2010,
      titulo: 'Training and plasticity of working memory',
      revista: 'Trends in Cognitive Sciences, 14(7), 317–324',
      doi: '10.1016/j.tics.2010.05.002',
      idioma: 'en',
      conferida: false,
    },
    {
      autores: 'Melby-Lervåg, M.; Hulme, C.',
      ano: 2013,
      titulo: 'Is working memory training effective? A meta-analytic review',
      revista: 'Developmental Psychology, 49(2), 270–291',
      doi: '10.1037/a0028228',
      idioma: 'en',
      conferida: false,
    },
  ],
};
