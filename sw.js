/*
  Service Worker: faz o app funcionar sem internet (D01).

  Como funciona:
  1. Na instalação, guarda no aparelho os arquivos essenciais (ARQUIVOS).
  2. Páginas (HTML): tenta a internet primeiro, para pegar a versão mais nova;
     sem internet, usa a cópia guardada.
  3. Demais arquivos (CSS, JS, fontes, ícones): responde na hora com a cópia
     guardada e, em segundo plano, busca uma versão nova para a próxima vez.

  IMPORTANTE: ao adicionar um arquivo essencial (ex.: um jogo novo), inclua-o
  em ARQUIVOS e aumente a VERSAO. Assim o aparelho baixa a lista nova.
*/

const VERSAO = 'v2';
const CACHE = `treinos-${VERSAO}`;

const ARQUIVOS = [
  './',
  './index.html',
  './manifest.json',
  './css/tokens.css',
  './css/base.css',
  './css/componentes.css',
  './js/app.js',
  './js/core/storage.js',
  './js/core/settings.js',
  './img/simbolos.svg',
  './fonts/montserrat.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
];

// 1. Instalação: guarda os arquivos essenciais
self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ARQUIVOS))
      .then(() => self.skipWaiting())
  );
});

// Ativação: apaga caches de versões antigas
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

// Pedidos de arquivos
self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;

  // Só cuida de leituras (GET) do próprio site
  if (pedido.method !== 'GET' || new URL(pedido.url).origin !== self.location.origin) {
    return;
  }

  if (pedido.mode === 'navigate') {
    evento.respondWith(internetPrimeiro(pedido));
  } else {
    evento.respondWith(guardadoPrimeiro(pedido, evento));
  }
});

// 2. Internet primeiro (páginas)
async function internetPrimeiro(pedido) {
  const cache = await caches.open(CACHE);
  try {
    const resposta = await fetch(pedido);
    if (resposta.ok) cache.put(pedido, resposta.clone());
    return resposta;
  } catch {
    return (await cache.match(pedido, { ignoreSearch: true }))
      || (await cache.match('./index.html'));
  }
}

// 3. Cópia guardada primeiro, atualizando em segundo plano (demais arquivos)
async function guardadoPrimeiro(pedido, evento) {
  const cache = await caches.open(CACHE);
  const guardado = await cache.match(pedido);

  const atualizacao = fetch(pedido)
    .then((resposta) => {
      if (resposta.ok) cache.put(pedido, resposta.clone());
      return resposta;
    })
    .catch(() => guardado);

  if (guardado) {
    evento.waitUntil(atualizacao);
    return guardado;
  }
  return atualizacao;
}
