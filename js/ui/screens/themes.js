/**
 * js/ui/screens/themes.js - Material 3 Expressive color style dropdown switcher (persisted).
 */

class UiThemes {
  static STORAGE_KEY = 'AIRSPACE_STANDOFF_UI_THEME';
  static _globalBound = false;

  static THEMES = [
    { id: 'expressive', label: 'Expressive', tone: 'Cobalt · Orchid · Rose', swatches: ['#8ab4ff', '#cbb5ff', '#ff9ec2'] },
    { id: 'tonalspot', label: 'Tonal Spot', tone: 'Glacial · Slate · Aqua', swatches: ['#8ec8ff', '#a7bce8', '#78dde8'] },
    { id: 'vibrant', label: 'Vibrant', tone: 'Violet · Cyan · Berry', swatches: ['#c89eff', '#66ddff', '#ff8cb6'] },
    { id: 'crimson', label: 'Crimson Night', tone: 'Coral · Cobalt · Plum', swatches: ['#ff8e9e', '#9ab8ff', '#d6a6ff'] },
    { id: 'phosphor', label: 'Radar Teal', tone: 'Teal · Sky · Iris', swatches: ['#6ce8cf', '#8ec5fc', '#b6b3ff'] }
  ];

  static normalize(id) {
    if (id === 'amber') return 'crimson';
    return this.THEMES.some(t => t.id === id) ? id : 'expressive';
  }

  static getMeta(id) {
    const valid = this.normalize(id);
    return this.THEMES.find(t => t.id === valid) || this.THEMES[0];
  }

