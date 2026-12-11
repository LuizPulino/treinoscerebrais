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

/*
  Aplausos (recordes, D28): várias "pessoas" batendo palmas por ~1,6 s.
  Cada palma é uma rajada curtinha de ruído, filtrada num tom diferente.
  O volume começa suave, cresce e termina suave (sem susto).
*/
let ruido = null;

function bufferDeRuido() {
  if (ruido) return ruido;
  const tamanho = Math.floor(contexto.sampleRate * 0.5);
  ruido = contexto.createBuffer(1, tamanho, contexto.sampleRate);
  const dados = ruido.getChannelData(0);
  for (let i = 0; i < tamanho; i++) dados[i] = Math.random() * 2 - 1;
  return ruido;
}

export function tocarAplausos(duracaoS = 1.6) {
  if (!contexto) return;
  try {
    const inicio = contexto.currentTime + 0.05;
    const geral = contexto.createGain();
    geral.gain.value = 0.35;
    geral.connect(contexto.destination);

    // Envelope do aplauso inteiro: cresce em 0,3 s e some nos últimos 0,6 s
    const envelope = (t) => Math.min(1, t / 0.3, Math.max(0, (duracaoS - t) / 0.6));

    const pessoas = 9;
    for (let p = 0; p < pessoas; p++) {
      const ritmo = 0.18 + Math.random() * 0.1; // cada pessoa no seu ritmo
      const tom = 900 + Math.random() * 1600;
      for (let t = Math.random() * ritmo; t < duracaoS; t += ritmo * (0.85 + Math.random() * 0.3)) {
        const forca = envelope(t) * (0.6 + Math.random() * 0.4);
        if (forca <= 0.02) continue;
        const quando = inicio + t;
        const fonte = contexto.createBufferSource();
        fonte.buffer = bufferDeRuido();
        const filtro = contexto.createBiquadFilter();
        filtro.type = 'bandpass';
        filtro.frequency.value = tom * (0.9 + Math.random() * 0.2);
        filtro.Q.value = 1.2;
        const volume = contexto.createGain();
        volume.gain.setValueAtTime(0.0001, quando);
        volume.gain.exponentialRampToValueAtTime(forca, quando + 0.003);
        volume.gain.exponentialRampToValueAtTime(0.0001, quando + 0.07);
        fonte.connect(filtro).connect(volume).connect(geral);
        fonte.start(quando, Math.random() * 0.4, 0.09);
      }
    }
  } catch {
    // Sem som não é problema.
  }
}
