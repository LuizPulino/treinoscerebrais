/*
  Contas — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'contas',
  nome: 'Contas',
  habilidade: 'Cálculo mental',
  icone: 'calculate', // ícone na lista de jogos (img/simbolos.svg)
  frase: 'Resolva contas simples de cabeça e toque na resposta certa.',
  rodadas: 10, // 10 contas por partida
  unidade: 'contas',
  // Texto do resultado na tela final
  resumo: (r) => `Você acertou ${r.acertos} de ${r.acertos + r.erros} contas e fez ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): cada conta certa vale o nível dela (1 a 10 pontos); no empate, menos erros fica acima
  recorde: {
    singular: 'ponto',
    plural: 'pontos',
    desempate: (d) => (d === 0 ? 'sem erros' : `${d} ${d === 1 ? 'erro' : 'erros'}`),
    menorDesempateEhMelhor: true,
  },
  comoJogar: [
    'Aparece uma conta, como 7 + 5.',
    'Faça a conta de cabeça e toque na resposta certa, entre as opções.',
    'Não há pressa: pense o tempo que precisar.',
    'Errou? O jogo mostra a resposta certa e segue em frente.',
    'As contas começam fáceis e mudam com o seu ritmo: aparecem subtração, números maiores, tabuada e contas de dois passos.',
    'Cada conta certa vale de 1 a 10 pontos: quanto mais difícil, mais pontos.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: 'Somas pequenas',
      desenho: { tipo: 'texto', texto: '3 + 4' } },
    { nivel: 5, frase: 'Números até 99',
      desenho: { tipo: 'texto', texto: '47 − 18' } },
    { nivel: 10, frase: 'Contas de dois passos',
      desenho: { tipo: 'texto', texto: '7 × 8 + 12' } },
  ],
  porQue: [
    'Fazer contas de cabeça exige guardar números por um instante e trabalhar com eles ao mesmo tempo, como quando conferimos o troco, dividimos uma conta ou calculamos quantos dias faltam para uma data.',
    'Num estudo feito no Japão com pessoas idosas saudáveis, quem fez exercícios curtos de leitura em voz alta e contas simples, quase todos os dias, melhorou em testes de atenção e de rapidez de raciocínio, em comparação com quem não fez.',
    'É um estudo pequeno, e ainda não está provado que jogos como este melhoram a vida diária de forma ampla. Pense nele como um exercício para a mente, feito com constância, e não como um tratamento.',
  ],
  referencias: [
    {
      autores: 'Uchida, S.; Kawashima, R.',
      ano: 2008,
      titulo: 'Reading and solving arithmetic problems improves cognitive functions of normal aged people: a randomized controlled study',
      revista: 'AGE, 30(1), 21–29',
      doi: '10.1007/s11357-007-9044-x',
      idioma: 'en',
      conferida: false, // metadados conferidos no Crossref em 2026-12-11; falta conferir a conclusão (D05)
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
