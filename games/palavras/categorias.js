/*
  Palavras — categorias e palavras (só dados).

  Regras para incluir palavras:
  - palavras do dia a dia, sem duplo sentido (ex.: "laranja" fica só em
    frutas, nunca em cores; "pato" e "galinha" ficaram de fora porque são
    aves E animais da fazenda);
  - uma palavra não pode estar em duas categorias (o teste confere).

  grupo: categorias do mesmo grupo são "parecidas" (níveis mais altos).
  NAO_JUNTAR: pares que nunca aparecem juntos, por confundirem
  (ex.: "rosa" é flor, mas também é cor).
*/

export const CATEGORIAS = [
  // ----- Comida -----
  {
    id: 'frutas', grupo: 'comida', plural: 'frutas', singular: 'uma fruta',
    palavras: ['banana', 'maçã', 'uva', 'manga', 'pera', 'abacaxi', 'melancia', 'mamão', 'morango', 'limão', 'goiaba', 'caju'],
  },
  {
    id: 'legumes', grupo: 'comida', plural: 'legumes e verduras', singular: 'um legume ou verdura',
    palavras: ['cenoura', 'alface', 'batata', 'cebola', 'couve', 'beterraba', 'abobrinha', 'pepino', 'repolho', 'chuchu', 'mandioca', 'espinafre'],
  },
  {
    id: 'bebidas', grupo: 'comida', plural: 'bebidas', singular: 'uma bebida',
    palavras: ['café', 'chá', 'suco', 'leite', 'água', 'refrigerante', 'chimarrão', 'limonada', 'achocolatado'],
  },
  {
    id: 'doces', grupo: 'comida', plural: 'doces', singular: 'um doce',
    palavras: ['bolo', 'pudim', 'brigadeiro', 'sorvete', 'chocolate', 'paçoca', 'rapadura', 'cocada', 'quindim', 'goiabada'],
  },
  // ----- Animais -----
  {
    id: 'fazenda', grupo: 'animais', plural: 'animais da fazenda', singular: 'um animal da fazenda',
    palavras: ['vaca', 'cavalo', 'porco', 'ovelha', 'cabra', 'burro', 'boi', 'bezerro'],
  },
  {
    id: 'selvagens', grupo: 'animais', plural: 'animais selvagens', singular: 'um animal selvagem',
    palavras: ['leão', 'tigre', 'girafa', 'elefante', 'onça', 'zebra', 'macaco', 'jacaré', 'urso', 'hipopótamo'],
  },
  {
    id: 'aves', grupo: 'animais', plural: 'aves', singular: 'uma ave',
    palavras: ['papagaio', 'pombo', 'coruja', 'beija-flor', 'tucano', 'sabiá', 'gavião', 'arara', 'andorinha', 'periquito'],
  },
  {
    id: 'mar', grupo: 'animais', plural: 'animais do mar', singular: 'um animal do mar',
    palavras: ['tubarão', 'baleia', 'polvo', 'golfinho', 'sardinha', 'lagosta', 'caranguejo', 'camarão', 'estrela-do-mar'],
  },
  // ----- Casa -----
  {
    id: 'moveis', grupo: 'casa', plural: 'móveis', singular: 'um móvel',
    palavras: ['cadeira', 'mesa', 'sofá', 'cama', 'armário', 'estante', 'poltrona', 'guarda-roupa', 'cômoda', 'criado-mudo'],
  },
  {
    id: 'cozinha', grupo: 'casa', plural: 'utensílios de cozinha', singular: 'um utensílio de cozinha',
    palavras: ['panela', 'colher', 'garfo', 'faca', 'concha', 'frigideira', 'prato', 'xícara', 'peneira', 'chaleira'],
  },
  {
    id: 'roupas', grupo: 'casa', plural: 'roupas', singular: 'uma roupa',
    palavras: ['camisa', 'calça', 'saia', 'vestido', 'meia', 'casaco', 'blusa', 'bermuda', 'pijama', 'jaqueta'],
  },
  // ----- Outras (cada uma no seu grupo) -----
  {
    id: 'cores', grupo: 'cores', plural: 'cores', singular: 'uma cor',
    palavras: ['azul', 'verde', 'amarelo', 'vermelho', 'roxo', 'branco', 'preto', 'cinza', 'marrom', 'dourado'],
  },
  {
    id: 'transporte', grupo: 'transporte', plural: 'meios de transporte', singular: 'um meio de transporte',
    palavras: ['carro', 'ônibus', 'trem', 'avião', 'bicicleta', 'navio', 'moto', 'caminhão', 'barco', 'metrô'],
  },
  {
    id: 'profissoes', grupo: 'profissoes', plural: 'profissões', singular: 'uma profissão',
    palavras: ['médico', 'professor', 'padeiro', 'pedreiro', 'motorista', 'enfermeiro', 'cozinheiro', 'carteiro', 'dentista', 'costureira'],
  },
  {
    id: 'corpo', grupo: 'corpo', plural: 'partes do corpo', singular: 'uma parte do corpo',
    palavras: ['braço', 'perna', 'mão', 'pé', 'olho', 'nariz', 'boca', 'orelha', 'joelho', 'ombro', 'cotovelo'],
  },
  {
    id: 'instrumentos', grupo: 'instrumentos', plural: 'instrumentos musicais', singular: 'um instrumento musical',
    palavras: ['violão', 'piano', 'flauta', 'tambor', 'sanfona', 'pandeiro', 'violino', 'trompete', 'cavaquinho'],
  },
  {
    id: 'flores', grupo: 'flores', plural: 'flores', singular: 'uma flor',
    palavras: ['rosa', 'margarida', 'girassol', 'orquídea', 'tulipa', 'lírio', 'hortênsia', 'azaleia', 'bromélia'],
  },
];

// Pares que nunca aparecem juntos (as palavras poderiam caber nas duas)
export const NAO_JUNTAR = [
  ['cores', 'flores'],     // rosa, violeta…
  ['aves', 'selvagens'],   // tucano e arara também são selvagens
  ['aves', 'fazenda'],     // galinha, pato, peru…
];
