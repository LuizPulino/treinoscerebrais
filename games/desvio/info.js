/*
  Desvie das Luzes — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'desvio',
  nome: 'Desvie das Luzes',
  habilidade: 'Memória e planejamento',
  frase: 'Guarde onde estão as luzes e ande até a bandeira sem tocar nelas.',
  icone: 'directions_walk', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 6,
  unidade: 'caminhos',
  resumo: (r) => `Você fez ${r.acertos} de ${r.acertos + r.erros} caminhos sem tocar em nenhuma luz e somou ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): pontos dos caminhos (as luzes do quadro menos as tocadas)
  recorde: { singular: 'ponto', plural: 'pontos' },
  comoJogar: [
    'No quadro aparecem você, uma bandeira e algumas luzes acesas.',
    'Olhe o quanto quiser e guarde onde estão as luzes. Depois, toque em “Já vi”: elas apagam.',
    'Ande até a bandeira tocando nos quadrados vizinhos, um de cada vez: para cima, para baixo ou para os lados. Não vale na diagonal.',
    'Há mais de um caminho possível. Escolha o seu, sem pressa.',
    'Tocou numa luz? Ela acende, vale 1 ponto a menos, e você continua de onde estava.',
    'Mudou de ideia? Toque em “Voltar” para andar um passo para trás. Esqueceu? Toque em “Ver de novo”. Nenhum dos dois tira pontos.',
    'São 6 caminhos.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '3 luzes, num quadro 4×4',
      desenho: { tipo: 'grade', colunas: 4, acesas: [5, 6, 9], pessoa: 12, bandeira: 3 } },
    { nivel: 5, frase: '6 luzes, num quadro 5×5',
      desenho: { tipo: 'grade', colunas: 5, acesas: [1, 7, 11, 13, 17, 23], pessoa: 20, bandeira: 4 } },
    { nivel: 10, frase: '10 luzes, num quadro 6×6',
      desenho: { tipo: 'grade', colunas: 6, acesas: [2, 8, 9, 14, 19, 20, 22, 25, 27, 32], pessoa: 30, bandeira: 5 } },
  ],
  porQue: [
    'Para ir de um lugar a outro, a mente faz duas coisas ao mesmo tempo: lembra onde estão os obstáculos e planeja por onde passar. É o que acontece quando você atravessa um quarto no escuro ou escolhe outra rua porque a de sempre está fechada. Este jogo exercita as duas juntas.',
    'Ele é parecido com um teste de labirinto escondido usado em pesquisas. Em um estudo com 20 jovens e 19 pessoas idosas, as idosas tiveram mais dificuldade nesse teste, em parte porque respondiam mais devagar. Aqui, o tempo não conta.',
    'Em outro estudo, homens jovens e idosos treinaram achar caminhos em um ambiente virtual por 4 meses. Eles melhoraram na tarefa, e o hipocampo, uma região do cérebro ligada à memória, manteve o tamanho, enquanto diminuiu em quem não treinou. Aquele treino foi muito mais intenso do que este jogo, que nunca foi testado em pesquisas. Por isso, pense nele como um exercício para a mente, e não como um remédio.',
  ],
  // Resumos (abstracts) lidos no PubMed em 2026-12-14; faltam os artigos completos (D05)
  referencias: [
    {
      autores: 'Pietrzak, R. H.; Cohen, H.; Snyder, P. J.',
      ano: 2007,
      titulo: 'Spatial learning efficiency and error monitoring in normal aging: An investigation using a novel hidden maze learning test',
      revista: 'Archives of Clinical Neuropsychology, 22(2), 235–245',
      doi: '10.1016/j.acn.2007.01.018',
      idioma: 'en',
      conferida: false,
    },
    {
      autores: 'Lövdén, M.; Schaefer, S.; Noack, H.; Bodammer, N. C.; Kühn, S.; Heinze, H.-J.; Düzel, E.; Bäckman, L.; Lindenberger, U.',
      ano: 2012,
      titulo: 'Spatial navigation training protects the hippocampus against age-related changes during early and late adulthood',
      revista: 'Neurobiology of Aging, 33(3), 620.e9–620.e22',
      doi: '10.1016/j.neurobiolaging.2011.02.013',
      idioma: 'en',
      conferida: false,
    },
  ],
};
