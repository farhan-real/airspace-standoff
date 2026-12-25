/**
 * js/ui/screens/shell.js - Persistent M3 Expressive Navigation Rail (desktop) / Bottom Bar (mobile).
 */

class ScreenShell {
  static ICONS = {
    home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    mission: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    squadron: '<path d="M12 4l2.5 5.5 6 .6-4.5 4 1.3 5.9L12 17l-5.3 3 1.3-5.9-4.5-4 6-.6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    aircraft: '<path d="M12 3l1.8 6.2L20 12.5l-1 1.5-5.2-1.3-.4 4.2 2.2 1.8-.6 1.3-3-1-3 1-.6-1.3 2.2-1.8-.4-4.2L5 14l-1-1.5 6.2-3.3z" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>',
    configure: '<path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12M20 17h0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="7" r="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="18" cy="17" r="2" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    start: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
    more: '<circle cx="6" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="18" cy="12" r="1.7" fill="currentColor"/>'
  };

  static DESTS = [
    { id: 'home', label: 'Home' },
    { id: 'mission', label: 'Mission' },
    { id: 'squadron', label: 'Squadron', hasBadge: true },
    { id: 'aircraft', label: 'Buy' },
    { id: 'configure', label: 'Configure' }
  ];

  static mount(router, pm) {
    const rail = document.getElementById('nav-rail');
    if (!rail) return;

    const destButtons = this.DESTS.map(d => `
      <button type="button" class="nav-dest" data-nav-target="${d.id}" aria-label="${d.label}">
        <span class="nav-indicator">
          <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">${this.ICONS[d.id]}</svg>
          ${d.hasBadge ? '<span id="nav-squad-badge" class="nav-badge empty">0</span>' : ''}
        </span>
        <span>${d.label}</span>
      </button>
    `).join('');

    rail.innerHTML = `
      <button type="button" class="nav-rail-brand" data-nav-target="home" title="Airspace Standoff" aria-label="Airspace Standoff Home">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/>
          <path d="M12 12l5.5-5.5M12 4v2M12 18v2M4 12h2M18 12h2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
          <circle cx="12" cy="12" r="2" fill="currentColor"/>
        </svg>
      </button>
      <div class="nav-items">${destButtons}
        <button type="button" class="nav-dest nav-more-btn" id="btn-nav-more" aria-label="More options">
          <span class="nav-indicator">
            <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">${this.ICONS.more}</svg>
            <span id="nav-more-dot" class="nav-badge empty">!</span>
          </span>
          <span>More</span>
        </button>
        <button type="button" id="btn-nav-start" class="nav-start-btn" title="Start Sortie" aria-label="Start Sortie">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">${this.ICONS.start}</svg>
          <span>Start</span>
        </button>
      </div>
      <div class="nav-rail-spacer"></div>
      <div class="nav-rail-utils">
        <button type="button" id="btn-proc-update" class="nav-util-btn update-btn hidden" title="Reload to apply downloaded update" aria-label="Update Ready">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v10M8 11l4 4 4-4M5 19h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button type="button" id="btn-proc-leaderboard" class="nav-util-btn" title="Leaderboard" aria-label="Leaderboard">
          <img src="icons/leaderboard.svg" width="17" height="17" alt="">
        </button>
        <button type="button" id="btn-open-glossary" class="nav-util-btn" title="Flight Manual" aria-label="Flight Manual">
          <img src="icons/manual.svg" width="17" height="17" alt="">
        </button>
        <button type="button" id="btn-proc-settings" class="nav-util-btn" title="Settings" aria-label="Settings">
          <img src="icons/settings.svg" width="17" height="17" alt="">
        </button>
        <button type="button" id="btn-proc-fullscreen" class="nav-util-btn" title="Toggle Fullscreen" aria-label="Toggle Fullscreen">
          <img src="icons/fullscreen.svg" width="17" height="17" alt="">
        </button>
      </div>
    `;

    rail.querySelectorAll('[data-nav-target]').forEach(btn => {
      btn.onclick = () => {
        const target = btn.getAttribute('data-nav-target');
        if (target) {
          router.go(target);
          if (typeof AudioSys !== 'undefined') AudioSys.playClick();
        }
      };
    });

    const startBtn = document.getElementById('btn-nav-start');
    if (startBtn) {
      startBtn.onclick = () => {
        if (pm && typeof pm.handleScrambleClick === 'function') {
          pm.handleScrambleClick();
          if (typeof AudioSys !== 'undefined') AudioSys.playClick();
        }
      };
    }

    const bindUtil = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onclick = (e) => { e.preventDefault(); fn(e); };
    };
    bindUtil('btn-proc-leaderboard', () => {
      if (typeof LeaderboardUI !== 'undefined' && typeof LeaderboardUI.open === 'function') {
        LeaderboardUI.open();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      }
    });
    bindUtil('btn-open-glossary', (e) => {
      if (typeof window.openFlightManual === 'function') window.openFlightManual(e);
    });
    bindUtil('btn-proc-settings', () => {
      if (pm && pm.game && pm.game.settings && typeof pm.game.settings.open === 'function') pm.game.settings.open();
    });

    const fsBtn = document.getElementById('btn-proc-fullscreen');
    if (fsBtn && pm && pm.game && pm.game.controls && pm.game.controls.fullscreen) {
      pm.game.controls.fullscreen.bindElement(fsBtn);
    }

    this.ensureMoreSheet(router, pm);

    const moreBtn = document.getElementById('btn-nav-more');
    if (moreBtn) {
      moreBtn.onclick = () => {
        const sheet = document.getElementById('mobile-more-sheet');
        if (sheet) sheet.classList.remove('hidden');
        this.syncUpdateUi();
      };
    }

