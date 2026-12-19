/**
 * AIRSPACE STANDOFF: Radar Visual FX (Particles, Tracers, Shockwaves & Combat Text)
 */

class RadarEffectsSystem {
  constructor(camera) {
    this.cam = camera;
    this.particles = [];
    this.floatingTexts = [];
    this.shockwaves = [];
    this.tracers = [];
  }

  spawnExplosionFX(kmX, kmY, isLarge) {
    var count = isLarge ? 28 : 16;
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var spd = (Math.random() * 26 + 12) * (isLarge ? 1.6 : 1.0);
      this.particles.push({
        x: kmX, y: kmY,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.65, maxLife: 0.65,
        color: i % 2 === 0 ? '#f59e0b' : '#f43f5e'
      });
    }
  }

  spawnShockwave(kmX, kmY, color, maxRadiusPx) {
    this.shockwaves.push({
      kmX: kmX, kmY: kmY,
      radius: 4,
      maxRadius: maxRadiusPx || 35,
      color: color || '#38bdf8',
      alpha: 1.0
    });
  }

  spawnGunTracer(fromKmX, fromKmY, toKmX, toKmY, color) {
    this.tracers.push({
      fromX: fromKmX, fromY: fromKmY,
      toX: toKmX, toY: toKmY,
      life: 0.22, maxLife: 0.22,
      color: color || '#fbbf24'
    });
  }

  spawnCombatText(kmX, kmY, text, color) {
    this.floatingTexts.push({
      x: kmX, y: kmY,
      text: text,
      color: color || '#10b981',
      life: 1.4, maxLife: 1.4
    });
  }

  hasActive() {
    return (this.particles.length > 0 || this.floatingTexts.length > 0 || this.shockwaves.length > 0 || this.tracers.length > 0);
  }

  draw(ctx, dt, textCache = null) {
    const cam = this.cam;
    const tracers = this.tracers;
    if (tracers.length > 0) {
      ctx.lineWidth = 1.8;
      for (let i = tracers.length - 1; i >= 0; i--) {
        const tr = tracers[i];
        tr.life -= dt;
        if (tr.life <= 0) {
          const last = tracers.length - 1;
          tracers[i] = tracers[last];
          tracers.pop();
          continue;
        }
        ctx.strokeStyle = tr.color || '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(cam.toScreenX(tr.fromX), cam.toScreenY(tr.fromY));
        ctx.lineTo(cam.toScreenX(tr.toX), cam.toScreenY(tr.toY));
        ctx.stroke();
      }
    }

    const shockwaves = this.shockwaves;
    if (shockwaves.length > 0) {
      const zScale = Math.min(cam.zoom, 1.5);
      ctx.lineWidth = 2.0;
      for (let j = shockwaves.length - 1; j >= 0; j--) {
        const sw = shockwaves[j];
        sw.radius += 90 * dt * zScale;
        sw.alpha -= 1.8 * dt;
        if (sw.alpha <= 0 || sw.radius >= sw.maxRadius * zScale) {
          const last = shockwaves.length - 1;
          shockwaves[j] = shockwaves[last];
          shockwaves.pop();
          continue;
        }
        ctx.beginPath();
        ctx.arc(cam.toScreenX(sw.kmX), cam.toScreenY(sw.kmY), sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.stroke();
      }
      ctx.globalAlpha = 1.0;
    }

    const particles = this.particles;
    if (particles.length > 0) {
      let lastColor = '';
      for (let k = particles.length - 1; k >= 0; k--) {
        const p = particles[k];
        p.life -= dt;
        if (p.life <= 0) {
          const last = particles.length - 1;
          particles[k] = particles[last];
          particles.pop();
          continue;
        }
        p.x += p.vx * dt * 0.15;
        p.y += p.vy * dt * 0.15;
        if (p.color !== lastColor) {
          lastColor = p.color;
          ctx.fillStyle = p.color;
        }
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillRect(cam.toScreenX(p.x), cam.toScreenY(p.y), 2.5, 2.5);
      }
      ctx.globalAlpha = 1.0;
    }

    const floatingTexts = this.floatingTexts;
    if (floatingTexts.length > 0) {
      const font = '700 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.lineJoin = 'round';
      for (let m = floatingTexts.length - 1; m >= 0; m--) {
        const ft = floatingTexts[m];
        ft.life -= dt;
        if (ft.life <= 0) {
          const last = floatingTexts.length - 1;
          floatingTexts[m] = floatingTexts[last];
          floatingTexts.pop();
          continue;
        }
        ft.y -= 2.0 * dt;
        const fx = cam.toScreenX(ft.x);
        const fy = cam.toScreenY(ft.y);
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        if (textCache) {
          textCache.drawOutlinedText(ctx, ft.text, fx, fy, font, ft.color, 'rgba(0, 0, 0, 0.85)', 2.6);
        } else {
          ctx.font = font;
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.lineWidth = 2.6;
          ctx.strokeText(ft.text, fx, fy);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, fx, fy);
        }
      }
      ctx.globalAlpha = 1.0;
    }
  }
}

window.RadarEffectsSystem = RadarEffectsSystem;