/**
 * AIRSPACE STANDOFF: Zero-Allocation Screen-Space Radar Label Placer & Crowd Detector
 * Keeps labels clear of aircraft/missile icons and other labels in dense engagements.
 */

class RadarLabelPlacer {
  static CANDIDATE_OFFSETS_SIDE = [
    { dx: 11, dy: -18, mode: 'tl' },
    { dx: -11, dy: -18, mode: 'tr' },
    { dx: 11, dy: 5, mode: 'tl' },
    { dx: -11, dy: 5, mode: 'tr' },
    { dx: 0, dy: -18, mode: 'bc' },
    { dx: 0, dy: 15, mode: 'tc' },
    { dx: 26, dy: -26, mode: 'tl' },
    { dx: -26, dy: -26, mode: 'tr' },
    { dx: 26, dy: 16, mode: 'tl' },
    { dx: -26, dy: 16, mode: 'tr' },
    { dx: 0, dy: -34, mode: 'bc' },
    { dx: 0, dy: 31, mode: 'tc' },
    { dx: 44, dy: -14, mode: 'tl' },
    { dx: -44, dy: -14, mode: 'tr' }
  ];

  static CANDIDATE_OFFSETS_TOP = [
    { dx: 0, dy: -16, mode: 'bc' },
    { dx: 0, dy: 16, mode: 'tc' },
    { dx: 16, dy: -18, mode: 'tl' },
    { dx: -16, dy: -18, mode: 'tr' },
    { dx: 0, dy: -31, mode: 'bc' },
    { dx: 0, dy: 30, mode: 'tc' }
  ];

  constructor() {
    this._icons = [];
    this._iconCount = 0;
    this._labels = [];
    this._labelCount = 0;
    this._order = [];
    this._placed = [];
    this._placedCount = 0;
    this.cssWidth = 800;
    this.cssHeight = 500;
    this.zoom = 1.0;
    this._textCache = (typeof RadarTextCache !== 'undefined') ? new RadarTextCache() : null;
  }

  beginFrame(cssWidth, cssHeight, zoom, dpr = 1) {
    this.cssWidth = cssWidth;
    this.cssHeight = cssHeight;
    this.zoom = zoom || 1.0;
    this._iconCount = 0;
    this._labelCount = 0;
    this._placedCount = 0;
    if (this._textCache) this._textCache.syncDpr(dpr);
  }

  addIcon(x, y, radius) {
    let slot = this._icons[this._iconCount];
    if (!slot) {
      slot = { x: 0, y: 0, r: 0 };
      this._icons[this._iconCount] = slot;
    }
    slot.x = x;
    slot.y = y;
    slot.r = radius;
    this._iconCount++;
  }

