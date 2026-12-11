/*
  Quanto espaço o app ocupa no aparelho (D30).

  Soma:
  - os arquivos que o Service Worker guarda para o app funcionar sem
    internet (só o cache da versão em uso: durante uma atualização,
    o da versão nova ainda não conta);
  - os dados salvos (configurações, progresso e recordes).

  Devolve o total em bytes, ou null se ainda não houver nada guardado.
*/

export async function tamanhoDoApp(versao) {
  let total = 0;

  if ('caches' in window && versao) {
    try {
      const nome = `treinos-v${versao}`;
      if (await caches.has(nome)) {
        const cache = await caches.open(nome);
        for (const pedido of await cache.keys()) {
          const resposta = await cache.match(pedido);
          if (resposta) total += (await resposta.blob()).size;
        }
      }
    } catch {
      // Sem acesso ao cache: conta só os dados salvos
    }
  }
  if (total === 0) return null; // arquivos ainda não guardados (primeira visita)

  try {
    // O navegador guarda cada caractere em 2 bytes
    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i);
      total += (chave.length + (localStorage.getItem(chave) || '').length) * 2;
    }
  } catch {
    // Sem acesso aos dados salvos
  }
  return total;
}

// "1,2 MB" (o celular conta 1 MB = 1.000.000 bytes)
export function formatarMB(bytes) {
  const mb = Math.max(0.1, bytes / 1e6);
  return `${mb.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
}
