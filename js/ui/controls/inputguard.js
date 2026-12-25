/**
 * js/ui/controls/inputguard.js - Blocks long-press/right-click menus and image ghost drags.
 */

class InputGuard {
  static _bound = false;

  static isEditableTarget(target) {
    if (!target || typeof target.closest !== 'function') return false;
    return Boolean(target.closest('input:not([type="range"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]'));
  }

  static init() {
    if (this._bound) return;
    this._bound = true;

    document.addEventListener('contextmenu', (e) => {
      if (this.isEditableTarget(e.target)) return;
      e.preventDefault();
    }, { capture: true });

    document.addEventListener('dragstart', (e) => {
      const t = e.target;
      if (!t || !t.tagName) return;
      if (/^(IMG|SVG|CANVAS)$/i.test(t.tagName)) e.preventDefault();
    }, { capture: true });
  }
}

window.InputGuard = InputGuard;