  isCrowded(x, y, radiusPx, minOthers) {
    const r2 = radiusPx * radiusPx;
    let others = 0;
    for (let i = 0; i < this._iconCount; i++) {
      const ic = this._icons[i];
      const dx = ic.x - x;
      const dy = ic.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 > 2.25 && d2 <= r2) {
        others++;
        if (others >= minOthers) return true;
      }
    }
    return false;
  }

  enqueue(ax, ay, priority, anchorStyle, leaderColor, optional,
          line1, font1, color1,
          line2, font2, color2,
          line3, font3, color3,
          compactLine1, compactLine2, compactOptional) {
    let item = this._labels[this._labelCount];
    if (!item) {
      item = {};
      this._labels[this._labelCount] = item;
    }
    item.ax = ax;
    item.ay = ay;
    item.priority = priority;
    item.anchorStyle = anchorStyle;
    item.leaderColor = leaderColor;
    item.optional = optional;
    item.line1 = line1 || '';
    item.font1 = font1 || '700 10.5px "JetBrains Mono", ui-monospace, monospace';
    item.color1 = color1 || '#ffffff';
    item.line2 = line2 || '';
    item.font2 = font2 || '600 9.5px "JetBrains Mono", ui-monospace, monospace';
    item.color2 = color2 || '#94a3b8';
    item.line3 = line3 || '';
    item.font3 = font3 || '600 9.5px "JetBrains Mono", ui-monospace, monospace';
    item.color3 = color3 || '#94a3b8';
    item.compactLine1 = (compactLine1 !== undefined) ? compactLine1 : null;
    item.compactLine2 = (compactLine2 !== undefined) ? compactLine2 : null;
    item.compactOptional = Boolean(compactOptional);
    this._labelCount++;
  }

  static rectOverlapArea(ax1, ay1, ax2, ay2, bx1, by1, bx2, by2) {
    const ox = Math.min(ax2, bx2) - Math.max(ax1, bx1);
    if (ox <= 0) return 0;
    const oy = Math.min(ay2, by2) - Math.max(ay1, by1);
    if (oy <= 0) return 0;
    return ox * oy;
  }

  scoreCandidate(rx, ry, rw, rh, candidateIdx) {
    const rx2 = rx + rw;
    const ry2 = ry + rh;
    let score = candidateIdx * 0.35;

    for (let i = 0; i < this._placedCount; i++) {
      const p = this._placed[i];
      const ov = RadarLabelPlacer.rectOverlapArea(rx, ry, rx2, ry2, p.x1, p.y1, p.x2, p.y2);
      if (ov > 0) score += ov * 4.0 + 40;
    }

    for (let i = 0; i < this._iconCount; i++) {
      const ic = this._icons[i];
      const ov = RadarLabelPlacer.rectOverlapArea(rx, ry, rx2, ry2, ic.x - ic.r, ic.y - ic.r, ic.x + ic.r, ic.y + ic.r);
      if (ov > 0) score += ov * 9.0 + 90;
    }

    return score;
  }

  flush(ctx) {
    if (this._labelCount === 0) return;

    const order = this._order;
    const count = this._labelCount;
    for (let i = 0; i < count; i++) order[i] = i;
    for (let i = 1; i < count; i++) {
      const idx = order[i];
      const prio = this._labels[idx].priority;
      let j = i - 1;
      while (j >= 0 && this._labels[order[j]].priority < prio) {
        order[j + 1] = order[j];
        j--;
      }
      order[j + 1] = idx;
    }

    const pad = 4;
    const maxW = this.cssWidth - pad;
    const maxH = this.cssHeight - pad;
    const tightZoom = (this.zoom >= 1.75);
    const textCache = this._textCache;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.textBaseline = 'alphabetic';

    for (let k = 0; k < count; k++) {
      const item = this._labels[order[k]];
      const crowded = this.isCrowded(item.ax, item.ay, 68, 2) || (tightZoom && this.isCrowded(item.ax, item.ay, 56, 1));

      let l1 = item.line1;
      let l2 = item.line2;
      let l3 = item.line3;
      let isOptional = item.optional;

      if (crowded && item.compactLine1 !== null) {
        l1 = item.compactLine1;
        l2 = item.compactLine2 || '';
        l3 = '';
        if (item.compactOptional) isOptional = true;
      }
      if (!l1) continue;

      let w = textCache ? textCache.measureWidth(ctx, item.font1, l1) : (ctx.font = item.font1, ctx.measureText(l1).width);
      let lineCount = 1;
      if (l2) {
        const w2 = textCache ? textCache.measureWidth(ctx, item.font2, l2) : (ctx.font = item.font2, ctx.measureText(l2).width);
        if (w2 > w) w = w2;
        lineCount = 2;
      }
      if (l3) {
        const w3 = textCache ? textCache.measureWidth(ctx, item.font3, l3) : (ctx.font = item.font3, ctx.measureText(l3).width);
        if (w3 > w) w = w3;
        lineCount = 3;
      }

      const rw = Math.ceil(w) + 4;
      const rh = (lineCount === 1) ? 13 : (lineCount === 2 ? 24 : 35);
      const candidates = (item.anchorStyle === 'top')
        ? RadarLabelPlacer.CANDIDATE_OFFSETS_TOP
        : RadarLabelPlacer.CANDIDATE_OFFSETS_SIDE;

      let bestX = 0;
      let bestY = 0;
      let bestScore = Infinity;
      let bestIdx = 0;

      for (let c = 0; c < candidates.length; c++) {
        const cand = candidates[c];
        let rx = item.ax + cand.dx;
        let ry = item.ay + cand.dy;
        if (cand.mode === 'tr') rx -= rw;
        else if (cand.mode === 'bc') { rx -= rw * 0.5; ry -= rh; }
        else if (cand.mode === 'tc') { rx -= rw * 0.5; }

        if (rx < pad) rx = pad;
        if (ry < pad) ry = pad;
        if (rx + rw > maxW) rx = Math.max(pad, maxW - rw);
        if (ry + rh > maxH) ry = Math.max(pad, maxH - rh);

        const s = this.scoreCandidate(rx, ry, rw, rh, c);
        if (s < bestScore) {
          bestScore = s;
          bestX = rx;
          bestY = ry;
          bestIdx = c;
          if (s <= c * 0.35 + 0.01) break;
        }
      }

      if (isOptional && bestScore > 45) continue;

      let slot = this._placed[this._placedCount];
      if (!slot) {
        slot = { x1: 0, y1: 0, x2: 0, y2: 0 };
        this._placed[this._placedCount] = slot;
      }
      slot.x1 = bestX - 1;
      slot.y1 = bestY - 1;
      slot.x2 = bestX + rw + 1;
      slot.y2 = bestY + rh + 1;
      this._placedCount++;

      // Draw subtle leader tick only when displaced away from immediate icon edge
      const nearX = Math.max(bestX, Math.min(item.ax, bestX + rw));
      const nearY = Math.max(bestY, Math.min(item.ay, bestY + rh));
      const ldx = nearX - item.ax;
      const ldy = nearY - item.ay;
      const lDist = Math.hypot(ldx, ldy);
      if (bestIdx >= 6 || lDist > 21) {
        const startR = 9;
        if (lDist > startR + 3) {
          const ux = ldx / lDist;
          const uy = ldy / lDist;
          ctx.strokeStyle = item.leaderColor || 'rgba(148, 163, 184, 0.45)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(item.ax + ux * startR, item.ay + uy * startR);
          ctx.lineTo(nearX - ux * 2, nearY - uy * 2);
          ctx.stroke();
        }
      }

      const tx = Math.round(bestX) + 2;
      const ty1 = Math.round(bestY) + 10;

      if (textCache) {
        textCache.drawOutlinedText(ctx, l1, tx, ty1, item.font1, item.color1, 'rgba(0, 0, 0, 0.88)', 2.8);
        if (l2) textCache.drawOutlinedText(ctx, l2, tx, ty1 + 11, item.font2, item.color2, 'rgba(0, 0, 0, 0.88)', 2.8);
        if (l3) textCache.drawOutlinedText(ctx, l3, tx, ty1 + 22, item.font3, item.color3, 'rgba(0, 0, 0, 0.88)', 2.8);
      } else {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
        ctx.lineWidth = 2.8;

        ctx.font = item.font1;
        ctx.strokeText(l1, tx, ty1);
        ctx.fillStyle = item.color1;
        ctx.fillText(l1, tx, ty1);

        if (l2) {
          ctx.font = item.font2;
          ctx.strokeText(l2, tx, ty1 + 11);
          ctx.fillStyle = item.color2;
          ctx.fillText(l2, tx, ty1 + 11);
        }
        if (l3) {
          ctx.font = item.font3;
          ctx.strokeText(l3, tx, ty1 + 22);
          ctx.fillStyle = item.color3;
          ctx.fillText(l3, tx, ty1 + 22);
        }
      }
    }

    ctx.restore();
  }
}

window.RadarLabelPlacer = RadarLabelPlacer;
