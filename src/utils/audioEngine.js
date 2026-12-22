/**
 * Native Web Audio API synthesizer for Sorting Concert.
 * Reuses a single AudioContext and gain-caps voices so rapid operations stay pleasant.
 */
const PENTATONIC_RATIOS = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5, 3, 3.333, 4];

export const SOUND_PROFILES = [
  { id: 'synth', name: 'Soft Synth', waveform: 'sine', swapWave: 'triangle', description: 'Warm, gentle sine and triangle tones.' },
  { id: 'marimba', name: 'Marimba', waveform: 'triangle', swapWave: 'sine', description: 'Plucky wooden percussive attack.' },
  { id: 'crystal', name: 'Crystal', waveform: 'sine', swapWave: 'sine', description: 'Pentatonic harmonic chimes.' },
];

class SortingAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.activeVoices = 0;
    this.maxVoices = 6;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.25;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  setVolume(volume) {
    if (this.masterGain && this.ctx) {
      const clamped = Math.max(0, Math.min(1, volume));
      // Scale smoothly so max slider stays comfortable on headphones
      this.masterGain.gain.setTargetAtTime(clamped * 0.4, this.ctx.currentTime, 0.02);
    }
  }

  valueToFrequency(value, minVal, maxVal, profileId, concertMode) {
    const span = Math.max(1, maxVal - minVal);
    const normalized = Math.max(0, Math.min(1, (value - minVal) / span));

    if (concertMode || profileId === 'crystal') {
      const baseFreq = 220; // A3
      const noteIndex = Math.round(normalized * (PENTATONIC_RATIOS.length - 1));
      return baseFreq * PENTATONIC_RATIOS[noteIndex];
    }

    // Smooth chromatic-style mapping from 180Hz to 880Hz
    return 180 + normalized * 700;
  }

  playTone({ frequency, duration = 0.075, waveform = 'sine', gainLevel = 0.28 }) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (this.activeVoices >= this.maxVoices) return;

    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();

    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);

    // Quick soft attack + exponential decay avoids audible clicks
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.linearRampToValueAtTime(gainLevel, now + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.03, duration));

    oscillator.connect(envelope);
    envelope.connect(this.masterGain);

    this.activeVoices++;
    oscillator.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      oscillator.disconnect();
      envelope.disconnect();
    };

    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  playStepSound(step, array, { profileId = 'synth', concertMode = true, durationMs = 90 } = {}) {
    if (!step || array.length === 0) return;

    let minVal = array[0];
    let maxVal = array[0];
    for (let i = 1; i < array.length; i++) {
      if (array[i] < minVal) minVal = array[i];
      if (array[i] > maxVal) maxVal = array[i];
    }

    const profile = SOUND_PROFILES.find((item) => item.id === profileId) || SOUND_PROFILES[0];
    const baseDuration = Math.max(0.04, Math.min(0.18, (durationMs / 1000) * 1.15));

    if (step.type === 'compare' && step.indices?.length >= 1) {
      const value = step.values ? step.values[0] : array[step.indices[0]];
      const freq = this.valueToFrequency(value, minVal, maxVal, profileId, concertMode);
      this.playTone({
        frequency: freq,
        duration: baseDuration * 0.75,
        waveform: profile.waveform,
        gainLevel: profileId === 'marimba' ? 0.24 : 0.16,
      });
    } else if (step.type === 'swap' && step.indices?.length >= 2) {
      const valA = step.newValues ? step.newValues[0] : array[step.indices[0]];
      const valB = step.newValues ? step.newValues[1] : array[step.indices[1]];
      const freqA = this.valueToFrequency(valA, minVal, maxVal, profileId, concertMode);
      const freqB = this.valueToFrequency(valB, minVal, maxVal, profileId, concertMode);

      this.playTone({
        frequency: freqA,
        duration: baseDuration,
        waveform: profile.swapWave,
        gainLevel: 0.24,
      });
      // Slight harmony on swaps makes swaps distinctly recognizable in Concert Mode
      if (concertMode) {
        this.playTone({
          frequency: freqB,
          duration: baseDuration * 0.9,
          waveform: 'sine',
          gainLevel: 0.14,
        });
      }
    } else if (step.type === 'write') {
      const freq = this.valueToFrequency(step.newValue, minVal, maxVal, profileId, concertMode);
      this.playTone({
        frequency: freq,
        duration: baseDuration * 0.95,
        waveform: profile.swapWave,
        gainLevel: 0.2,
      });
    } else if (step.type === 'pivot') {
      const val = array[step.pivotIndex] ?? array[0];
      const freq = this.valueToFrequency(val, minVal, maxVal, profileId, concertMode);
      this.playTone({
        frequency: freq * 1.25,
        duration: 0.09,
        waveform: 'triangle',
        gainLevel: 0.15,
      });
    } else if (step.type === 'complete') {
      // Gentle ascending victory chord
      const chord = [261.63, 329.63, 392.0, 523.25];
      chord.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone({
            frequency: freq,
            duration: 0.28,
            waveform: 'sine',
            gainLevel: 0.18,
          });
        }, idx * 70);
      });
    }
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.activeVoices = 0;
    }
  }
}

export const audioEngine = new SortingAudioEngine();
