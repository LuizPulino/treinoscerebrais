/*
  Sons suaves, gerados na hora (sem arquivos de áudio).
  Só tocam se a opção "Som" estiver ligada nas Configurações.

  Usa a Web Audio API. Celulares só liberam o som depois de um toque da
  pessoa: por isso o jogo chama preparar() no clique de "Começar".
*/

let contexto = null;

// Escala pentatônica de dó (soa agradável em qualquer ordem)
export const NOTAS = [
  261.63, 293.66, 329.63, 392.0, 440.0,
  523.25, 587.33, 659.25, 783.99, 880.0,
  1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0,
];

export function preparar() {
  try {
    if (!contexto) {
      const Contexto = window.AudioContext || window.webkitAudioContext;
      if (!Contexto) return;
      contexto = new Contexto();
    }
    if (contexto.state === 'suspended') contexto.resume();
  } catch {
    contexto = null;
  }
}

export function tocarNota(frequencia, duracaoMs = 180, atrasoMs = 0) {
  if (!contexto) return;
  try {
    const t = contexto.currentTime + atrasoMs / 1000;
    const fim = t + duracaoMs / 1000;
    const oscilador = contexto.createOscillator();
    const volume = contexto.createGain();
    oscilador.type = 'sine';
    oscilador.frequency.value = frequencia;
    volume.gain.setValueAtTime(0.0001, t);
    volume.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, fim);
    oscilador.connect(volume).connect(contexto.destination);
    oscilador.start(t);
    oscilador.stop(fim + 0.05);
  } catch {
    // Sem som não é problema: o jogo continua.
  }
}

export function tocarAcerto() {
  tocarNota(659.25, 140);
  tocarNota(880.0, 200, 120);
}

export function tocarErro() {
  tocarNota(329.63, 260);
}

export function tocarFim() {
  [523.25, 659.25, 783.99, 1046.5].forEach((nota, i) => tocarNota(nota, 220, i * 130));
}
