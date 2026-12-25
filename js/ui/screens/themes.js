/**
 * js/ui/screens/themes.js - Material 3 Expressive color style switcher (persisted).
 */

class UiThemes {
  static STORAGE_KEY = 'AIRSPACE_STANDOFF_UI_THEME';

  static THEMES = [
    { id: 'expressive', label: 'Expressive', swatches: ['#8eb4ff', '#f6a78f', '#f5cc66'] },
    { id: 'tonalspot', label: 'Tonal Spot', swatches: ['#9cc0e6', '#a3c9b0', '#dec492'] },
    { id: 'vibrant', label: 'Vibrant', swatches: ['#cca3ff', '#64d9f7', '#ffa86b'] },
    { id: 'amber', label: 'Amber Deck', swatches: ['#f4be58', '#92b7e6', '#ef927a'] },
    { id: 'phosphor', label: 'Phosphor', swatches: ['#6ee7cf', '#a5c8f0', '#f2c97d'] }
  ];

  static get() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved && this.THEMES.some(t => t.id === saved)) return saved;
    } catch (_) {}
    return 'expressive';
  }

  static apply(id) {
    const valid = this.THEMES.some(t => t.id === id) ? id : 'expressive';
    if (document.documentElement) {
      document.documentElement.setAttribute('data-theme', valid);
    }
    return valid;
  }

  static set(id) {
    const valid = this.apply(id);
    try { localStorage.setItem(this.STORAGE_KEY, valid); } catch (_) {}
    document.querySelectorAll('[data-theme-pick]').forEach(btn => {
      const on = btn.getAttribute('data-theme-pick') === valid;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    return valid;
  }

  static renderPickerHtml(compact = false) {
    const cur = this.get();
    const btns = this.THEMES.map(t => {
      const active = t.id === cur;
      const dots = t.swatches.map(c => `<i class="theme-dot" style="background:${c};"></i>`).join('');
      return `
        <button type="button" class="theme-pick-btn ${active ? 'active' : ''} ${compact ? 'compact' : ''}" data-theme-pick="${t.id}" aria-pressed="${active ? 'true' : 'false'}" title="${t.label}">
          <span class="theme-dots">${dots}</span>
          <span>${t.label}</span>
        </button>`;
    }).join('');
    return `<div class="theme-picker-wrap ${compact ? 'compact' : ''}" role="group" aria-label="Color theme"><span class="theme-picker-label">Theme:</span><div class="theme-picker-pills">${btns}</div></div>`;
  }

  static bind(container) {
    if (!container) return;
    container.querySelectorAll('[data-theme-pick]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-theme-pick');
        this.set(id);
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
  }
}

UiThemes.apply(UiThemes.get());
window.UiThemes = UiThemes;
