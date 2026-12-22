import { useCallback, useEffect, useState } from 'react';
import { audioEngine } from '../utils/audioEngine.js';

export function useAudio() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [concertMode, setConcertMode] = useState(true);
  const [soundProfile, setSoundProfile] = useState('synth');

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        // Initialize AudioContext strictly inside user gesture
        audioEngine.ensureContext();
        audioEngine.setVolume(volume);
      }
      return next;
    });
  }, [volume]);

  const playStep = useCallback(
    (step, array, durationMs = 90) => {
      if (!soundEnabled) return;
      audioEngine.playStepSound(step, array, {
        profileId: soundProfile,
        concertMode,
        durationMs,
      });
    },
    [soundEnabled, soundProfile, concertMode]
  );

  const previewTone = useCallback(() => {
    audioEngine.ensureContext();
    audioEngine.setVolume(volume);
    audioEngine.playTone({ frequency: 440, duration: 0.14, waveform: 'triangle', gainLevel: 0.2 });
  }, [volume]);

  return {
    soundEnabled,
    setSoundEnabled,
    toggleSound,
    volume,
    setVolume,
    concertMode,
    setConcertMode,
    soundProfile,
    setSoundProfile,
    playStep,
    previewTone,
  };
}
