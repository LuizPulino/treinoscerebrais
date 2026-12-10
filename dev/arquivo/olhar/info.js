/*
  Olhar Rápido — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'olhar',
  nome: 'Olhar Rápido',
  habilidade: 'Velocidade de processamento',
  frase: 'Uma imagem aparece por um instante. Diga o que viu no centro e onde estava a estrela.',
  icone: 'visibility', // ícone na lista de jogos (img/simbolos.svg)
  rodadas: 10,
  unidade: 'rodadas',
  comoJogar: [
    'Olhe para a cruz no centro da tela.',
    'Por um instante, aparece um veículo no centro (carro ou caminhão) e uma estrela em volta.',
    'Depois, responda: qual veículo estava no centro? E em que lugar estava a estrela?',
    'Acertou as duas? A próxima imagem passa mais rápido. Errou? Ela fica mais tempo na tela.',
    'Não há pressa para responder: o desafio é só a imagem rápida. Você pode pausar a qualquer momento.',
  ],
  porQue: [
    'Velocidade de processamento é a rapidez com que o cérebro percebe e entende o que os olhos veem. Ela importa ao atravessar a rua, dirigir, ler uma placa ou acompanhar uma conversa.',
    'Este jogo é inspirado no treino de “campo de visão útil”, usado no estudo ACTIVE, um dos maiores estudos sobre treino cognitivo com idosos. Quem treinou melhorou bastante nesse tipo de tarefa.',
    'Anos depois, um acompanhamento desse estudo encontrou menor risco de demência entre as pessoas que fizeram esse treino. É um resultado animador, mas veio de um único estudo e ainda precisa ser confirmado por outros. Por isso, pense no jogo como um exercício para a mente, e não como um remédio.',
  ],
  referencias: [
    {
      autores: 'Ball, K.; Berch, D. B.; Helmers, K. F.; Jobe, J. B.; Leveck, M. D.; Marsiske, M. et al.',
      ano: 2002,
      titulo: 'Effects of cognitive training interventions with older adults: a randomized controlled trial',
      revista: 'JAMA, 288(18), 2271–2281',
      doi: '10.1001/jama.288.18.2271',
      idioma: 'en',
      conferida: false, // metadados conferidos no Crossref em 2026-12-10; falta conferir a conclusão (D05)
    },
    {
      autores: 'Edwards, J. D.; Xu, H.; Clark, D. O.; Guey, L. T.; Ross, L. A.; Unverzagt, F. W.',
      ano: 2017,
      titulo: 'Speed of processing training results in lower risk of dementia',
      revista: "Alzheimer's & Dementia: Translational Research & Clinical Interventions, 3(4), 603–611",
      doi: '10.1016/j.trci.2017.09.002',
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
