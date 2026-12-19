/* Offscreen text width and outlined glyph sprite cache for Canvas 2D radar labels. */

class RadarTextCache {
  constructor() {
    this._widths = new Map();
    this._sprites = new Map();
    this._dpr = 1;
    this._maxWidths = 1024;
    this._maxSprites = 320;
    this._spriteSupported = (typeof document !== 'undefined' && typeof document.createElement === 'function');
    this._fontsHooked = false;
    if (this._spriteSupported && document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      this._fontsHooked = true;
      document.fonts.ready.then(() => { this.clear(); }).catch(() => {});
    }
  }

  clear() {
    this._widths.clear();
    this._sprites.clear();
  }

  syncDpr(dpr) {
    const nextDpr = Math.max(1, Math.min(dpr || 1, 3));
    if (Math.abs(nextDpr - this._dpr) > 0.001) {
      this._dpr = nextDpr;
      this._sprites.clear();
    }
  }

  measureWidth(ctx, font, text) {
    if (!text) return 0;
    const key = font + '\0' + text;
    const cached = this._widths.get(key);
    if (cached !== undefined) return cached;
    if (ctx.font !== font) ctx.font = font;
    const w = ctx.measureText(text).width;
    if (this._widths.size >= this._maxWidths) {
      const firstKey = this._widths.keys().next().value;
      if (firstKey !== undefined) this._widths.delete(firstKey);
    }
    this._widths.set(key, w);
    return w;
  }

  getOutlinedSprite(text, font, fillColor, strokeColor, lineWidth) {
    if (!this._spriteSupported || !text) return null;
    const dpr = this._dpr;
    const key = font + '\0' + fillColor + '\0' + strokeColor + '\0' + lineWidth + '\0' + text;
    const cached = this._sprites.get(key);
    if (cached) return cached;

    const canvas = document.createElement('canvas');
    const sctx = canvas.getContext('2d');
    if (!sctx) {
      this._spriteSupported = false;
      return null;
    }

    sctx.font = font;
    const metrics = sctx.measureText(text);
    const textW = Math.ceil(metrics.width);
    const pad = Math.ceil(lineWidth) + 2;
    const ascent = Math.ceil(metrics.actualBoundingBoxAscent || 11) + pad;
    const descent = Math.ceil(metrics.actualBoundingBoxDescent || 4) + pad;
    const cssW = Math.max(1, textW + pad * 2);
    const cssH = Math.max(1, ascent + descent);

    canvas.width = Math.ceil(cssW * dpr);
    canvas.height = Math.ceil(cssH * dpr);

    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.font = font;
    sctx.lineJoin = 'round';
    sctx.lineCap = 'round';
    sctx.textBaseline = 'alphabetic';
    sctx.strokeStyle = strokeColor;
    sctx.lineWidth = lineWidth;
    sctx.strokeText(text, pad, ascent);
    sctx.fillStyle = fillColor;
    sctx.fillText(text, pad, ascent);

    const entry = { canvas, pad, ascent, cssW, cssH };
    if (this._sprites.size >= this._maxSprites) {
      const firstKey = this._sprites.keys().next().value;
      if (firstKey !== undefined) this._sprites.delete(firstKey);
    }
    this._sprites.set(key, entry);
    return entry;
  }

  drawOutlinedText(ctx, text, x, y, font, fillColor, strokeColor = 'rgba(0, 0, 0, 0.88)', lineWidth = 2.8) {
    if (!text) return;
    const sprite = this.getOutlinedSprite(text, font, fillColor, strokeColor, lineWidth);
    if (sprite) {
      ctx.drawImage(sprite.canvas, x - sprite.pad, y - sprite.ascent, sprite.cssW, sprite.cssH);
      return;
    }
    if (ctx.font !== font) ctx.font = font;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fillColor;
    ctx.fillText(text, x, y);
  }
}

window.RadarTextCache = RadarTextCache;
