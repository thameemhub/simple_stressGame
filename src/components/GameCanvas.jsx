import React, { useRef, useEffect, useCallback, useState } from 'react';
import { usePhysicsEngine } from '../hooks/usePhysicsEngine';
import { useGameLoop } from '../hooks/useGameLoop';
import { useAudio } from '../hooks/useAudio';
import { useBehaviorDetection } from '../hooks/useBehaviorDetection';
import { ParticleSystem } from '../utils/particleSystem';
import { getObjectsForEmotion, EMOTION_PRESETS, FRAGMENT_CONFIGS } from '../utils/objectConfigs';
import { getBackgroundColor, getParticleConfig, getGlowConfig } from '../utils/stressColors';
import StressBar from './StressBar';
import MuteButton from './MuteButton';
import BreathingGuide from './BreathingGuide';
import DebugPanel from './DebugPanel';

const RESPAWN_DELAY_DEFAULT = 1500;

export default function GameCanvas({ emotion, stressLevel, setStressLevel, onSessionEnd, sessionDataRef }) {
  const canvasRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const particleSystemRef = useRef(new ParticleSystem());
  const objectsRef = useRef([]);
  const activeObjectsRef = useRef(new Set());
  const respawnTimerRef = useRef(null);
  const shakeRef = useRef({ x: 0, y: 0, duration: 0, startTime: 0 });
  const [debugVisible, setDebugVisible] = useState(false);
  const [showCalmPhase, setShowCalmPhase] = useState(false);
  const [showBreathingGuide, setShowBreathingGuide] = useState(false);
  const stressRef = useRef(stressLevel);
  const feedbackIndexRef = useRef(0);
  const startTimeRef = useRef(Date.now());

  // Focus mode state
  const [focusScore, setFocusScore] = useState(0);
  const [focusTimer, setFocusTimer] = useState(null);
  const focusScoreRef = useRef(0);
  const focusTimerRef = useRef(null);

  const preset = EMOTION_PRESETS[emotion] || EMOTION_PRESETS.frustrated;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  const physics = usePhysicsEngine(canvasSize);
  const audio = useAudio();
  const behavior = useBehaviorDetection(true);

  // Keep stress ref in sync
  useEffect(() => {
    stressRef.current = stressLevel;
  }, [stressLevel]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      setCanvasSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Prevent default touch behaviors
  useEffect(() => {
    const prevent = (e) => e.preventDefault();
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';
    document.addEventListener('touchmove', prevent, { passive: false });
    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
      document.removeEventListener('touchmove', prevent);
    };
  }, []);

  // Debug panel toggle
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'd' || e.key === 'D') {
        setDebugVisible(v => !v);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Initialize objects
  const spawnObjects = useCallback(() => {
    const objects = getObjectsForEmotion(emotion);
    const groundY = canvasSize.height - 20;
    const spacing = canvasSize.width / (objects.length + 1);
    const scale = Math.min(1, canvasSize.width / 800);

    objectsRef.current = objects;
    activeObjectsRef.current = new Set(objects.map(o => o.id));

    objects.forEach((obj, i) => {
      const x = spacing * (i + 1);
      const w = obj.width * scale;
      const h = obj.height * scale;
      const y = groundY - h / 2 - 5;
      physics.addBody(obj.id, x, y, w, h, {
        mass: obj.mass,
        restitution: obj.restitution,
        color: obj.color,
        borderColor: obj.borderColor,
        label: obj.label,
        fragmentType: obj.fragmentType,
        smashSound: obj.smashSound,
      });
    });
  }, [emotion, canvasSize, physics]);

  // Spawn bonus objects (behavior detection)
  const spawnBonusObjects = useCallback(() => {
    const groundY = canvasSize.height - 20;
    const scale = Math.min(1, canvasSize.width / 800);
    for (let i = 0; i < 2; i++) {
      const x = 100 + Math.random() * (canvasSize.width - 200);
      const w = 50 * scale;
      const h = 50 * scale;
      const y = groundY - h / 2 - 5;
      const id = `bonus_${Date.now()}_${i}`;
      objectsRef.current.push({
        id, width: w, height: h, color: '#ffdd44', borderColor: '#ccaa22',
        mass: 0.5, restitution: 0.4, fragmentType: 'glass', smashSound: 'glass',
        label: 'BONUS', isBonus: true,
      });
      activeObjectsRef.current.add(id);
      physics.addBody(id, x, y, w, h, {
        mass: 0.5, restitution: 0.4, color: '#ffdd44', borderColor: '#ccaa22',
        label: 'BONUS', fragmentType: 'glass', smashSound: 'glass', isBonus: true,
      });
    }
  }, [canvasSize, physics]);

  // Handle session end
  const handleSessionEnd = useCallback(() => {
    const data = sessionDataRef.current || {};
    data.timeToCalmMs = Date.now() - startTimeRef.current;
    data.calmReached = stressRef.current <= 0;
    data.peakStress = preset.startingStress;
    data.score = emotion === 'focus' ? focusScoreRef.current : null;

    // Save to localStorage
    try {
      const history = JSON.parse(localStorage.getItem('stress_smash_sessions') || '[]');
      history.push({
        peakStress: data.peakStress,
        timeToCalmMs: data.timeToCalmMs,
        objectsSmashed: data.objectsSmashed,
        emotion,
        date: new Date().toISOString(),
      });
      localStorage.setItem('stress_smash_sessions', JSON.stringify(history.slice(-5)));
    } catch (e) { /* ignore */ }

    audio.stopAll();
    onSessionEnd(data);
  }, [onSessionEnd, sessionDataRef, preset, emotion, audio]);

  // Initial spawn + start audio
  useEffect(() => {
    spawnObjects();
    audio.startAmbient();
    startTimeRef.current = Date.now();

    // Focus mode timer
    if (emotion === 'focus' && preset.timerDuration) {
      const endTime = Date.now() + preset.timerDuration * 1000;
      focusTimerRef.current = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        setFocusTimer(remaining);
        if (remaining <= 0) {
          clearInterval(focusTimerRef.current);
          handleSessionEnd();
        }
      }, 100);
    }

    return () => {
      physics.clearAll();
      audio.stopAll();
      clearInterval(focusTimerRef.current);
    };
  }, []);

  // Update ambient audio with stress
  useEffect(() => {
    audio.updateAmbient(stressLevel, preset.musicRate);
  }, [stressLevel]);

  // Initialize ambient particles
  useEffect(() => {
    const config = getParticleConfig(stressLevel);
    particleSystemRef.current.initAmbient(canvasSize.width, canvasSize.height, config);
  }, [Math.floor(stressLevel / 10), canvasSize]);

  // Periodic object shake at high stress
  useEffect(() => {
    if (stressLevel <= 50) return;
    const interval = setInterval(() => {
      physics.shakeAllBodies(0.003 * preset.physicsScale);
    }, 3000);
    return () => clearInterval(interval);
  }, [stressLevel > 50]);

  // Behavior-based adjustments every 3s
  useEffect(() => {
    const interval = setInterval(() => {
      const score = behavior.behaviorScore;
      if (score > 70) {
        spawnBonusObjects();
      }
      if (score < 40 && stressRef.current < 35) {
        setStressLevel(prev => Math.max(0, prev - 2));
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Calm phase trigger
  useEffect(() => {
    if (stressLevel <= 0 && !showCalmPhase && emotion !== 'focus') {
      setShowCalmPhase(true);
      physics.sweepFragments();
      setTimeout(() => {
        setShowBreathingGuide(true);
      }, 2000);
    }
  }, [stressLevel, showCalmPhase, emotion]);

  // Smash function
  const smash = useCallback((objectId, bodyData) => {
    const bodies = physics.getBodies();
    const body = bodies.get(objectId);
    if (!body) return;

    const x = body.position.x;
    const y = body.position.y;
    const config = bodyData || physics.getBodyData(objectId) || {};

    // Remove body
    physics.removeBody(objectId);
    activeObjectsRef.current.delete(objectId);

    // Spawn fragments
    physics.createFragments(x, y, config.fragmentType || 'ceramic', preset.physicsScale);

    // Particle burst
    const fragConfig = FRAGMENT_CONFIGS[config.fragmentType || 'ceramic'];
    particleSystemRef.current.spawnBurst(x, y, fragConfig.colors, 20, reducedMotion);
    particleSystemRef.current.spawnRipple(x, y);

    // Floating text
    const messages = preset.feedbackMessages;
    if (messages.length > 0) {
      const msg = messages[feedbackIndexRef.current % messages.length];
      particleSystemRef.current.spawnFloatingText(x, y - 30, `+Release  ${msg}`, '#ffffff');
      feedbackIndexRef.current++;
    } else {
      particleSystemRef.current.spawnFloatingText(x, y - 30, '+Release', '#ffffff');
    }

    // Sound
    audio.playSmash(config.smashSound || 'glass');
    behavior.registerClick();

    // Screen shake
    if (!reducedMotion && preset.screenShake) {
      shakeRef.current = {
        duration: preset.screenShake.duration,
        intensity: preset.screenShake.intensity,
        startTime: Date.now(),
      };
    }

    // Combo check
    const combo = particleSystemRef.current.registerSmash(Date.now());
    if (combo >= 3) {
      particleSystemRef.current.spawnComboText(x, y - 60, combo);
      setStressLevel(prev => Math.max(0, prev - 5));
    }

    // Decrease stress
    setStressLevel(prev => Math.max(0, prev - preset.stressDecrement));

    // Track stats
    if (sessionDataRef.current) {
      sessionDataRef.current.objectsSmashed++;
    }

    // Focus mode score
    if (emotion === 'focus') {
      focusScoreRef.current++;
      setFocusScore(focusScoreRef.current);
    }

    // Respawn check
    if (activeObjectsRef.current.size === 0 && stressRef.current > 10) {
      clearTimeout(respawnTimerRef.current);
      respawnTimerRef.current = setTimeout(() => {
        physics.clearAll();
        spawnObjects();
      }, preset.respawnDelay || RESPAWN_DELAY_DEFAULT);
    }
  }, [physics, preset, audio, behavior, setStressLevel, reducedMotion, emotion, spawnObjects, sessionDataRef]);

  // Handle click/tap
  const handleInteraction = useCallback((clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left);
    const y = (clientY - rect.top);

    const found = physics.findBodyAtPoint(x, y, 40);
    if (found) {
      smash(found.id, found.data);
    }
  }, [physics, smash]);

  const handleClick = useCallback((e) => {
    handleInteraction(e.clientX, e.clientY);
  }, [handleInteraction]);

  const handleTouch = useCallback((e) => {
    e.preventDefault();
    if (e.touches.length > 0) {
      handleInteraction(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, [handleInteraction]);

  // Breathing guide completion
  const handleBreathingComplete = useCallback(() => {
    setTimeout(() => handleSessionEnd(), 1500);
  }, [handleSessionEnd]);

  // Render loop
  const renderFrame = useCallback((deltaTime) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvasSize.width;
    const h = canvasSize.height;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);

    // Step physics
    physics.step(deltaTime);

    // Screen shake
    let sx = 0, sy = 0;
    if (shakeRef.current.duration > 0) {
      const elapsed = Date.now() - shakeRef.current.startTime;
      if (elapsed < shakeRef.current.duration) {
        const intensity = shakeRef.current.intensity * (1 - elapsed / shakeRef.current.duration);
        sx = (Math.random() - 0.5) * intensity * 2;
        sy = (Math.random() - 0.5) * intensity * 2;
      } else {
        shakeRef.current.duration = 0;
      }
    }

    ctx.save();
    ctx.translate(sx, sy);

    // Background
    const bg = getBackgroundColor(stressRef.current);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Edge glow
    const glow = getGlowConfig(stressRef.current);
    if (glow) {
      const dirs = [
        { x1: 0, y1: 0, x2: 0, y2: glow.size, rx: 0, ry: 0, rw: w, rh: glow.size },
        { x1: 0, y1: h, x2: 0, y2: h - glow.size, rx: 0, ry: h - glow.size, rw: w, rh: glow.size },
        { x1: 0, y1: 0, x2: glow.size, y2: 0, rx: 0, ry: 0, rw: glow.size, rh: h },
        { x1: w, y1: 0, x2: w - glow.size, y2: 0, rx: w - glow.size, ry: 0, rw: glow.size, rh: h },
      ];
      dirs.forEach(d => {
        const grad = ctx.createLinearGradient(d.x1, d.y1, d.x2, d.y2);
        grad.addColorStop(0, glow.color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(d.rx, d.ry, d.rw, d.rh);
      });
    }

    // Update and render ambient particles
    particleSystemRef.current.update(w, h);
    particleSystemRef.current.render(ctx);

    // Render breakable objects
    const bodies = physics.getBodies();
    const allData = physics.getAllBodyData();
    bodies.forEach((body, id) => {
      const data = allData.get(id);
      if (!data) return;
      const bw = data.width;
      const bh = data.height;

      ctx.save();
      ctx.translate(body.position.x, body.position.y);
      ctx.rotate(body.angle);

      // Shadow
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;

      // Fill
      ctx.fillStyle = data.color || '#888';
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);

      // Border
      ctx.strokeStyle = data.borderColor || '#666';
      ctx.lineWidth = 2;
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);

      // Label
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.fillStyle = stressRef.current > 50 ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)';
      ctx.font = `${Math.max(9, Math.min(12, bw / 7))}px "Inter", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(data.label || '', 0, 0);

      // Bonus badge
      if (data.isBonus) {
        ctx.fillStyle = '#ff6600';
        ctx.font = 'bold 10px "Inter", sans-serif';
        ctx.fillText('BONUS', 0, -bh / 2 - 8);
      }

      ctx.restore();
    });

    // Render fragments
    const fragments = physics.getFragments();
    fragments.forEach(f => {
      ctx.save();
      ctx.translate(f.body.position.x, f.body.position.y);
      ctx.rotate(f.body.angle);
      ctx.globalAlpha = f.opacity;
      ctx.fillStyle = f.color;

      if (f.shape === 'triangle') {
        ctx.beginPath();
        ctx.moveTo(0, -f.size / 2);
        ctx.lineTo(-f.size / 2, f.size / 2);
        ctx.lineTo(f.size / 2, f.size / 2);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(-f.size / 2, -f.size / 2, f.size, f.size * (f.shape === 'rectangle' ? 1.5 : 1));
      }

      ctx.restore();
    });

    // Ground line
    ctx.fillStyle = stressRef.current > 30 ? 'rgba(255,255,255,0.05)' : 'rgba(180,160,240,0.08)';
    ctx.fillRect(0, h - 2, w, 2);

    // Breath prompt from behavior detection
    if (behavior.showBreathPrompt && !showCalmPhase) {
      ctx.save();
      ctx.font = '18px "Inter", sans-serif';
      ctx.fillStyle = 'rgba(180, 160, 240, 0.6)';
      ctx.textAlign = 'center';
      ctx.fillText('Take a deep breath...', w / 2, h / 2);
      ctx.restore();
    }

    ctx.restore();

    // Record stress history
    if (sessionDataRef.current) {
      const now = Date.now();
      const history = sessionDataRef.current.stressHistory;
      if (!history.length || now - history[history.length - 1]._time > 1000) {
        history.push({
          time: Math.round((now - startTimeRef.current) / 1000),
          stress: Math.round(stressRef.current),
          _time: now,
        });
      }
    }
  }, [canvasSize, physics, behavior.showBreathPrompt, showCalmPhase, sessionDataRef]);

  useGameLoop(renderFrame, true);

  return (
    <div
      className="game-container"
      onMouseMove={behavior.handleMouseMove}
      onTouchStart={behavior.handleTouchStart}
    >
      <canvas
        ref={canvasRef}
        className="game-canvas"
        onClick={handleClick}
        onTouchStart={handleTouch}
        aria-label="Stress Smash game canvas — click or tap objects to smash them"
        role="application"
      />

      <StressBar stressLevel={stressLevel} />

      <MuteButton muted={audio.muted} onToggle={audio.toggleMute} />

      {emotion === 'focus' && focusTimer !== null && (
        <div className="focus-hud">
          <div className="focus-timer">{focusTimer}s</div>
          <div className="focus-score-hud">Score: {focusScore}</div>
        </div>
      )}

      {showBreathingGuide && (
        <BreathingGuide visible={true} onComplete={handleBreathingComplete} />
      )}

      <DebugPanel
        visible={debugVisible}
        stressLevel={stressLevel}
        onStressChange={setStressLevel}
        behaviorData={behavior.getBehaviorData()}
      />
    </div>
  );
}
