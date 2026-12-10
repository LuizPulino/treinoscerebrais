/*
  Guarda e lê os dados do app no próprio aparelho (D01).
  Tudo fica numa única chave do localStorage, em formato JSON
  (estrutura descrita em dev/plano-jogos.md, seção 2.6).

  O localStorage pode falhar (navegação anônima, armazenamento cheio ou
  bloqueado). Por isso, toda leitura e gravação fica dentro de try/catch:
  se falhar, o app continua funcionando, só não lembra das escolhas.
*/

const CHAVE = 'treinos';

export function lerDados() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) || {};
  } catch {
    return {};
  }
}

export function salvarDados(dados) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados));
    return true;
  } catch {
    return false;
  }
}
