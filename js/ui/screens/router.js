/**
 * js/ui/screens/router.js - Interruptible compositor-only screen router with cached DOM state.
 */

class ScreenRouter {
  static ORDER = ['home', 'mission', 'squadron', 'aircraft', 'ordnance', 'configure', 'acpresets', 'sqpresets', 'editor', 'leaderboard', 'manual', 'settings', 'specs', 'saveload', 'debrief'];
  static ENTER_MS = 240;
  static EXIT_MS = 150;
  static ENTER_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  static EXIT_EASE = 'cubic-bezier(0.4, 0, 1, 1)';

  constructor(pm) {
    this.pm = pm;
    this.current = 'home';
    this.history = ['home'];
    this.screens = new Map();
    this.onChangeCallbacks = new Set();
    this.combatOverlayReturn = false;
    this._preCombatScreen = 'home';
    this._transitionToken = 0;
    this._activeAnims = [];
    this._rafId = 0;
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

  _cancelInFlight() {
    this._transitionToken += 1;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
    for (const anim of this._activeAnims) {
      try { anim.cancel(); } catch (_) {}
    }
    this._activeAnims = [];
    document.querySelectorAll('.app-screen.is-entering, .app-screen.is-leaving').forEach(el => {
      el.style.opacity = '';
      el.classList.remove('is-entering', 'is-leaving');
      const isCurrent = el.id === `screen-${this.current}`;
      el.classList.toggle('inactive', !isCurrent);
      el.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
      if (isCurrent) el.removeAttribute('inert');
      else el.setAttribute('inert', 'inert');
    });
  }

  _settleScreen(el, active) {
    if (!el) return;
    el.style.opacity = '';
    el.classList.remove('is-entering', 'is-leaving');
    el.classList.toggle('inactive', !active);
    el.setAttribute('aria-hidden', active ? 'false' : 'true');
    if (active) el.removeAttribute('inert');
    else el.setAttribute('inert', 'inert');
  }

  _updateHistory(targetId, isSame, options) {
    this.current = targetId;
    if (!isSame && !options.replace) {
      if (options.isBack) {
        if (this.history.length > 1) this.history.pop();
      } else {
        this.history.push(targetId);
        if (this.history.length > 20) this.history.shift();
      }
    }
  }

  _notify(targetId, prevId) {
    if (window.ScreenShell && typeof window.ScreenShell.syncActive === 'function') {
      window.ScreenShell.syncActive(targetId);
    }
    this.onChangeCallbacks.forEach(fn => {
      try { fn(targetId, prevId); } catch (err) { console.error(err); }
    });
  }

  go(targetId, options = {}) {
    if (!ScreenRouter.ORDER.includes(targetId)) {
      throw new Error(`Unknown screen "${targetId}".`);
    }
    const prevId = this.current;
    const isSame = prevId === targetId;
    const direction = options.direction || this.getDirection(prevId, targetId);

    this._cancelInFlight();
    const token = this._transitionToken;

    if (!isSame && prevId) {
      const prevCtrl = this.screens.get(prevId);
      if (prevCtrl && typeof prevCtrl.onLeave === 'function') prevCtrl.onLeave(targetId);
    }

    const prevEl = prevId ? document.getElementById(`screen-${prevId}`) : null;
    const nextEl = document.getElementById(`screen-${targetId}`);

    this._updateHistory(targetId, isSame, options);
    this._notify(targetId, prevId);

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canAnimate = !isSame && !options.instant && !reduceMotion && prevEl && nextEl && typeof nextEl.animate === 'function';

    if (!canAnimate) {
      document.querySelectorAll('.app-screen').forEach(el => this._settleScreen(el, el === nextEl));
      const ctrl = this.screens.get(targetId);
      if (ctrl && typeof ctrl.onEnter === 'function') ctrl.onEnter(options);
      if (nextEl) {
        if (options.resetScroll !== false) nextEl.scrollTop = 0;
        if (options.focus !== false && !isSame) nextEl.focus({ preventScroll: true });
      }
      return;
    }

    document.querySelectorAll('.app-screen').forEach(el => {
      if (el !== prevEl && el !== nextEl) this._settleScreen(el, false);
    });

    this._settleScreen(nextEl, true);
    nextEl.classList.add('is-entering');
    prevEl.classList.remove('inactive');
    prevEl.classList.add('is-leaving');
    prevEl.setAttribute('aria-hidden', 'true');
    prevEl.setAttribute('inert', 'inert');

    const ctrl = this.screens.get(targetId);
    const didRebuild = Boolean(ctrl && typeof ctrl.onEnter === 'function' && ctrl.onEnter(options));
    if (options.resetScroll !== false) nextEl.scrollTop = 0;

    const startAnims = () => {
      if (token !== this._transitionToken) return;
      nextEl.style.opacity = '';
      const shiftIn = direction === 'backward' ? -28 : 28;
      const shiftOut = direction === 'backward' ? 20 : -20;

      const enterAnim = nextEl.animate(
        [
          { opacity: 0, transform: `translate3d(${shiftIn}px, 0, 0)` },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ],
        { duration: ScreenRouter.ENTER_MS, easing: ScreenRouter.ENTER_EASE, fill: 'both' }
      );
      const exitAnim = prevEl.animate(
        [
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          { opacity: 0, transform: `translate3d(${shiftOut}px, 0, 0)` }
        ],
        { duration: ScreenRouter.EXIT_MS, easing: ScreenRouter.EXIT_EASE, fill: 'both' }
      );

      this._activeAnims = [enterAnim, exitAnim];

      exitAnim.onfinish = () => {
        if (token !== this._transitionToken) return;
        this._settleScreen(prevEl, false);
      };
      enterAnim.onfinish = () => {
        if (token !== this._transitionToken) return;
        enterAnim.cancel();
        exitAnim.cancel();
        this._activeAnims = [];
        this._settleScreen(prevEl, false);
        this._settleScreen(nextEl, true);
        if (options.focus !== false) nextEl.focus({ preventScroll: true });
      };
    };

    if (didRebuild) {
      nextEl.style.opacity = '0';
      this._rafId = requestAnimationFrame(() => {
        this._rafId = 0;
        startAnims();
      });
    } else {
      startAnims();
    }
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
    if (!ctrl) return;
    ctrl._lastRenderKey = null;
    if (typeof ctrl.render === 'function') ctrl.render();
  }
}

window.ScreenRouter = ScreenRouter;
