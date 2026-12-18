/*
  Caminho Alternado — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'caminho',
  nome: 'Caminho Alternado',
  habilidade: 'Flexibilidade mental',
  icone: 'route', // ícone na lista de jogos (img/simbolos.svg)
  frase: 'Toque em ordem, alternando números e letras: 1, A, 2, B, 3, C…',
  rodadas: 3, // 3 caminhos por partida
  unidade: 'toques',
  // Texto do resultado na tela final
  resumo: (r) => (r.erros === 0
    ? 'Você completou os caminhos sem nenhum toque fora da ordem.'
    : `Você completou os caminhos com ${r.erros} ${r.erros === 1 ? 'toque' : 'toques'} fora da ordem.`),
  // Recordes (D28): alvos tocados na ordem; no empate, menos toques fora da ordem fica acima
  recorde: {
    singular: 'alvo',
    plural: 'alvos',
    desempate: (d) => (d === 0 ? 'sem desvios' : `${d} fora da ordem`),
    menorDesempateEhMelhor: true,
  },
  comoJogar: [
    'Na tela aparecem números e letras misturados.',
    'Toque neles em ordem, alternando: primeiro o 1, depois o A, depois o 2, depois o B, e assim por diante.',
    'Os primeiros caminhos podem ter só números, para aquecer.',
    'O que você já tocou fica marcado, e o último toque fica destacado. Não há pressa.',
    'Tocou fora da ordem? Tudo bem: o jogo avisa qual é o próximo e, se precisar, mostra onde ele está.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: 'Só números, de 1 a 6',
      desenho: { tipo: 'grade', colunas: 3, linhas: 2, rotulos: { 0: '3', 1: '1', 2: '5', 3: '6', 4: '2', 5: '4' } } },
    { nivel: 5, frase: '1, A, 2, B… com 9 alvos',
      desenho: { tipo: 'grade', colunas: 3, rotulos: { 0: 'B', 1: '4', 2: '1', 3: '5', 4: 'C', 5: 'A', 6: '3', 7: 'D', 8: '2' } } },
    { nivel: 10, frase: 'Números e letras, 16 alvos',
      desenho: { tipo: 'grade', colunas: 4, rotulos: { 0: 'E', 1: '3', 2: 'H', 3: '1', 4: '6', 5: 'B', 6: '8', 7: 'D', 8: 'A', 9: '5', 10: 'G', 11: '2', 12: 'C', 13: '7', 14: 'F', 15: '4' } } },
  ],
  porQue: [
    'Muitas tarefas do dia exigem trocar de uma coisa para outra sem se perder: cozinhar duas receitas ao mesmo tempo, conversar enquanto procura algo na bolsa, voltar ao que estava fazendo depois de uma interrupção. Essa capacidade é chamada de flexibilidade mental.',
    'Este jogo é inspirado no Teste de Trilhas, usado há décadas por profissionais de saúde para avaliar a atenção e a troca entre tarefas. Aqui ele não é um teste: é um exercício, sem nota e sem pressa.',
    'Pesquisas mostram que a flexibilidade mental faz parte das funções que organizam o nosso dia. Ainda não está provado que treinar com jogos melhora essas funções na vida diária. Por isso, pense no jogo como um exercício para a mente, feito com constância, e não como um tratamento.',
  ],
  referencias: [
    {
      autores: 'Bowie, C. R.; Harvey, P. D.',
      ano: 2006,
      titulo: 'Administration and interpretation of the Trail Making Test',
      revista: 'Nature Protocols, 1(5), 2277–2281',
      doi: '10.1038/nprot.2006.390',
      idioma: 'en',
      conferida: false, // metadados conferidos no Crossref em 2026-12-10; falta conferir a conclusão (D05)
    },
    {
      autores: 'Diamond, A.',
      ano: 2013,
      titulo: 'Executive functions',
      revista: 'Annual Review of Psychology, 64, 135–168',
      doi: '10.1146/annurev-psych-113011-143750',
      idioma: 'en',
      conferida: false,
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
