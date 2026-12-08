// Retours sensoriels et événements partagés entre composants.
// Sons synthétisés en WebAudio (aucun fichier), désactivés par défaut ; vibration sur mobile.

const SOUND_KEY = "cv_sounds";
export const SOUNDS_CHANGED_EVENT = "cv:sounds-changed";

export function soundsEnabled() {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundsEnabled(on) {
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    // stockage indisponible : réglage limité à la visite
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SOUNDS_CHANGED_EVENT, { detail: { enabled: !!on } }));
  }
}

let ctx = null;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function unlockAudio() {
  try {
    const ac = audio();
    if (ac.state === "suspended") ac.resume().catch(() => {});
  } catch {
    // ignore
  }
}

function velvetAir(duration, peakGain, cutoff = 520) {
  const ac = audio();
  const len = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  // Enveloppe en cloche douce (zéro attaque sèche ni grésillement)
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const env = Math.sin(Math.PI * t);
    data[i] = (Math.random() * 2 - 1) * env * env;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = cutoff;
  filter.Q.value = 0.7;
  const gain = ac.createGain();
  gain.gain.value = peakGain;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

function smoothTone(startFreq, endFreq, duration, peakGain, type = "sine", attack = 0.01) {
  const ac = audio();
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

  filter.type = "lowpass";
  filter.frequency.value = 1400;
  filter.Q.value = 0.6;

  const atk = Math.min(attack, duration * 0.35);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + atk);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter).connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

// Gamme pentatonique douce et feutrée pour le défilement des affiches
const VELVET_NOTES = [293.66, 329.63, 369.99, 440.0, 493.88, 554.37, 587.33];

const SOUNDS = {
  tick: () => smoothTone(480, 290, 0.045, 0.035, "sine", 0.006),
  pop: () => smoothTone(340, 520, 0.065, 0.032, "sine", 0.008),
  bell: () => {
    smoothTone(523.25, 523.25, 0.28, 0.045, "sine", 0.012);
    smoothTone(783.99, 783.99, 0.22, 0.025, "sine", 0.016);
  },
  sparkle: () => {
    smoothTone(440, 659.25, 0.16, 0.032, "sine", 0.015);
    velvetAir(0.18, 0.018, 900);
  },
  stamp: () => {
    smoothTone(150, 72, 0.18, 0.18, "triangle", 0.008);
    velvetAir(0.09, 0.05, 520);
  },
  whoosh: () => velvetAir(0.24, 0.045, 480),
  projector: () => velvetAir(0.14, 0.035, 700),
  // Glissement soyeux sur l'armoire à films (note feutrée + souffle doux)
  hanger: (index = 0) => {
    const note = VELVET_NOTES[Math.abs(index) % VELVET_NOTES.length];
    smoothTone(note, note * 0.96, 0.085, 0.028, "sine", 0.01);
    velvetAir(0.055, 0.014, 520);
  },
  hangerPull: () => {
    smoothTone(330, 494, 0.13, 0.042, "sine", 0.014);
    velvetAir(0.16, 0.028, 620);
  },
  hangerReturn: () => {
    smoothTone(440, 294, 0.11, 0.034, "sine", 0.012);
    velvetAir(0.1, 0.02, 480);
  },
  // Clap de cinéma adouci (bois chaud, moins sec)
  clap: () => {
    velvetAir(0.045, 0.18, 1200);
    smoothTone(130, 68, 0.2, 0.14, "sine", 0.006);
  },
};

export function play(name, arg) {
  if (!soundsEnabled()) return;
  try {
    SOUNDS[name]?.(arg);
  } catch {
    // audio indisponible : silence
  }
}

export function vibrate(pattern = 12) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // non supporté
  }
}

// --- Événements globaux ------------------------------------------------------

/** Un titre vient d'être marqué « vu » : la couche Ticket joue l'animation du tampon. */
export function emitWatched(item) {
  window.dispatchEvent(new CustomEvent("cv:watched", { detail: item }));
}

/** Ouvre l'aperçu rapide d'un film ou d'une série. */
export function openPreview(item, mediaType) {
  window.dispatchEvent(new CustomEvent("cv:preview", { detail: { item, mediaType } }));
}

/** Teinte l'aurore du fond avec la couleur dominante d'une affiche. */
export function emitTint(rgb) {
  window.dispatchEvent(new CustomEvent("cv:tint", { detail: rgb }));
}