  static get() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) return this.normalize(saved);
    } catch (_) {}
    return 'expressive';
  }

  static apply(id) {
    const valid = this.normalize(id);
    if (document.documentElement) {
      document.documentElement.setAttribute('data-theme', valid);
    }
    return valid;
  }

  static dotsHtml(swatches) {
    return `<span class="theme-dots">${swatches.map(c => `<i class="theme-dot" style="background:${c};"></i>`).join('')}</span>`;
  }

  static set(id) {
    const valid = this.apply(id);
    const meta = this.getMeta(valid);
    try { localStorage.setItem(this.STORAGE_KEY, valid); } catch (_) {}
    document.querySelectorAll('.theme-dd').forEach(dd => {
      const valEl = dd.querySelector('.theme-dd-val');
      const dotsEl = dd.querySelector('.theme-dd-trigger .theme-dots');
      if (valEl) valEl.textContent = meta.label;
      if (dotsEl) dotsEl.outerHTML = this.dotsHtml(meta.swatches);
      dd.querySelectorAll('.theme-dd-opt').forEach(opt => {
        const on = opt.getAttribute('data-theme-pick') === valid;
        opt.classList.toggle('active', on);
        opt.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    });
    return valid;
  }

  static closeAll(except = null) {
    document.querySelectorAll('.theme-dd.open').forEach(dd => {
      if (dd === except) return;
      dd.classList.remove('open');
      const trig = dd.querySelector('.theme-dd-trigger');
      if (trig) trig.setAttribute('aria-expanded', 'false');
    });
  }

  static initGlobalDismiss() {
    if (this._globalBound) return;
    this._globalBound = true;
    const onOutside = (e) => {
      const inside = e.target && e.target.closest ? e.target.closest('.theme-dd') : null;
      this.closeAll(inside);
    };
    window.addEventListener('pointerdown', onOutside, { passive: true, capture: true });
    window.addEventListener('click', onOutside, { capture: true });
  }

  static positionMenu(dd) {
    const trig = dd.querySelector('.theme-dd-trigger');
    const menu = dd.querySelector('.theme-dd-menu');
    if (!trig || !menu) return;
    menu.style.left = '';
    menu.style.right = '';
    menu.style.top = '';
    menu.style.bottom = '';
    const rect = trig.getBoundingClientRect();
    const screenW = window.innerWidth || 360;
    const screenH = window.innerHeight || 600;
    const menuW = Math.max(220, menu.offsetWidth || 236);
    const menuH = menu.scrollHeight || 260;

    if (rect.left + menuW > screenW - 12 && rect.right - menuW >= 8) {
      menu.style.left = 'auto';
      menu.style.right = '0';
    } else if (rect.left + menuW > screenW - 12) {
      menu.style.left = 'auto';
      menu.style.right = '0';
    } else {
      menu.style.left = '0';
      menu.style.right = 'auto';
    }

    const spaceBelow = screenH - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    if (spaceBelow < menuH && spaceAbove > spaceBelow) {
      menu.dataset.placement = 'top';
      menu.style.top = 'auto';
      menu.style.bottom = 'calc(100% + 6px)';
    } else {
      menu.dataset.placement = 'bottom';
      menu.style.top = 'calc(100% + 6px)';
      menu.style.bottom = 'auto';
    }
  }

  static renderPickerHtml() {
    const cur = this.getMeta(this.get());
    const opts = this.THEMES.map(t => {
      const active = t.id === cur.id;
      return `
        <button type="button" role="option" class="theme-dd-opt ${active ? 'active' : ''}" data-theme-pick="${t.id}" aria-selected="${active ? 'true' : 'false'}">
          ${this.dotsHtml(t.swatches)}
          <span class="theme-dd-opt-text">
            <span class="theme-dd-opt-main">${t.label}</span>
            <span class="theme-dd-opt-sub">${t.tone}</span>
          </span>
        </button>`;
    }).join('');
    return `
      <div class="theme-dd" role="group" aria-label="Color theme">
        <button type="button" class="theme-dd-trigger" aria-haspopup="listbox" aria-expanded="false">
          <span class="theme-dd-label">Theme:</span>
          ${this.dotsHtml(cur.swatches)}
          <span class="theme-dd-val">${cur.label}</span>
          <span class="theme-dd-arrow"><img src="icons/chevron.svg" width="9" height="9" alt="" style="pointer-events:none;"></span>
        </button>
        <div class="theme-dd-menu" role="listbox" tabindex="-1">${opts}</div>
      </div>`;
  }

  static bind(container) {
    if (!container) return;
    this.initGlobalDismiss();
    container.querySelectorAll('.theme-dd').forEach(dd => {
      const trig = dd.querySelector('.theme-dd-trigger');
      const menu = dd.querySelector('.theme-dd-menu');
      if (!trig || !menu) return;
      const getOpts = () => Array.from(menu.querySelectorAll('.theme-dd-opt'));
      const open = () => {
        this.closeAll(dd);
        dd.classList.add('open');
        trig.setAttribute('aria-expanded', 'true');
        this.positionMenu(dd);
      };
      const close = () => {
        dd.classList.remove('open');
        trig.setAttribute('aria-expanded', 'false');
      };

      trig.onclick = (e) => {
        e.stopPropagation();
        if (dd.classList.contains('open')) close();
        else open();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
      trig.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!dd.classList.contains('open')) open();
          const opts = getOpts();
          const active = opts.find(o => o.classList.contains('active'));
          (active || (e.key === 'ArrowUp' ? opts[opts.length - 1] : opts[0])).focus();
        } else if (e.key === 'Escape' && dd.classList.contains('open')) {
          e.preventDefault();
          close();
        }
      });
      menu.addEventListener('keydown', (e) => {
        const opts = getOpts();
        const idx = opts.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); opts[(idx + 1) % opts.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); opts[(idx - 1 + opts.length) % opts.length].focus(); }
        else if (e.key === 'Home') { e.preventDefault(); opts[0].focus(); }
        else if (e.key === 'End') { e.preventDefault(); opts[opts.length - 1].focus(); }
        else if (e.key === 'Escape') { e.preventDefault(); close(); trig.focus(); }
        else if (e.key === 'Tab') { close(); }
      });
      getOpts().forEach(opt => {
        opt.onclick = (e) => {
          e.stopPropagation();
          this.set(opt.getAttribute('data-theme-pick'));
          close();
          if (typeof AudioSys !== 'undefined') AudioSys.playClick();
        };
      });
    });
  }
}

UiThemes.apply(UiThemes.get());
window.UiThemes = UiThemes;
