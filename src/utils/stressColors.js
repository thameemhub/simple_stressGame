// Color interpolation helpers for stress level visualization

export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  } : { r: 0, g: 0, b: 0 };
}

export function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

export function lerpColor(hex1, hex2, t) {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  return rgbToHex(
    c1.r + (c2.r - c1.r) * t,
    c1.g + (c2.g - c1.g) * t,
    c1.b + (c2.b - c1.b) * t,
  );
}

// Interpolate stress bar color: #ff4444 (100) → #7c6bff (0)
export function getStressBarColor(stressLevel) {
  return lerpColor('#7c6bff', '#ff4444', stressLevel / 100);
}

// Background color based on stress level
export function getBackgroundColor(stressLevel) {
  if (stressLevel > 50) return '#0a0a0a';
  if (stressLevel > 30) {
    const t = (50 - stressLevel) / 20; // 0→1 as stress goes 50→30
    return lerpColor('#0a0a0a', '#1a1528', t);
  }
  if (stressLevel > 10) {
    const t = (30 - stressLevel) / 20;
    return lerpColor('#1a1528', '#e8e0ff', t);
  }
  const t = (10 - stressLevel) / 10;
  return lerpColor('#e8e0ff', '#faf8ff', t);
}

// Particle config based on stress level
export function getParticleConfig(stressLevel) {
  if (stressLevel > 50) {
    return {
      count: 60,
      colors: ['#ff4444', '#ff6633', '#cc3322', '#ff5522'],
      speed: 0.8,
      opacity: 0.5,
      size: { min: 1, max: 3 },
    };
  }
  if (stressLevel > 30) {
    return {
      count: 30,
      colors: ['#cc7766', '#bb8877', '#aa7766', '#dd9988'],
      speed: 0.5,
      opacity: 0.3,
      size: { min: 1, max: 2.5 },
    };
  }
  if (stressLevel > 10) {
    return {
      count: 15,
      colors: ['#b8a8e8', '#c4b8f0', '#d0c4f8'],
      speed: 0.3,
      opacity: 0.2,
      size: { min: 1, max: 2 },
    };
  }
  return {
    count: 25,
    colors: ['#ffffff', '#f0eeff', '#e8e0ff', '#fff8f0'],
    speed: 0.15,
    opacity: 0.4,
    size: { min: 1.5, max: 3 },
    direction: 'up',
  };
}

// Glow color for canvas edge glow effect
export function getGlowConfig(stressLevel) {
  if (stressLevel > 30) return null;
  const intensity = Math.max(0, (30 - stressLevel) / 30);
  return {
    color: `rgba(180, 160, 240, ${intensity * 0.4})`,
    size: 80 + intensity * 120,
  };
}
