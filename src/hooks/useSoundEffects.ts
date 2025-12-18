import { useCallback, useRef, useState } from 'react';

type SoundType =
  | 'upload'
  | 'analyzing'
  | 'detected'
  | 'emergency'
  | 'normal'
  | 'emergency_alert'
  | 'emergency_tick'
  | 'timer_start';

const SOUND_FREQUENCIES: Record<SoundType, number[]> = {
  upload: [440, 550, 660],
  analyzing: [300, 400, 500, 400, 300],
  detected: [523, 659, 784],
  emergency: [220, 180, 160], // low-frequency pulse
  normal: [440, 330],
  emergency_alert: [700, 820, 700],
  emergency_tick: [520],
  timer_start: [260],
};

const SOUND_DURATIONS: Record<SoundType, number> = {
  upload: 100,
  analyzing: 150,
  detected: 150,
  emergency: 260,
  normal: 150,
  emergency_alert: 220,
  emergency_tick: 80,
  timer_start: 60,
};

export function useSoundEffects() {
  const [isMuted, setIsMuted] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const playTone = useCallback((frequency: number, duration: number, startTime: number, type: OscillatorType = 'sine') => {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gainNode.gain.setValueAtTime(0.3, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration / 1000);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration / 1000);
  }, [getAudioContext]);

  const playSound = useCallback((soundType: SoundType) => {
    if (isMuted) return;

    // Do not play sounds if the document is not visible (tab not active)
    if (typeof document !== "undefined" && document.visibilityState === "hidden") {
      return;
    }

    try {
      const ctx = getAudioContext();
      const frequencies = SOUND_FREQUENCIES[soundType];
      const duration = SOUND_DURATIONS[soundType];
      const oscillatorType: OscillatorType =
        soundType === 'emergency' ? 'sine' : 'sine';

      frequencies.forEach((freq, index) => {
        playTone(freq, duration, ctx.currentTime + (index * duration) / 1000, oscillatorType);
      });
    } catch (error) {
      console.warn('Sound playback failed:', error);
    }
  }, [isMuted, getAudioContext, playTone]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  return { playSound, isMuted, toggleMute };
}
