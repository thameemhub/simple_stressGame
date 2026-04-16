// Howler.js audio management hook
import { useRef, useCallback, useState, useEffect } from 'react';
import { Howl, Howler } from 'howler';

const SOUND_URLS = {
  smash_glass: '/sounds/smash_glass.mp3',
  smash_wood: '/sounds/smash_wood.mp3',
  smash_metal: '/sounds/smash_metal.mp3',
  ambient_tense: '/sounds/ambient_tense.mp3',
  ambient_calm: '/sounds/ambient_calm.mp3',
};

export function useAudio() {
  const soundsRef = useRef({});
  const ambientTenseRef = useRef(null);
  const ambientCalmRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const lastClickTimesRef = useRef([]);
  const fadeIntervalRef = useRef(null);

  // Initialize sounds
  useEffect(() => {
    // Smash sounds
    soundsRef.current.glass = new Howl({
      src: [SOUND_URLS.smash_glass],
      volume: 0.7,
      preload: true,
    });
    soundsRef.current.wood = new Howl({
      src: [SOUND_URLS.smash_wood],
      volume: 0.7,
      preload: true,
    });
    soundsRef.current.metal = new Howl({
      src: [SOUND_URLS.smash_metal],
      volume: 0.7,
      preload: true,
    });

    // Ambient tracks
    ambientTenseRef.current = new Howl({
      src: [SOUND_URLS.ambient_tense],
      volume: 0.4,
      loop: true,
      preload: true,
    });
    ambientCalmRef.current = new Howl({
      src: [SOUND_URLS.ambient_calm],
      volume: 0,
      loop: true,
      preload: true,
    });

    return () => {
      Object.values(soundsRef.current).forEach(s => s.unload());
      ambientTenseRef.current?.unload();
      ambientCalmRef.current?.unload();
    };
  }, []);

  // Start ambient music
  const startAmbient = useCallback(() => {
    try {
      ambientTenseRef.current?.play();
      ambientCalmRef.current?.play();
    } catch (e) {
      // Audio files may not exist yet (placeholders)
    }
  }, []);

  // Update ambient based on stress level
  const updateAmbient = useCallback((stressLevel, musicRate = 1.0) => {
    const tense = ambientTenseRef.current;
    const calm = ambientCalmRef.current;
    if (!tense || !calm) return;

    try {
      if (stressLevel > 40) {
        tense.volume(0.4);
        calm.volume(0);
        tense.rate(musicRate);
      } else if (stressLevel > 20) {
        // Crossfade zone
        const t = (40 - stressLevel) / 20; // 0→1 as stress 40→20
        tense.volume(0.4 * (1 - t));
        calm.volume(0.3 * t);
        tense.rate(musicRate * (1 - t * 0.15));
        calm.rate(1.0);
      } else {
        tense.volume(0);
        calm.volume(0.3);
        calm.rate(0.85);
      }
    } catch (e) {
      // Placeholder files
    }
  }, []);

  // Play smash sound
  const playSmash = useCallback((type) => {
    const now = Date.now();
    lastClickTimesRef.current.push(now);
    // Keep last 10 clicks
    lastClickTimesRef.current = lastClickTimesRef.current.filter(t => now - t < 3000);

    // Calculate volume from click speed
    const clickSpeed = lastClickTimesRef.current.length;
    const volume = Math.min(1.0, 0.4 + clickSpeed * 0.08);

    // Random pitch variation
    const rate = 0.9 + Math.random() * 0.2;

    const soundKey = type === 'glass' ? 'glass' :
                     type === 'wood' ? 'wood' :
                     type === 'metal' ? 'metal' : 'glass';

    const sound = soundsRef.current[soundKey];
    if (sound) {
      try {
        const id = sound.play();
        sound.volume(volume, id);
        sound.rate(rate, id);
      } catch (e) {
        // Placeholder files
      }
    }
  }, []);

  // Toggle mute
  const toggleMute = useCallback(() => {
    setMuted(prev => {
      const newMuted = !prev;
      Howler.mute(newMuted);
      return newMuted;
    });
  }, []);

  // Stop all audio
  const stopAll = useCallback(() => {
    ambientTenseRef.current?.stop();
    ambientCalmRef.current?.stop();
  }, []);

  return {
    muted,
    toggleMute,
    playSmash,
    updateAmbient,
    startAmbient,
    stopAll,
  };
}
