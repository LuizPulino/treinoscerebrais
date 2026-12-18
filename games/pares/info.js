/*
  Pares — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'pares',
  nome: 'Pares',
  habilidade: 'Memória visual',
  icone: 'style', // ícone na lista de jogos (img/simbolos.svg)
  frase: 'Vire duas cartas de cada vez e encontre os pares iguais.',
  rodadas: 3, // 3 tabuleiros por partida
  unidade: 'jogadas',
  // Texto do resultado na tela final
  resumo: (r) => `Você encontrou ${r.acertos} pares em ${r.acertos + r.erros} jogadas.`,
  // Recordes (D28): pares encontrados; no empate, menos jogadas fica acima
  recorde: {
    singular: 'par',
    plural: 'pares',
    desempate: (d) => `em ${d} jogadas`,
    menorDesempateEhMelhor: true,
  },
  comoJogar: [
    'Todas as cartas começam viradas para baixo.',
    'Toque numa carta para ver a figura. Depois toque em outra.',
    'Se as duas forem iguais, o par fica aberto. Se forem diferentes, elas viram de novo: tente lembrar onde estava cada figura.',
    'Encontre todos os pares, sem pressa. Quanto menos jogadas, melhor.',
    'Indo bem, os próximos tabuleiros têm mais cartas. Você pode pausar a qualquer momento.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '3 pares de cartas',
      desenho: { tipo: 'grade', colunas: 3, linhas: 2, cartas: true } },
    { nivel: 5, frase: '6 pares de cartas',
      desenho: { tipo: 'grade', colunas: 4, linhas: 3, cartas: true } },
    { nivel: 10, frase: '8 pares de cartas',
      desenho: { tipo: 'grade', colunas: 4, linhas: 4, cartas: true } },
  ],
  porQue: [
    'Lembrar onde as coisas estão é uma tarefa de todo dia: onde deixei os óculos, em que prateleira está o café, onde estacionei o carro. Esse tipo de lembrança é chamado de memória visual e espacial.',
    'No jogo da memória, você guarda a figura e o lugar de cada carta e vai atualizando essas lembranças a cada jogada.',
    'Uma revisão de estudos com pessoas que tiveram AVC encontrou sinais de que treinar a memória ajuda no dia a dia logo depois do treino. As próprias autoras avisam que a evidência ainda é fraca e que o efeito pode não durar. Por isso, pense no jogo como um exercício para a mente, feito com constância, e não como um tratamento.',
  ],
  referencias: [
    {
      autores: 'das Nair, R.; Cogger, H.; Worthington, E.; Lincoln, N. B.',
      ano: 2016,
      titulo: 'Cognitive rehabilitation for memory deficits after stroke',
      revista: 'Cochrane Database of Systematic Reviews, CD002293',
      doi: '10.1002/14651858.CD002293.pub3',
      idioma: 'en',
      conferida: false, // metadados conferidos no Crossref em 2026-12-10; falta conferir a conclusão (D05)
    },
    {
      autores: 'Simons, D. J.; Boot, W. R.; Charness, N.; Gathercole, S. E.; Chabris, C. F.; Hambrick, D. Z.; Stine-Morrow, E. A. L.',
      ano: 2016,
      titulo: 'Do “brain-training” programs work?',
      revista: 'Psychological Science in the Public Interest, 17(3), 103–186',
      doi: '10.1177/1529100616661983',
      idioma: 'en',
      conferida: false,
    },
  ],
};
