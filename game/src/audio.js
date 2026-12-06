// The Clockmaker's Attic — all sound is synthesised with WebAudio.
// No audio files, no network: clicks, a soft oil glug and a bell chime.
export function createAudio() {
  let ctx = null;

  /** Build the AudioContext on the first user gesture, never before. */
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
    return ctx;
  }

  /** One short tone: frequency, seconds, gain, wave shape. */
  function tone(freq, dur, gain, type, when) {
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    /** A soft wooden click for selecting and looking. */
    click() {
      tone(620, 0.07, 0.12, 'triangle');
      tone(310, 0.05, 0.08, 'sine');
    },
    /** A low glug for the oil can. */
    oil() {
      tone(180, 0.16, 0.14, 'sine');
      tone(140, 0.2, 0.12, 'sine', 0.09);
      tone(110, 0.24, 0.1, 'sine', 0.2);
    },
    /** A dull knock when the key grinds on dry gears. */
    blocked() {
      tone(120, 0.12, 0.16, 'square');
      tone(90, 0.14, 0.12, 'square', 0.08);
    },
    /** Twelve bell notes: the clock striking midnight. */
    chime() {
      const notes = [523.25, 523.25, 659.25, 784, 659.25, 523.25, 587.33, 659.25, 784, 1046.5, 784, 1046.5];
      notes.forEach((freq, i) => {
        tone(freq, 1.4, 0.14, 'sine', i * 0.42);
        tone(freq * 2.76, 0.5, 0.03, 'sine', i * 0.42);
      });
    },
  };
}
