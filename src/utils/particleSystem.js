// Canvas-based particle effects system

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.ambientParticles = [];
    this.ripples = [];
    this.floatingTexts = [];
    this.comboCount = 0;
    this.lastSmashTime = 0;
    this.comboTexts = [];
  }

  // Spawn burst particles on smash
  spawnBurst(x, y, colors, count = 20, reducedMotion = false) {
    if (reducedMotion) count = 4;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 2 + Math.random() * 5;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0,
        decay: 0.015 + Math.random() * 0.01,
        gravity: 0.05,
      });
    }
  }

  // Spawn a ripple ring effect
  spawnRipple(x, y, color = 'rgba(255,255,255,0.4)') {
    this.ripples.push({
      x,
      y,
      radius: 5,
      maxRadius: 80,
      color,
      life: 1.0,
      decay: 0.025,
    });
  }

  // Spawn floating text
  spawnFloatingText(x, y, text, color = '#ffffff') {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      decay: 0.018,
      vy: -1.5,
    });
  }

  // Track combos
  registerSmash(time) {
    if (time - this.lastSmashTime < 1500) {
      this.comboCount++;
      if (this.comboCount >= 3) {
        return this.comboCount;
      }
    } else {
      this.comboCount = 1;
    }
    this.lastSmashTime = time;
    return 0;
  }

  // Spawn combo text
  spawnComboText(x, y, combo) {
    this.comboTexts.push({
      x,
      y,
      text: `COMBO x${combo}!`,
      life: 1.0,
      decay: 0.012,
      scale: 1.5,
      vy: -2,
    });
  }

  // Initialize ambient particles
  initAmbient(width, height, config) {
    this.ambientParticles = [];
    for (let i = 0; i < config.count; i++) {
      this.ambientParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: config.size.min + Math.random() * (config.size.max - config.size.min),
        color: config.colors[Math.floor(Math.random() * config.colors.length)],
        speed: config.speed * (0.5 + Math.random()),
        opacity: config.opacity * (0.3 + Math.random() * 0.7),
        angle: Math.random() * Math.PI * 2,
        direction: config.direction || 'random',
      });
    }
  }

  // Update all particles
  update(width, height) {
    // Update burst particles
    this.particles = this.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.98;
      p.life -= p.decay;
      return p.life > 0;
    });

    // Update ripples
    this.ripples = this.ripples.filter(r => {
      r.radius += 2.5;
      r.life -= r.decay;
      return r.life > 0;
    });

    // Update floating texts
    this.floatingTexts = this.floatingTexts.filter(t => {
      t.y += t.vy;
      t.life -= t.decay;
      return t.life > 0;
    });

    // Update combo texts
    this.comboTexts = this.comboTexts.filter(t => {
      t.y += t.vy;
      t.life -= t.decay;
      t.scale *= 0.995;
      return t.life > 0;
    });

    // Update ambient particles
    this.ambientParticles.forEach(p => {
      if (p.direction === 'up') {
        p.y -= p.speed;
        p.x += Math.sin(p.angle) * 0.3;
        p.angle += 0.01;
        if (p.y < -10) p.y = height + 10;
      } else {
        p.x += Math.cos(p.angle) * p.speed;
        p.y += Math.sin(p.angle) * p.speed;
        p.angle += (Math.random() - 0.5) * 0.02;
        // Wrap around
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }
    });
  }

  // Render all particles on canvas
  render(ctx) {
    // Ambient particles
    this.ambientParticles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Burst particles
    this.particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Ripples
    this.ripples.forEach(r => {
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = r.life * 0.5;
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Floating texts
    this.floatingTexts.forEach(t => {
      ctx.font = '16px "Inter", sans-serif';
      ctx.fillStyle = t.color;
      ctx.globalAlpha = t.life;
      ctx.textAlign = 'center';
      ctx.fillText(t.text, t.x, t.y);
    });
    ctx.globalAlpha = 1;

    // Combo texts
    this.comboTexts.forEach(t => {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.scale(t.scale, t.scale);
      ctx.font = 'bold 24px "Inter", sans-serif';
      ctx.fillStyle = '#ffdd44';
      ctx.globalAlpha = t.life;
      ctx.textAlign = 'center';
      ctx.shadowColor = '#ff8800';
      ctx.shadowBlur = 12;
      ctx.fillText(t.text, 0, 0);
      ctx.restore();
    });
    ctx.globalAlpha = 1;
  }
}
