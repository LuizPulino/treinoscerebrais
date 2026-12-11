/*
  Compartilhar um link (D26).

  No celular abre a janela de compartilhar do próprio aparelho (WhatsApp,
  e-mail…). Onde ela não existir, copia o texto com o link e avisa.

  compartilhar({ titulo, texto, url, avisar })
  - avisar(mensagem): mostra o aviso rápido (snackbar) da tela.
*/

export async function compartilhar({ titulo, texto, url, avisar = () => {} }) {
  if (navigator.share) {
    try {
      await navigator.share({ title: titulo, text: texto, url });
    } catch {
      // a pessoa fechou a janela de compartilhar: nada a fazer
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(`${texto} ${url}`);
    avisar('Link copiado. Agora é só colar no WhatsApp.');
  } catch {
    avisar(`Copie este link: ${url}`);
  }
}

// Endereço do app sem o "#…" (ex.: https://treinoscerebrais.web.app/)
export function enderecoDoApp() {
  return `${location.origin}${location.pathname}`;
}
