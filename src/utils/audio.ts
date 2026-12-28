/**
 * Pemutar melodi chime ceria hangat menggunakan Web Audio API.
 * Dipakai otomatis saat jawaban "Mau Jadi Pacar Aku ❤️" diklik,
 * atau sebagai fallback jika CUSTOM_AUDIO_URL belum diisi.
 */

let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedContext) {
    sharedContext = new Ctx();
  }
  return sharedContext;
}

interface ChimeNote {
  freq: number;
  start: number;
  duration: number;
  volume: number;
  type?: OscillatorType;
}

const CELEBRATION_MELODY: ChimeNote[] = [
  // Opening warm arpeggio (C major 9 → G major → A minor 7 → F major 9)
  { freq: 523.25, start: 0.0, duration: 0.65, volume: 0.14, type: 'triangle' }, // C5
  { freq: 659.25, start: 0.12, duration: 0.65, volume: 0.13, type: 'triangle' }, // E5
  { freq: 783.99, start: 0.24, duration: 0.7, volume: 0.13, type: 'triangle' }, // G5
  { freq: 987.77, start: 0.36, duration: 0.85, volume: 0.11, type: 'sine' }, // B5
  { freq: 1174.66, start: 0.5, duration: 1.0, volume: 0.09, type: 'sine' }, // D6

  // Bright answering phrase
  { freq: 783.99, start: 0.92, duration: 0.5, volume: 0.12, type: 'triangle' }, // G5
  { freq: 880.0, start: 1.08, duration: 0.5, volume: 0.12, type: 'triangle' }, // A5
  { freq: 1046.5, start: 1.26, duration: 1.35, volume: 0.14, type: 'sine' }, // C6

  // Soft warm harmony bloom underneath
  { freq: 261.63, start: 0.0, duration: 1.6, volume: 0.07, type: 'sine' }, // C4
  { freq: 329.63, start: 0.0, duration: 1.6, volume: 0.055, type: 'sine' }, // E4
  { freq: 392.0, start: 1.26, duration: 1.5, volume: 0.06, type: 'sine' }, // G4
  { freq: 523.25, start: 1.26, duration: 1.65, volume: 0.08, type: 'sine' }, // C5
  { freq: 659.25, start: 1.26, duration: 1.65, volume: 0.065, type: 'sine' }, // E5
  { freq: 1318.51, start: 1.42, duration: 1.25, volume: 0.06, type: 'sine' }, // E6 sparkle
];

export async function playCelebrationChime(): Promise<boolean> {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const now = ctx.currentTime + 0.03;

    // Master soft lowpass filter to keep the chime silky and pleasant
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.9, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, now);

    masterGain.connect(filter);
    filter.connect(ctx.destination);

    for (const note of CELEBRATION_MELODY) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = note.type ?? 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(
        note.volume,
        now + note.start + 0.025
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration
      );

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.05);
    }

    return true;
  } catch {
    return false;
  }
}
