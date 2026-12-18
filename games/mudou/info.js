/*
  O que mudou? — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'mudou',
  nome: 'O que mudou?',
  habilidade: 'Atenção e memória visual',
  frase: 'Olhe as luzes. Elas voltam com uma diferença: descubra onde.',
  icone: 'change_circle', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 10,
  unidade: 'mudanças',
  resumo: (r) => `Você achou ${r.acertos} de ${r.acertos + r.erros} mudanças e somou ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): luzes dos quadros em que a pessoa achou a mudança
  recorde: { singular: 'ponto', plural: 'pontos' },
  comoJogar: [
    'Algumas luzes aparecem acesas. Olhe o quanto quiser e toque em “Já vi”.',
    'O quadro se apaga por um instante e volta com uma mudança.',
    'A mudança pode ser uma luz a mais, uma luz a menos ou uma luz que trocou de lugar.',
    'Toque no quadrado que mudou. Se a luz trocou de lugar, vale tocar no lugar antigo ou no novo.',
    'Esqueceu como era? Toque em “Ver de novo”, quantas vezes quiser.',
    'Cada mudança achada vale 1 ponto por luz do primeiro quadro. São 10 mudanças, sem pressa.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '2 luzes, num quadro 3×3',
      desenho: { tipo: 'grade', colunas: 3, acesas: [2, 6] } },
    { nivel: 5, frase: '5 luzes, num quadro 4×4',
      desenho: { tipo: 'grade', colunas: 4, acesas: [0, 5, 6, 11, 13] } },
    { nivel: 10, frase: '9 luzes, num quadro 6×6',
      desenho: { tipo: 'grade', colunas: 6, acesas: [1, 4, 9, 12, 17, 20, 27, 31, 34] } },
  ],
  porQue: [
    'Um móvel fora do lugar, um remédio que faltou tomar, um carro que apareceu na rua: perceber o que mudou ajuda no dia a dia. Este jogo exercita isso: guardar uma cena por alguns segundos e comparar com a próxima.',
    'Parece fácil, mas não é. Pesquisadores mostraram que, quando há uma pequena pausa entre duas imagens, até mudanças grandes passam despercebidas. É preciso prestar atenção para ver. Por isso, o quadro se apaga por um instante antes de voltar.',
    'Outro estudo indica que a memória visual guarda cerca de quatro itens por vez. Se você achar difícil com muitas luzes, isso é normal. Uma dica: junte as luzes em formas, como uma linha ou um canto.',
    'Este jogo nunca foi testado em pesquisas. Pense nele como um exercício para a mente, e não como um remédio.',
  ],
  // Resumos (abstracts) lidos em 2026-12-14; faltam os artigos completos (D05)
  referencias: [
    {
      autores: 'Rensink, R. A.; O’Regan, J. K.; Clark, J. J.',
      ano: 1997,
      titulo: 'To See or not to See: The Need for Attention to Perceive Changes in Scenes',
      revista: 'Psychological Science, 8(5), 368–373',
      doi: '10.1111/j.1467-9280.1997.tb00427.x',
      idioma: 'en',
      conferida: false,
    },
    {
      autores: 'Luck, S. J.; Vogel, E. K.',
      ano: 1997,
      titulo: 'The capacity of visual working memory for features and conjunctions',
      revista: 'Nature, 390(6657), 279–281',
      doi: '10.1038/36846',
      idioma: 'en',
      conferida: false,
    },
  ],
};
