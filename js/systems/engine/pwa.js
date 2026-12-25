/* Service worker registration, update checks, and safe reload handling */

class PwaController {
  static RELOAD_GUARD_KEY = 'as_sw_reloaded_at';
  static CHECK_COOLDOWN_MS = 30000;
  static PERIODIC_CHECK_MS = 30 * 60 * 1000;

  static activeReg = null;
  static hadController = false;
  static updateReady = false;
  static reloading = false;
  static lastCheckAt = 0;
  static checkTimer = null;
  static initialized = false;
  static buttonsBound = false;
  static updateListeners = new Set();

  static isSupportedEnv() {
    if (typeof window === 'undefined') return false;
    const proto = window.location && window.location.protocol;
    return proto === 'http:' || proto === 'https:';
  }

  static isUpdateReady() {
    return this.updateReady;
  }

  static canAutoReload() {
    const procModal = document.getElementById('procurement-modal');
    if (!procModal || !procModal.classList.contains('active') || procModal.classList.contains('hidden')) {
      return false;
    }
    const hud = document.getElementById('hud-container');
    if (hud && !hud.classList.contains('hidden')) {
      return false;
    }
    if (window.Game && (window.Game.animFrameId || window.Game._loopTimerId)) {
      return false;
    }
    const openModals = document.querySelectorAll('.modal-backdrop.active');
    for (const el of openModals) {
      if (el.id !== 'procurement-modal') return false;
    }
    return true;
  }

  static syncUpdateButtons() {
    ['btn-proc-update', 'btn-hud-update'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.classList.toggle('hidden', !this.updateReady);
    });
    if (window.ScreenShell && typeof window.ScreenShell.syncUpdateUi === 'function') {
      window.ScreenShell.syncUpdateUi();
    }
  }

  static bindUpdateButtons() {
    if (this.buttonsBound) return;
    this.buttonsBound = true;
    document.addEventListener('click', (e) => {
      const btn = e.target && typeof e.target.closest === 'function'
        ? e.target.closest('#btn-proc-update, #btn-hud-update')
        : null;
      if (!btn) return;
      e.preventDefault();
      this.applyUpdate(true);
    });
  }

  static notifyUpdateReady() {
    if (this.updateReady) return;
    this.updateReady = true;
    this.syncUpdateButtons();
    if (this.canAutoReload() && this.applyUpdate(false)) {
      return;
    }
    this.updateListeners.forEach((fn) => {
      try { fn(); } catch (_) {}
    });
  }

  static watchRegistration(reg) {
    if (!reg) return;
    if (reg.waiting && this.hadController) {
      this.notifyUpdateReady();
    }
    reg.addEventListener('updatefound', () => {
      const next = reg.installing;
      if (!next) return;
      next.addEventListener('statechange', () => {
        if (next.state === 'installed' && navigator.serviceWorker.controller) {
          if (reg.waiting) this.notifyUpdateReady();
        } else if (next.state === 'activated' && this.hadController) {
          this.notifyUpdateReady();
        }
      });
    });
  }

  static scheduleUpdateCheck(force = false) {
    if (!this.activeReg || !navigator.onLine) return;
    const now = Date.now();
    if (!force && now - this.lastCheckAt < this.CHECK_COOLDOWN_MS) return;
    this.lastCheckAt = now;
    this.activeReg.update().catch(() => {});
  }

  static bindUpdateTriggers() {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        if (this.updateReady && this.canAutoReload()) {
          this.applyUpdate(false);
          return;
        }
        this.scheduleUpdateCheck(false);
      }
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) this.scheduleUpdateCheck(false);
    });
    window.addEventListener('focus', () => this.scheduleUpdateCheck(false));
    window.addEventListener('online', () => this.scheduleUpdateCheck(true));
    if (!this.checkTimer) {
      this.checkTimer = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          this.scheduleUpdateCheck(false);
        }
      }, this.PERIODIC_CHECK_MS);
    }
  }

  static onUpdateReady(fn) {
    if (typeof fn !== 'function') return () => {};
    this.updateListeners.add(fn);
    if (this.updateReady) {
      try { fn(); } catch (_) {}
    }
    return () => this.updateListeners.delete(fn);
  }

  static async checkForUpdate() {
    if (this.updateReady) return 'ready';
    if (!this.isSupportedEnv() || !('serviceWorker' in navigator)) return 'unsupported';
    if (!navigator.onLine) return 'offline';
    try {
      const reg = this.activeReg || (await navigator.serviceWorker.getRegistration('./'));
      if (!reg) return 'unsupported';
      if (!this.activeReg) {
        this.activeReg = reg;
        this.watchRegistration(reg);
      }
      this.lastCheckAt = Date.now();
      await reg.update();
      if (this.updateReady || reg.waiting) {
        if (this.hadController) this.notifyUpdateReady();
        return 'ready';
      }
      if (reg.installing) return 'downloading';
      return 'uptodate';
    } catch (_) {
      return navigator.onLine ? 'unsupported' : 'offline';
    }
  }

  static applyUpdate(manual = false) {
    if (this.reloading) return false;
    if (!manual) {
      try {
        const last = Number(sessionStorage.getItem(this.RELOAD_GUARD_KEY) || 0);
        if (last && Date.now() - last < 10000) return false;
        sessionStorage.setItem(this.RELOAD_GUARD_KEY, String(Date.now()));
      } catch (_) {}
    }

    const hud = document.getElementById('hud-container');
    const inSortie = Boolean(hud && !hud.classList.contains('hidden') && window.Game && !window.Game.isGameOver);
    if (inSortie && typeof SaveGameManager !== 'undefined') {
      try { SaveGameManager.saveCurrentSortie(window.Game, true); } catch (_) {}
    }

    this.reloading = true;
    const waiting = this.activeReg && this.activeReg.waiting;
    if (waiting && navigator.serviceWorker) {
      let done = false;
      const reloadNow = () => {
        if (done) return;
        done = true;
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener('controllerchange', reloadNow, { once: true });
      try {
        waiting.postMessage({ type: 'SKIP_WAITING' });
      } catch (_) {
        reloadNow();
      }
      window.setTimeout(reloadNow, 400);
      return true;
    }
    window.location.reload();
    return true;
  }

  static init() {
    if (this.initialized || !this.isSupportedEnv()) return;
    this.initialized = true;
    this.bindUpdateButtons();

    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = 'manifest.webmanifest';
      document.head.appendChild(link);
    }

    if (!('serviceWorker' in navigator)) return;

    this.hadController = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!this.hadController) {
        this.hadController = true;
        return;
      }
      this.notifyUpdateReady();
    });

    this.bindUpdateTriggers();

    const startRegister = () => {
      navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          this.activeReg = reg;
          this.watchRegistration(reg);
          this.scheduleUpdateCheck(true);
        })
        .catch(() => {});
    };

    if (document.readyState === 'complete') startRegister();
    else window.addEventListener('load', startRegister, { once: true });
  }
}

window.PwaController = PwaController;
PwaController.init();
