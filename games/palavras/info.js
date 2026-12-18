/*
  Palavras — informações do jogo (sem lógica).
  Contrato em dev/plano-jogos.md, seção 2.5.
*/

export default {
  id: 'palavras',
  nome: 'Palavras',
  habilidade: 'Vocabulário',
  icone: 'abc', // ícone na lista de jogos (img/simbolos.svg)
  frase: 'Entre algumas palavras, encontre a que não combina com as outras.',
  rodadas: 8, // 8 rodadas por partida
  unidade: 'rodadas',
  // Texto do resultado na tela final
  resumo: (r) => `Você acertou ${r.acertos} de ${r.acertos + r.erros} rodadas e fez ${r.pontos} ${r.pontos === 1 ? 'ponto' : 'pontos'}.`,
  // Recordes (D28): cada acerto vale o nível dele (1 a 10 pontos); no empate, menos erros fica acima
  recorde: {
    singular: 'ponto',
    plural: 'pontos',
    desempate: (d) => (d === 0 ? 'sem erros' : `${d} ${d === 1 ? 'erro' : 'erros'}`),
    menorDesempateEhMelhor: true,
  },
  comoJogar: [
    'Aparecem algumas palavras. Quase todas são do mesmo tipo, como frutas.',
    'Uma delas é de outro tipo, como uma cadeira no meio das frutas.',
    'Toque na palavra que não combina com as outras.',
    'Não há pressa. Depois de cada resposta, o jogo explica qual era e por quê.',
    'No começo os tipos são bem diferentes. Com o seu ritmo, ficam parecidos (frutas e legumes, por exemplo) e aparecem mais palavras.',
    'Cada acerto vale de 1 a 10 pontos: quanto mais difícil, mais pontos.',
  ],
  // Prévias dos níveis na apresentação (D41): exemplos do nível 1, 5 e 10
  niveis: [
    { nivel: 1, frase: '4 palavras, tipos bem diferentes',
      desenho: { tipo: 'palavras', palavras: ['banana', 'uva', 'manga', 'cadeira'] } },
    { nivel: 5, frase: '4 palavras, tipos parecidos',
      desenho: { tipo: 'palavras', palavras: ['cenoura', 'alface', 'batata', 'pera'] } },
    { nivel: 10, frase: '6 palavras, tipos parecidos',
      desenho: { tipo: 'palavras', palavras: ['vaca', 'cavalo', 'porco', 'ovelha', 'cabra', 'leão'] } },
  ],
  porQue: [
    'Guardamos as palavras na memória organizadas por tipo: frutas, móveis, animais. É assim que encontramos rápido a palavra certa numa conversa ou lembramos o que falta na lista de compras.',
    'Pesquisas com pessoas idosas mostram que lembrar e organizar palavras por categoria depende do vocabulário e também da atenção, que ajuda a buscar a palavra e a deixar de lado as que não servem. Este jogo exercita as duas coisas: ler, reconhecer o tipo de cada palavra e achar a que destoa.',
    'Ainda não está provado que jogos como este melhoram a vida diária de forma ampla. Pense nele como um exercício para a mente, feito com constância, e não como um tratamento.',
  ],
  referencias: [
    {
      autores: 'Shao, Z.; Janse, E.; Visser, K.; Meyer, A. S.',
      ano: 2014,
      titulo: 'What do verbal fluency tasks measure? Predictors of verbal fluency performance in older adults',
      revista: 'Frontiers in Psychology, 5, 772',
      doi: '10.3389/fpsyg.2014.00772',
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
