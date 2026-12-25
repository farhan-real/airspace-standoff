/**
 * js/ui/screens/router.js - Directional full-viewport screen router with cached DOM state.
 */

class ScreenRouter {
  static ORDER = ['home', 'mission', 'squadron', 'aircraft', 'ordnance', 'configure', 'acpresets', 'sqpresets', 'editor', 'leaderboard', 'manual', 'settings', 'specs', 'saveload', 'debrief'];

  constructor(pm) {
    this.pm = pm;
    this.current = 'home';
    this.history = ['home'];
    this.screens = new Map();
    this.onChangeCallbacks = new Set();
    this.combatOverlayReturn = false;
    this._preCombatScreen = 'home';
  }

  isCombatActive() {
    const hud = document.getElementById('hud-container');
    return Boolean(hud && !hud.classList.contains('hidden'));
  }

  openFromAnywhere(targetId, options = {}) {
    if (this.isCombatActive()) {
      const proc = document.getElementById('procurement-modal');
      if (!this.combatOverlayReturn) {
        this._preCombatScreen = this.current || 'home';
        this.combatOverlayReturn = true;
      }
      if (proc) {
        proc.classList.remove('hidden');
        proc.classList.add('active', 'overlay-from-combat');
      }
      if (this.pm.game && this.pm.game.controls) {
        this.pm.game.controls.autoPauseOnDialogOpen();
      }
      this.go(targetId, { ...options, instant: true, replace: true });
      return;
    }
    this.go(targetId, options);
  }

  closeCombatOverlay() {
    if (!this.combatOverlayReturn) return false;
    const proc = document.getElementById('procurement-modal');
    if (proc) {
      proc.classList.remove('active', 'overlay-from-combat');
      if (this.isCombatActive()) proc.classList.add('hidden');
    }
    this.combatOverlayReturn = false;
    this.current = this._preCombatScreen || 'home';
    if (window.ScreenShell && typeof window.ScreenShell.syncActive === 'function') {
      window.ScreenShell.syncActive(this.current);
    }
    if (this.pm.game && this.pm.game.controls) {
      this.pm.game.controls.autoUnpauseOnDialogClose();
    }
    return true;
  }

  register(id, controller) {
    this.screens.set(id, controller);
  }

  onChange(fn) {
    if (typeof fn === 'function') this.onChangeCallbacks.add(fn);
  }

  getDirection(fromId, toId) {
    const a = ScreenRouter.ORDER.indexOf(fromId);
    const b = ScreenRouter.ORDER.indexOf(toId);
    if (a === -1 || b === -1 || a === b) return 'forward';
    return b > a ? 'forward' : 'backward';
  }

  go(targetId, options = {}) {
    if (!ScreenRouter.ORDER.includes(targetId)) {
      throw new Error(`Unknown screen "${targetId}".`);
    }
    const prevId = this.current;
    const isSame = prevId === targetId;
    const direction = options.direction || this.getDirection(prevId, targetId);

    const applySwitch = () => {
      if (!isSame && prevId) {
        const prevCtrl = this.screens.get(prevId);
        if (prevCtrl && typeof prevCtrl.onLeave === 'function') {
          prevCtrl.onLeave(targetId);
        }
      }

      document.querySelectorAll('.app-screen').forEach(el => {
        const isActive = el.id === `screen-${targetId}`;
        el.classList.toggle('inactive', !isActive);
        el.setAttribute('aria-hidden', isActive ? 'false' : 'true');
        if (isActive) {
          el.removeAttribute('inert');
        } else {
          el.setAttribute('inert', 'inert');
        }
      });

      this.current = targetId;
      if (!isSame && !options.replace) {
        if (options.isBack) {
          if (this.history.length > 1) this.history.pop();
        } else {
          this.history.push(targetId);
          if (this.history.length > 20) this.history.shift();
        }
      }

      const ctrl = this.screens.get(targetId);
      if (ctrl && typeof ctrl.onEnter === 'function') {
        ctrl.onEnter(options);
      }

      if (window.ScreenShell && typeof window.ScreenShell.syncActive === 'function') {
        window.ScreenShell.syncActive(targetId);
      }

      this.onChangeCallbacks.forEach(fn => {
        try { fn(targetId, prevId); } catch (err) { console.error(err); }
      });

      const activeEl = document.getElementById(`screen-${targetId}`);
      if (activeEl) {
        if (options.resetScroll !== false) activeEl.scrollTop = 0;
        if (options.focus !== false && !isSame) {
          activeEl.focus({ preventScroll: true });
        }
      }
    };

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isSame && !options.instant && !reduceMotion && typeof document.startViewTransition === 'function') {
      try {
        document.startViewTransition({
          update: applySwitch,
          types: [direction]
        });
        return;
      } catch (_) {
        applySwitch();
        return;
      }
    }
    applySwitch();
  }

  back(fallbackId = 'home') {
    if (this.combatOverlayReturn) {
      this.closeCombatOverlay();
      return;
    }
    if (this.history.length > 1) {
      const target = this.history[this.history.length - 2];
      this.go(target, { isBack: true, direction: 'backward' });
      return;
    }
    this.go(fallbackId, { direction: 'backward', replace: true });
  }

  refreshCurrent() {
    const ctrl = this.screens.get(this.current);
    if (ctrl && typeof ctrl.render === 'function') {
      ctrl.render();
    }
  }
}

window.ScreenRouter = ScreenRouter;
