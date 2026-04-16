// Matter.js physics engine hook
import { useRef, useCallback, useEffect } from 'react';
import Matter from 'matter-js';
import { FRAGMENT_CONFIGS } from '../utils/objectConfigs';

const { Engine, World, Bodies, Body } = Matter;

export function usePhysicsEngine(canvasSize) {
  const engineRef = useRef(null);
  const bodiesRef = useRef(new Map());
  const bodyDataRef = useRef(new Map()); // Store custom data separately
  const fragmentsRef = useRef([]);
  const groundRef = useRef(null);
  const wallsRef = useRef([]);

  // Initialize engine
  useEffect(() => {
    const engine = Engine.create({
      gravity: { x: 0, y: 1 },
    });
    engineRef.current = engine;

    return () => {
      if (engineRef.current) {
        World.clear(engineRef.current.world);
        Engine.clear(engineRef.current);
      }
    };
  }, []);

  // Update ground and walls when canvas size changes
  useEffect(() => {
    if (!engineRef.current || !canvasSize.width || !canvasSize.height) return;
    const engine = engineRef.current;

    // Remove old ground/walls
    if (groundRef.current) World.remove(engine.world, groundRef.current);
    wallsRef.current.forEach(w => World.remove(engine.world, w));

    // Create ground — slightly into the canvas so objects rest visibly
    const ground = Bodies.rectangle(
      canvasSize.width / 2,
      canvasSize.height + 10,
      canvasSize.width * 2,
      60,
      { isStatic: true, friction: 0.8 }
    );
    groundRef.current = ground;

    // Create walls
    const leftWall = Bodies.rectangle(-25, canvasSize.height / 2, 50, canvasSize.height * 2, { isStatic: true });
    const rightWall = Bodies.rectangle(canvasSize.width + 25, canvasSize.height / 2, 50, canvasSize.height * 2, { isStatic: true });
    wallsRef.current = [leftWall, rightWall];

    World.add(engine.world, [ground, leftWall, rightWall]);
  }, [canvasSize]);

  // Add a breakable object body
  const addBody = useCallback((id, x, y, width, height, options = {}) => {
    if (!engineRef.current) return null;
    const body = Bodies.rectangle(x, y, width, height, {
      restitution: options.restitution || 0.3,
      friction: 0.4,
      frictionAir: 0.01,
      label: id,
    });
    Body.setMass(body, options.mass || 1);
    World.add(engineRef.current.world, body);
    bodiesRef.current.set(id, body);
    // Store custom data separately to avoid Matter.js overwriting
    bodyDataRef.current.set(id, {
      color: options.color,
      borderColor: options.borderColor,
      width,
      height,
      label: options.label,
      fragmentType: options.fragmentType,
      smashSound: options.smashSound,
      isBonus: options.isBonus,
    });
    return body;
  }, []);

  // Remove a body
  const removeBody = useCallback((id) => {
    if (!engineRef.current) return;
    const body = bodiesRef.current.get(id);
    if (body) {
      World.remove(engineRef.current.world, body);
      bodiesRef.current.delete(id);
      bodyDataRef.current.delete(id);
    }
  }, []);

  // Create fragment bodies from a smash
  const createFragments = useCallback((x, y, fragmentType, physicsScale = 1.0) => {
    if (!engineRef.current) return [];
    const config = FRAGMENT_CONFIGS[fragmentType] || FRAGMENT_CONFIGS.ceramic;
    const count = config.count.min + Math.floor(Math.random() * (config.count.max - config.count.min));
    const newFragments = [];

    for (let i = 0; i < count; i++) {
      const size = config.sizeRange.min + Math.random() * (config.sizeRange.max - config.sizeRange.min);
      const fragment = Bodies.rectangle(
        x + (Math.random() - 0.5) * 20,
        y + (Math.random() - 0.5) * 20,
        size,
        size * (config.shape === 'rectangle' ? 1.5 : 0.8),
        {
          restitution: config.restitution,
          friction: config.friction,
          frictionAir: 0.005,
          angle: Math.random() * Math.PI * 2,
          label: `fragment_${Date.now()}_${i}`,
        }
      );
      Body.setMass(fragment, 0.05 + Math.random() * 0.1);

      // Apply outward impulse
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.8;
      const force = (0.005 + Math.random() * 0.012) * physicsScale;
      const speedMultiplier = config.driftSpeed === 'slow' ? 0.6 : config.driftSpeed === 'fast' ? 1.4 : 1.0;
      Body.applyForce(fragment, fragment.position, {
        x: Math.cos(angle) * force * speedMultiplier,
        y: Math.sin(angle) * force * speedMultiplier - 0.005,
      });
      Body.setAngularVelocity(fragment, (Math.random() - 0.5) * 0.3);

      World.add(engineRef.current.world, fragment);

      newFragments.push({
        body: fragment,
        color: config.colors[Math.floor(Math.random() * config.colors.length)],
        size,
        shape: config.shape,
        createdAt: Date.now(),
        fadeTime: config.fadeTime,
        opacity: 1,
      });
    }

    fragmentsRef.current.push(...newFragments);
    return newFragments;
  }, []);

  // Step the engine and update fragments
  const step = useCallback((delta) => {
    if (!engineRef.current) return;
    // Clamp delta to avoid physics explosions
    const clampedDelta = Math.min(delta, 33);
    Engine.update(engineRef.current, clampedDelta);

    // Update fragment opacity and remove expired ones
    const now = Date.now();
    fragmentsRef.current = fragmentsRef.current.filter(f => {
      const elapsed = now - f.createdAt;
      f.opacity = Math.max(0, 1 - elapsed / f.fadeTime);
      if (f.opacity <= 0) {
        try { World.remove(engineRef.current.world, f.body); } catch(e) {}
        return false;
      }
      return true;
    });
  }, []);

  // Get all current bodies for rendering
  const getBodies = useCallback(() => {
    return bodiesRef.current;
  }, []);

  // Get body data
  const getBodyData = useCallback((id) => {
    return bodyDataRef.current.get(id);
  }, []);

  // Get all body data
  const getAllBodyData = useCallback(() => {
    return bodyDataRef.current;
  }, []);

  // Get fragments for rendering
  const getFragments = useCallback(() => {
    return fragmentsRef.current;
  }, []);

  // Find body near a point
  const findBodyAtPoint = useCallback((x, y, threshold = 40) => {
    let closest = null;
    let closestDist = Infinity;

    bodiesRef.current.forEach((body, id) => {
      const data = bodyDataRef.current.get(id);
      const dx = body.position.x - x;
      const dy = body.position.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const halfW = (data?.width || 60) / 2;
      const halfH = (data?.height || 60) / 2;
      const maxDist = Math.max(halfW, halfH) + threshold;
      if (dist < maxDist && dist < closestDist) {
        closest = { id, body, data };
        closestDist = dist;
      }
    });

    return closest;
  }, []);

  // Shake all bodies slightly
  const shakeAllBodies = useCallback((intensity = 0.002) => {
    bodiesRef.current.forEach((body) => {
      Body.applyForce(body, body.position, {
        x: (Math.random() - 0.5) * intensity,
        y: (Math.random() - 0.5) * intensity * 0.5,
      });
    });
  }, []);

  // Sweep all fragments off screen
  const sweepFragments = useCallback(() => {
    fragmentsRef.current.forEach(f => {
      Body.applyForce(f.body, f.body.position, {
        x: (Math.random() - 0.5) * 0.05,
        y: -0.03,
      });
    });
  }, []);

  // Clear everything
  const clearAll = useCallback(() => {
    if (!engineRef.current) return;
    bodiesRef.current.forEach((body) => {
      try { World.remove(engineRef.current.world, body); } catch(e) {}
    });
    bodiesRef.current.clear();
    bodyDataRef.current.clear();
    fragmentsRef.current.forEach(f => {
      try { World.remove(engineRef.current.world, f.body); } catch(e) {}
    });
    fragmentsRef.current = [];
  }, []);

  return {
    engineRef,
    addBody,
    removeBody,
    createFragments,
    step,
    getBodies,
    getBodyData,
    getAllBodyData,
    getFragments,
    findBodyAtPoint,
    shakeAllBodies,
    sweepFragments,
    clearAll,
  };
}
