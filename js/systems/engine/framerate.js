/* Display refresh rate detection and target frame rate state. */

class FrameRateController {
  constructor() {
    this.minFps = 20;
    this.detectedFps = 60;
    this.targetFps = 60;
    this.autoMax = true;
    this._detecting = false;
    this._callbacks = [];
    this._commonRates = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240];
    this._detectRafId = null;
  }

  getMaxFps() {
    return Math.max(this.minFps, Math.round(this.detectedFps || 60));
  }

  getEffectiveTargetFps() {
    const maxFps = this.getMaxFps();
    if (this.autoMax) return maxFps;
    return Math.max(this.minFps, Math.min(maxFps, Math.round(this.targetFps || maxFps)));
  }

  getFrameIntervalMs() {
    return 1000 / this.getEffectiveTargetFps();
  }

  isCappedBelowDisplay() {
    return this.getEffectiveTargetFps() < this.getMaxFps();
  }

  setTargetFps(value) {
    const maxFps = this.getMaxFps();
    const num = Number(value);
    if (!Number.isFinite(num)) return this.getEffectiveTargetFps();
    const clamped = Math.max(this.minFps, Math.min(maxFps, Math.round(num)));
    this.targetFps = clamped;
    this.autoMax = (clamped >= maxFps);
    return clamped;
  }

  applyStored(targetFps, autoMax) {
    if (typeof autoMax === 'boolean') this.autoMax = autoMax;
    if (typeof targetFps === 'number' && Number.isFinite(targetFps)) {
      this.targetFps = Math.max(this.minFps, Math.round(targetFps));
      if (typeof autoMax !== 'boolean') this.autoMax = false;
    } else if (this.autoMax) {
      this.targetFps = this.getMaxFps();
    }
    return this.getEffectiveTargetFps();
  }

  resetToMax() {
    this.autoMax = true;
    this.targetFps = this.getMaxFps();
    return this.targetFps;
  }

  snapRate(rawFps) {
    const clamped = Math.max(this.minFps, Math.min(360, rawFps));
    for (let i = 0; i < this._commonRates.length; i++) {
      const rate = this._commonRates[i];
      if (Math.abs(clamped - rate) <= Math.max(2, rate * 0.04)) return rate;
    }
    return Math.max(this.minFps, Math.round(clamped));
  }

  detectRefreshRate(onComplete) {
    if (typeof onComplete === 'function') this._callbacks.push(onComplete);
    if (this._detecting) return;
    if (typeof requestAnimationFrame !== 'function') {
      this._flushCallbacks();
      return;
    }
    if (typeof document !== 'undefined' && document.hidden) {
      this._flushCallbacks();
      return;
    }

    this._detecting = true;
    const deltas = [];
    let lastTs = 0;
    let totalFrames = 0;
    const maxFrames = 24;
    const minSamples = 12;

    const sample = (ts) => {
      if (typeof document !== 'undefined' && document.hidden) {
        this._detecting = false;
        this._detectRafId = null;
        this._flushCallbacks();
        return;
      }
      totalFrames++;
      if (lastTs > 0) {
        const dt = ts - lastTs;
        if (dt >= 2 && dt <= 100) deltas.push(dt);
      }
      lastTs = ts;

      if (deltas.length < minSamples && totalFrames < maxFrames) {
        this._detectRafId = requestAnimationFrame(sample);
        return;
      }

      this._detecting = false;
      this._detectRafId = null;

      if (deltas.length >= 6) {
        deltas.sort((a, b) => a - b);
        // Use lower-middle quartile (30th percentile) to avoid occasional slow frames under load.
        const idx = Math.floor(deltas.length * 0.3);
        const refDt = deltas[idx];
        if (refDt > 0) {
          const detected = this.snapRate(1000 / refDt);
          this.detectedFps = Math.max(this.minFps, detected);
          if (this.autoMax) this.targetFps = this.detectedFps;
          else this.targetFps = Math.max(this.minFps, Math.min(this.detectedFps, this.targetFps));
        }
      }
      this._flushCallbacks();
    };

    this._detectRafId = requestAnimationFrame(sample);
  }

  _flushCallbacks() {
    const cbs = this._callbacks;
    this._callbacks = [];
    const maxFps = this.getMaxFps();
    const targetFps = this.getEffectiveTargetFps();
    for (let i = 0; i < cbs.length; i++) {
      try { cbs[i](maxFps, targetFps); } catch (e) {}
    }
  }
}

window.FrameRateController = FrameRateController;
