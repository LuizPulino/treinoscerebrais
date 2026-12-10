/*
  Ponto de entrada do app.
  Carregado com <script type="module">: o navegador roda este arquivo
  depois que a página termina de carregar, e ele pode usar import/export.
*/

// Registra o Service Worker (sw.js), que faz o app funcionar offline.
// Navegadores antigos não têm 'serviceWorker': nesse caso o app funciona normalmente, só sem offline.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .catch((erro) => console.warn('Service Worker não registrado:', erro));
  });
}