    if (!document._shellEscBound) {
      document._shellEscBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const sheet = document.getElementById('mobile-more-sheet');
        if (sheet && !sheet.classList.contains('hidden')) { sheet.classList.add('hidden'); return; }
        const activeModals = document.querySelectorAll('.modal-backdrop.active');
        for (const el of activeModals) { if (el.id !== 'procurement-modal') return; }
        const proc = document.getElementById('procurement-modal');
        if (!proc || !proc.classList.contains('active') || proc.classList.contains('hidden')) return;
        if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
        if (router.combatOverlayReturn) {
          router.closeCombatOverlay();
          if (typeof AudioSys !== 'undefined') AudioSys.playClick();
          return;
        }
        if (router.current !== 'home') {
          router.back('home');
          if (typeof AudioSys !== 'undefined') AudioSys.playClick();
        }
      });
    }

    this.syncActive(router.current);
    this.syncBadge(pm.game ? (pm.game.procurementSquadron || []).length : 0);
    this.syncStartButton(pm.game);
    this.syncUpdateUi();
  }

  static ensureMoreSheet(router, pm) {
    if (document.getElementById('mobile-more-sheet')) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div id="mobile-more-sheet" class="mobile-more-backdrop hidden" role="dialog" aria-modal="true" aria-label="More menu">
        <div class="mobile-more-sheet">
          <div class="mobile-more-title">Menu</div>
          <button type="button" class="mobile-more-item primary hidden" id="mob-more-update"><span>Update Ready (Reload)</span></button>
          <button type="button" class="mobile-more-item" id="mob-more-ordnance"><span>Buy Ordnance &amp; Systems</span></button>
          <button type="button" class="mobile-more-item" id="mob-more-leaderboard"><span>Leaderboard</span></button>
          <button type="button" class="mobile-more-item" id="mob-more-manual"><span>Flight Manual</span></button>
          <button type="button" class="mobile-more-item" id="mob-more-settings"><span>Settings &amp; Controls</span></button>
          <button type="button" class="mobile-more-item" id="mob-more-fullscreen"><span>Toggle Fullscreen</span></button>
          <button type="button" class="mobile-more-item" id="mob-more-close"><span>Close</span></button>
        </div>
      </div>`);

    const sheet = document.getElementById('mobile-more-sheet');
    const close = () => sheet.classList.add('hidden');
    sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
    document.getElementById('mob-more-close').onclick = close;
    document.getElementById('mob-more-ordnance').onclick = () => { close(); router.go('ordnance'); };
    document.getElementById('mob-more-leaderboard').onclick = () => { close(); router.openFromAnywhere('leaderboard'); };
    document.getElementById('mob-more-manual').onclick = () => { close(); router.openFromAnywhere('manual'); };
    document.getElementById('mob-more-settings').onclick = () => { close(); router.openFromAnywhere('settings'); };
    document.getElementById('mob-more-fullscreen').onclick = () => {
      close();
      if (pm && pm.game && pm.game.controls && pm.game.controls.fullscreen) pm.game.controls.fullscreen.toggle();
    };
    document.getElementById('mob-more-update').onclick = () => {
      close();
      if (window.PwaController) window.PwaController.applyUpdate(true);
    };
  }

  static syncUpdateUi() {
    const ready = Boolean(window.PwaController && window.PwaController.isUpdateReady());
    const dot = document.getElementById('nav-more-dot');
    const mobUpd = document.getElementById('mob-more-update');
    if (dot) dot.classList.toggle('empty', !ready);
    if (mobUpd) mobUpd.classList.toggle('hidden', !ready);
  }

  static syncStartButton(game) {
    const btn = document.getElementById('btn-nav-start');
    if (!btn || !game) return;
    const editorRandom = Boolean(window.MissionEditor && window.MissionEditor.canProvideRandomSquadron(game));
    const count = (game.procurementSquadron || []).length;
    const maxUnits = game.getMaxSquadronSize();
    const isOver = game.budgetRemaining < 0;
    const isOverCap = count > maxUnits;
    const ready = editorRandom || (count > 0 && !isOver && !isOverCap);
    btn.classList.toggle('blocked', !ready);
    btn.title = ready
      ? 'Start Sortie'
      : (count === 0 ? 'Add at least 1 aircraft first' : (isOverCap ? 'Squadron limit exceeded' : 'Over budget'));
    btn.setAttribute('aria-label', btn.title);
  }

  static syncActive(screenId) {
    let mapped = screenId;
    if (screenId === 'acpresets' || screenId === 'sqpresets' || screenId === 'saveload' || screenId === 'specs') mapped = 'squadron';
    if (screenId === 'ordnance') mapped = 'aircraft';
    if (screenId === 'editor') mapped = 'mission';
    document.querySelectorAll('.nav-dest').forEach(btn => {
      const isActive = btn.getAttribute('data-nav-target') === mapped;
      btn.classList.toggle('active', isActive);
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    const utilMap = {
      'btn-proc-leaderboard': screenId === 'leaderboard',
      'btn-open-glossary': screenId === 'manual',
      'btn-proc-settings': screenId === 'settings'
    };
    Object.entries(utilMap).forEach(([id, on]) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('active', on);
    });
  }

  static syncBadge(count) {
    const badge = document.getElementById('nav-squad-badge');
    if (!badge) return;
    const n = Number(count || 0);
    badge.textContent = String(n);
    badge.classList.toggle('empty', n <= 0);
  }
}

window.ScreenShell = ScreenShell;
