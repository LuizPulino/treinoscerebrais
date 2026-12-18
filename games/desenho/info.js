/*
  Desenho de Luzes — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'desenho',
  nome: 'Desenho de Luzes',
  habilidade: 'Memória visual e espacial',
  frase: 'Olhe o desenho de luzes, no seu tempo, e depois acenda as mesmas.',
  icone: 'lightbulb', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 8,
  unidade: 'desenhos', // "Você acertou X de Y desenhos."
  resumo: (r) => `Você acertou ${r.acertos} de ${r.acertos + r.erros} desenhos, somando ${r.pontos} ${r.pontos === 1 ? 'luz' : 'luzes'}.`,
  // Recordes (D28): soma das luzes dos desenhos acertados
  recorde: { singular: 'luz', plural: 'luzes' },
  comoJogar: [
    'Algumas luzes aparecem acesas, todas juntas, formando um desenho.',
    'Olhe o quanto quiser. Quando estiver pronto, toque em “Já vi”.',
    'As luzes apagam. Toque nos quadrados para acender as mesmas, em qualquer ordem.',
    'Tocou no quadrado errado? Toque nele de novo para apagar.',
    'Esqueceu? Toque em “Ver de novo”. Você pode usar quantas vezes quiser.',
    'Quando terminar, toque em “Pronto”. São 8 desenhos, sem pressa.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '3 luzes, num quadro 3×3',
      desenho: { tipo: 'grade', colunas: 3, acesas: [0, 4, 7] } },
    { nivel: 5, frase: '6 luzes, num quadro 4×4',
      desenho: { tipo: 'grade', colunas: 4, acesas: [1, 2, 5, 10, 12, 15] } },
    { nivel: 10, frase: '10 luzes, num quadro 6×6',
      desenho: { tipo: 'grade', colunas: 6, acesas: [0, 7, 8, 14, 15, 21, 26, 29, 33, 35] } },
  ],
  porQue: [
    'Todos os dias usamos a memória de lugares: onde ficaram os óculos, em que prateleira está o café, onde o carro foi estacionado. Este jogo exercita essa memória: olhar um desenho e guardar, por alguns segundos, onde estava cada luz.',
    'Na Sequência de Luzes, você guarda a ordem. Aqui, a ordem não importa: é o desenho inteiro que conta. Pesquisadores usam uma tarefa parecida, com desenhos de quadrados, para estudar a memória visual separada da memória de sequências. Uma dica: procure formas conhecidas, como uma letra, um canto ou uma escada.',
    'As pesquisas mostram que treinar melhora o desempenho neste tipo de tarefa. Se essa melhora passa para outras atividades do dia a dia, os cientistas ainda discutem. Por isso, pense no jogo como um exercício para a mente, e não como um remédio.',
  ],
  referencias: [
    {
      autores: 'Della Sala, S.; Gray, C.; Baddeley, A.; Allamano, N.; Wilson, L.',
      ano: 1999,
      titulo: 'Pattern span: a tool for unwelding visuo-spatial memory',
      revista: 'Neuropsychologia, 37(10), 1189–1199',
      doi: '10.1016/S0028-3932(98)00159-6',
      idioma: 'en',
      conferida: false, // metadados conferidos no Crossref em 2026-12-14; falta conferir a conclusão (D05)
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
