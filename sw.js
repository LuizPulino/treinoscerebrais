/*
  Service Worker: faz o app funcionar sem internet (D01) e controla as
  atualizações (D19).

  Como funciona:
  1. Na instalação, baixa TODOS os arquivos do app (lista ARQUIVOS) direto
     do servidor e guarda numa "caixa" (cache) com o número da versão.
  2. O app sempre abre a partir da caixa da versão ativa: rápido, offline
     e sem misturar arquivos de versões diferentes.
  3. Quando existe uma versão nova no servidor, ela é baixada e fica
     ESPERANDO. O app mostra o card "Nova versão vX.Y.Z" e só troca quando
     a pessoa toca em "Atualizar" (nunca no meio de um jogo).

  IMPORTANTE: QUALQUER mudança no app só chega às pessoas se a VERSAO
  aumentar. Arquivo novo? Inclua também em ARQUIVOS.

  Versão no formato MAIOR.MENOR.CORREÇÃO (versionamento semântico):
  - CORREÇÃO (3.0.0 → 3.0.1): consertos e ajustes pequenos;
  - MENOR    (3.0.1 → 3.1.0): novidade, como um jogo novo;
  - MAIOR    (3.1.0 → 4.0.0): mudança grande, como trocar o formato dos dados salvos.
*/

const VERSAO = '3.19.0';
const CACHE = `treinos-v${VERSAO}`;

const ARQUIVOS = [
  './',
  './index.html',
  './manifest.json',
  './css/tokens.css',
  './css/base.css',
  './css/componentes.css',
  './css/jogo.css',
  './js/app.js',
  './js/core/storage.js',
  './js/core/settings.js',
  './js/core/difficulty.js',
  './js/core/relogio.js',
  './js/core/som.js',
  './js/core/progresso.js',
  './js/core/jogos.js',
  './js/core/atualizacao.js',
  './js/core/toque.js',
  './js/core/compartilhar.js',
  './js/core/recordes.js',
  './js/core/espaco.js',
  './js/core/instalar.js',
  './js/telas/jogo.js',
  './js/telas/previas.js',
  './js/telas/recordes.js',
  './img/simbolos.svg',
  // Jogos
  './games/sequencia/info.js',
  './games/sequencia/sequencia.js',
  './games/sequencia/sequencia.css',
  './games/pares/info.js',
  './games/pares/pares.js',
  './games/pares/pares.css',
  './games/pares/figuras/carro.svg',
  './games/pares/figuras/casa.svg',
  './games/pares/figuras/coracao.svg',
  './games/pares/figuras/estrela.svg',
  './games/pares/figuras/flor.svg',
  './games/pares/figuras/lua.svg',
  './games/pares/figuras/nota.svg',
  './games/pares/figuras/sol.svg',
  './games/caminho/info.js',
  './games/caminho/caminho.js',
  './games/caminho/caminho.css',
  './games/contas/info.js',
  './games/contas/contas.js',
  './games/contas/contas.css',
  './games/palavras/info.js',
  './games/palavras/palavras.js',
  './games/palavras/categorias.js',
  './games/palavras/palavras.css',
  './games/desenho/info.js',
  './games/desenho/desenho.js',
  './games/desenho/desenho.css',
  './games/desvio/info.js',
  './games/desvio/desvio.js',
  './games/desvio/desvio.css',
  './games/espelho/info.js',
  './games/espelho/espelho.js',
  './games/espelho/espelho.css',
  './games/mudou/info.js',
  './games/mudou/mudou.js',
  './games/mudou/mudou.css',
  './games/figura/info.js',
  './games/figura/figura.js',
  './games/figura/figura.css',
  './games/cubo/info.js',
  './games/cubo/cubo.js',
  './games/cubo/cubo.css',
  './games/vistas/info.js',
  './games/vistas/vistas.js',
  './games/vistas/vistas.css',
  './games/construa/info.js',
  './games/construa/construa.js',
  './games/construa/construa.css',
  './games/contar/info.js',
  './games/contar/contar.js',
  './games/contar/contar.css',
  './games/pintar/info.js',
  './games/pintar/pintar.js',
  './games/pintar/pintar.css',
  // Desenho 3D (Three.js, licença MIT), usado pelo Mesma Figura?
  './js/lib/three/three.module.min.js',
  './js/lib/three/three.core.min.js',
  // Fonte e ícones
  './fonts/montserrat.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
];

// 1. Instalação: baixa tudo do servidor (cache: 'reload' ignora cópias antigas do navegador)
self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(ARQUIVOS.map((url) => new Request(url, { cache: 'reload' })))
    )
  );
  // Sem skipWaiting aqui: a versão nova espera a pessoa tocar em "Atualizar".
});

// Ativação: apaga as caixas de versões antigas
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(
        nomes
          .filter((nome) => nome.startsWith('treinos-') && nome !== CACHE)
          .map((nome) => caches.delete(nome))
      ))
      .then(() => self.clients.claim())
  );
});

// Mensagens vindas da página (js/core/atualizacao.js)
self.addEventListener('message', (evento) => {
  const tipo = evento.data && evento.data.tipo;
  if (tipo === 'versao' && evento.ports[0]) {
    evento.ports[0].postMessage(VERSAO);
  }
  if (tipo === 'atualizar') {
    self.skipWaiting();
  }
});

// 2. Pedidos de arquivos: primeiro a caixa da versão ativa; se não tiver, a internet
self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET' || new URL(pedido.url).origin !== self.location.origin) {
    return;
  }
  evento.respondWith(responder(pedido));
});

/*
  Desenvolvimento (Live Server no computador ou no Wi-Fi de casa): sempre
  busca o arquivo novo na rede e só usa a caixa se estiver sem conexão.
  Motivo: o Live Server recarrega a página a cada arquivo salvo, e a versão
  podia ser instalada "pela metade", no meio de uma alteração (D23).
  No site publicado, vale a regra normal: primeiro a caixa.
*/
const DESENVOLVIMENTO = /^(localhost$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/
  .test(self.location.hostname);

async function responder(pedido) {
  const cache = await caches.open(CACHE);
  const ehPagina = pedido.mode === 'navigate';

  if (DESENVOLVIMENTO) {
    try {
      return await fetch(new Request(pedido.url, { cache: 'no-store', credentials: 'same-origin' }));
    } catch {
      // sem conexão: segue para a caixa, abaixo
    }
  }

  // Páginas ignoram o "?..." do endereço (as telas mudam pelo #, que nem chega aqui)
  const guardado = await cache.match(pedido, { ignoreSearch: ehPagina });
  if (guardado) return guardado;

  try {
    return await fetch(pedido);
  } catch {
    // Sem internet e sem cópia: páginas abrem o app; outros arquivos falham
    if (ehPagina) return cache.match('./index.html');
    return Response.error();
  }
}
