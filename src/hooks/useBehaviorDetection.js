// Mouse behavior stress detection hook
import { useRef, useCallback, useEffect, useState } from 'react';

export function useBehaviorDetection(isActive) {
  const [behaviorScore, setBehaviorScore] = useState(50);
  const mousePositions = useRef([]);
  const clickTimestamps = useRef([]);
  const lastInteraction = useRef(Date.now());
  const samplesRef = useRef([]);
  const dataRef = useRef({ velocity: 0, clickRate: 0, idleTime: 0 });
  const intervalRef = useRef(null);
  const adjustIntervalRef = useRef(null);
  const showBreathPromptRef = useRef(false);
  const [showBreathPrompt, setShowBreathPrompt] = useState(false);

  // Track mouse movement
  const handleMouseMove = useCallback((e) => {
    mousePositions.current.push({
      x: e.clientX,
      y: e.clientY,
      time: Date.now(),
    });
    lastInteraction.current = Date.now();
    // Keep last 20 positions
    if (mousePositions.current.length > 20) {
      mousePositions.current = mousePositions.current.slice(-20);
    }
  }, []);

  // Track clicks
  const registerClick = useCallback(() => {
    const now = Date.now();
    clickTimestamps.current.push(now);
    lastInteraction.current = now;
    // Keep last 5 seconds
    clickTimestamps.current = clickTimestamps.current.filter(t => now - t < 5000);
  }, []);

  // Track touch
  const handleTouchStart = useCallback((e) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      mousePositions.current.push({
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
      });
      lastInteraction.current = Date.now();
    }
  }, []);

  // Sample every 500ms
  useEffect(() => {
    if (!isActive) return;

    intervalRef.current = setInterval(() => {
      const now = Date.now();

      // Calculate velocity
      const positions = mousePositions.current;
      let velocity = 0;
      if (positions.length >= 2) {
        const recent = positions.slice(-5);
        for (let i = 1; i < recent.length; i++) {
          const dx = recent[i].x - recent[i - 1].x;
          const dy = recent[i].y - recent[i - 1].y;
          const dt = (recent[i].time - recent[i - 1].time) / 1000;
          if (dt > 0) {
            velocity += Math.sqrt(dx * dx + dy * dy) / dt;
          }
        }
        velocity /= recent.length - 1;
      }

      // Calculate click rate
      const recentClicks = clickTimestamps.current.filter(t => now - t < 5000);
      const clickRate = recentClicks.length / 5;

      // Calculate idle time
      const idleTime = now - lastInteraction.current;

      // Compute stress signal
      let signal = 0;
      if (velocity > 800) signal += 20;
      else if (velocity > 400) signal += 10;
      else if (velocity < 200) signal -= 10;

      if (clickRate > 3) signal += 15;
      else if (clickRate < 0.5) signal -= 10;

      if (idleTime > 3000) signal -= 15;

      // Add sample
      samplesRef.current.push(signal);
      if (samplesRef.current.length > 10) {
        samplesRef.current = samplesRef.current.slice(-10);
      }

      // Rolling average
      const avg = samplesRef.current.reduce((a, b) => a + b, 0) / samplesRef.current.length;
      const score = Math.max(0, Math.min(100, 50 + avg));
      setBehaviorScore(Math.round(score));

      dataRef.current = {
        velocity: Math.round(velocity),
        clickRate: clickRate.toFixed(1),
        idleTime: Math.round(idleTime / 1000),
      };

      // Breath prompt logic
      if (score < 20 && idleTime > 5000) {
        showBreathPromptRef.current = true;
        setShowBreathPrompt(true);
      } else {
        showBreathPromptRef.current = false;
        setShowBreathPrompt(false);
      }
    }, 500);

    return () => {
      clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const getBehaviorData = useCallback(() => {
    return {
      ...dataRef.current,
      score: behaviorScore,
    };
  }, [behaviorScore]);

  return {
    behaviorScore,
    showBreathPrompt,
    handleMouseMove,
    handleTouchStart,
    registerClick,
    getBehaviorData,
  };
}
