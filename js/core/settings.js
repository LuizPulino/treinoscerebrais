/*
  Configurações de acessibilidade (D04).

  Cada configuração visual vira um atributo no <html>, e o CSS
  (css/tokens.css e css/base.css) muda conforme esse atributo:
    tamanhoFonte  → data-fonte="normal" | "grande" | "maior"
    tema          → data-tema="auto" | "claro" | "escuro"
    altoContraste → data-contraste="normal" | "alto"

  semTempo e som não mudam o visual: os jogos leem essas opções ao começar.

  ATENÇÃO: o index.html tem um pequeno script no <head> que aplica os
  atributos antes de a página aparecer (evita "piscar" no tema errado).
  Se mudar os nomes aqui, mude lá também.
*/

import { lerDados, salvarDados } from './storage.js';

export const PADRAO = {
  tamanhoFonte: 'normal',
  tema: 'auto',
  altoContraste: false,
  semTempo: false,
  som: true, // ligado na primeira vez (pedido do usuário, D32); quem já desligou continua sem som
};

// Junta o padrão com o que estiver salvo (o salvo tem prioridade)
export function lerConfig() {
  return { ...PADRAO, ...lerDados().config };
}

export function salvarConfig(config) {
  const dados = lerDados();
  dados.config = config;
  salvarDados(dados);
  aplicarConfig(config);
}

export function aplicarConfig(config) {
  const raiz = document.documentElement;
  raiz.dataset.fonte = config.tamanhoFonte;
  raiz.dataset.tema = config.tema;
  raiz.dataset.contraste = config.altoContraste ? 'alto' : 'normal';
}
