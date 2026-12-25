/**
 * AIRSPACE STANDOFF: Procurement Specifications Coordinator & Tag-Only Tooltip Engine
 */

class ProcurementSpecs {
  constructor(procurementManager) {
    this.pm = procurementManager;
    this.tooltipEl = null;
    this._inspectModalBound = false;
    this.initHoverTooltips();
  }

  ensureModal() {
    if (document.getElementById('system-inspect-modal')) return;
    if (window.ModalDialogTemplates && typeof window.ModalDialogTemplates.ensure === 'function') {
      window.ModalDialogTemplates.ensure('system-inspect-modal');
    }
    this.bindInspectModalEvents();
  }

  bindInspectModalEvents() {
    if (this._inspectModalBound) return;
    this._inspectModalBound = true;
    const cBtn = document.getElementById('btn-close-inspect');
    if (cBtn) {
      cBtn.onclick = () => {
        const m = document.getElementById('system-inspect-modal');
        if (m) {
          m.classList.remove('active');
          if (this.pm.game.controls) this.pm.game.controls.autoUnpauseOnDialogClose();
        }
      };
    }
  }

  initHoverTooltips() {
    let tooltip = document.getElementById('hud-floating-tooltip');
    if (!tooltip && document.body) {
      tooltip = document.createElement('div');
      tooltip.id = 'hud-floating-tooltip';
      tooltip.className = 'hud-tooltip-box';
      tooltip.setAttribute('role', 'tooltip');
      document.body.appendChild(tooltip);
    } else if (tooltip && !tooltip.hasAttribute('role')) {
      tooltip.setAttribute('role', 'tooltip');
    }
    this.tooltipEl = tooltip;

    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      document.body.classList.add('has-touch');
    }

    document.addEventListener('click', (e) => {
      const tagTarget = e.target.closest('[data-tag-tooltip]');
      if (tagTarget) {
        e.stopPropagation();
        const title = tagTarget.getAttribute('data-tag-title') || 'SYSTEM SPECIFICATION';
        const desc = tagTarget.getAttribute('data-tag-tooltip');
        if (desc) {
          const html = `
            <div class="tt-touch-close-bar">
              <span class="tt-touch-title">SYSTEM DATA</span>
              <button type="button" class="tt-touch-close-btn"><img src="icons/close.svg" width="9" height="9" alt="Close" style="vertical-align:middle;margin-right:2px;"> CLOSE</button>
            </div>
            <div class="tt-header-row"><span class="tt-title">${title}</span></div>
            <div class="tt-footer-desc">${desc}</div>`;
          this.showTooltip(html, e, true);
        }
        return;
      }

      if (this.tooltipEl && this.tooltipEl.style.display === 'block') {
        if (!e.target.closest('#hud-floating-tooltip')) this.hideTooltip();
      }
    });

    document.addEventListener('mouseover', (e) => {
      if (document.body.classList.contains('has-touch') && this.tooltipEl.classList.contains('touch-pinned')) return;
      const tagTarget = e.target.closest('[data-tag-tooltip]');
      if (tagTarget) {
        const title = tagTarget.getAttribute('data-tag-title') || 'SYSTEM SPECIFICATION';
        const desc = tagTarget.getAttribute('data-tag-tooltip');
        if (desc) {
          const html = `<div class="tt-header-row"><span class="tt-title">${title}</span></div><div class="tt-footer-desc">${desc}</div>`;
          this.showTooltip(html, e, false);
        }
      }
    });

    document.addEventListener('mousemove', (e) => {
      if (this.tooltipEl && this.tooltipEl.style.display === 'block' && !this.tooltipEl.classList.contains('touch-pinned')) {
        this.positionTooltip(e);
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (this.tooltipEl && this.tooltipEl.classList.contains('touch-pinned')) return;
      if (e.target.closest('[data-tag-tooltip]')) {
        this.hideTooltip();
      }
    });

    document.addEventListener('focusin', (e) => {
      if (document.body.classList.contains('has-touch') && this.tooltipEl && this.tooltipEl.classList.contains('touch-pinned')) return;
      const tagTarget = e.target.closest && e.target.closest('[data-tag-tooltip]');
      if (tagTarget) {
        const title = tagTarget.getAttribute('data-tag-title') || 'SYSTEM SPECIFICATION';
        const desc = tagTarget.getAttribute('data-tag-tooltip');
        if (desc) {
          const html = `<div class="tt-header-row"><span class="tt-title">${title}</span></div><div class="tt-footer-desc">${desc}</div>`;
          this.showTooltip(html, e, false);
        }
      }
    });

    document.addEventListener('focusout', (e) => {
      if (this.tooltipEl && this.tooltipEl.classList.contains('touch-pinned')) return;
      if (e.target.closest && e.target.closest('[data-tag-tooltip]')) {
        this.hideTooltip();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.tooltipEl && this.tooltipEl.style.display === 'block') {
        e.preventDefault();
        e.stopPropagation();
        this.hideTooltip();
      }
    });
  }

  showTooltip(html, e, isTouch = false) {
    if (!this.tooltipEl || !html) return;
    this.tooltipEl.innerHTML = html;
    this.tooltipEl.classList.toggle('touch-pinned', Boolean(isTouch));
    this.tooltipEl.style.display = 'block';
    this.positionTooltip(e);

    const closeBtn = this.tooltipEl.querySelector('.tt-touch-close-btn');
    if (closeBtn) closeBtn.onclick = () => this.hideTooltip();
  }

  hideTooltip() {
    if (this.tooltipEl) {
      this.tooltipEl.style.display = 'none';
      this.tooltipEl.classList.remove('touch-pinned');
    }
  }

  positionTooltip(e) {
    if (!this.tooltipEl) return;
    if (document.body.classList.contains('has-touch') && this.tooltipEl.classList.contains('touch-pinned') && window.innerWidth <= 1024) return;
    const pad = 16;
    const tipW = this.tooltipEl.offsetWidth || 340;
    const tipH = this.tooltipEl.offsetHeight || 220;
    let anchorX = (e && typeof e.clientX === 'number') ? e.clientX : null;
    let anchorY = (e && typeof e.clientY === 'number') ? e.clientY : null;
    if ((anchorX === null || anchorY === null) && e && e.target && typeof e.target.getBoundingClientRect === 'function') {
      const r = e.target.getBoundingClientRect();
      anchorX = r.left;
      anchorY = r.bottom;
    }
    const cx = anchorX !== null ? anchorX : 100;
    const cy = anchorY !== null ? anchorY : 100;
    let x = cx + pad;
    let y = cy + pad;
    if (x + tipW > window.innerWidth - 12) x = cx - tipW - pad;
    if (y + tipH > window.innerHeight - 12) y = cy - tipH - pad;
    this.tooltipEl.style.left = `${Math.round(Math.max(8, Math.min(x, window.innerWidth - tipW - 8)))}px`;
    this.tooltipEl.style.top = `${Math.round(Math.max(8, Math.min(y, window.innerHeight - tipH - 8)))}px`;
  }

  openInspectModal(type, id) {
    if (!type || !id) return;
    this.hideTooltip();
    const router = this.pm && this.pm.router;
    const useScreen = Boolean(router && document.getElementById('screen-specs'));
    if (useScreen) {
      router.openFromAnywhere('specs');
    } else {
      this.ensureModal();
    }
    const modal = useScreen ? document.getElementById('screen-specs') : document.getElementById('system-inspect-modal');
    const titleEl = document.getElementById('inspect-modal-title');
    const bodyEl = document.getElementById('inspect-modal-body');
    const renderer = window.SpecsModalRenderer;
    if (!modal || !bodyEl || !renderer) return;

    const closeInspect = () => {
      if (useScreen) {
        router.back('squadron');
      } else {
        modal.classList.remove('active');
        if (window.Game && window.Game.controls) window.Game.controls.autoUnpauseOnDialogClose();
      }
    };

    const closeBtn = document.getElementById('btn-close-inspect');
    if (closeBtn) closeBtn.onclick = closeInspect;

    if (!useScreen && window.Game && window.Game.controls) window.Game.controls.autoPauseOnDialogOpen();

    const guns = window.AUTOCANNONS_CATALOG || {};
    const weapons = window.WEAPONS_CATALOG || {};
    const aircraft = window.AIRCRAFT_CATALOG || {};
    const upgrades = window.UPGRADES_CATALOG || {};

    if (type === 'airframe') {
      const a = aircraft[id];
      if (!a) return;
      titleEl.textContent = a.name || id;
      bodyEl.innerHTML = renderer.renderAirframe(a, guns);
      const btn = bodyEl.querySelector('#inspect-btn-req');
      if (btn) btn.onclick = () => { this.pm.addAirframe(a.id); btn.textContent = 'Added'; };
      this.syncInspectFooter(bodyEl);
      if (!useScreen) modal.classList.add('active');
      return;
    }
    if (type === 'weapon') {
      const w = weapons[id];
      if (!w) return;
      titleEl.textContent = w.name || id;
      bodyEl.innerHTML = renderer.renderWeapon(w);
      const selBtn = bodyEl.querySelector('#inspect-btn-sel');
      if (selBtn) selBtn.onclick = () => {
        this.pm.equipItemDirectly({ type: 'weapon', id: w.id, name: w.name });
        closeInspect();
      };
      this.syncInspectFooter(bodyEl);
      if (!useScreen) modal.classList.add('active');
      return;
    }
    if (type === 'gun') {
      const g = guns[id] || guns['M61A2'];
      if (!g) return;
      titleEl.textContent = g.name || id;
      bodyEl.innerHTML = renderer.renderGun(g);
      this.syncInspectFooter(bodyEl);
      if (!useScreen) modal.classList.add('active');
      return;
    }
    if (type === 'upgrade') {
      const u = upgrades[id];
      if (!u) return;
      titleEl.textContent = u.name || id;
      bodyEl.innerHTML = renderer.renderUpgrade(u);
      const selUpg = bodyEl.querySelector('#inspect-btn-sel-upg');
      if (selUpg) selUpg.onclick = () => {
        this.pm.equipItemDirectly({ type: 'upgrade', id: u.id, name: u.name });
        closeInspect();
      };
      this.syncInspectFooter(bodyEl);
      if (!useScreen) modal.classList.add('active');
      return;
    }
    if (type === 'lead') {
      const a = aircraft[id];
      if (!a) return;
      titleEl.textContent = `Flight Lead: ${a.name || id}`;
      bodyEl.innerHTML = renderer.renderLeadBuffs ? renderer.renderLeadBuffs(a) : '';
      this.syncInspectFooter(bodyEl);
      if (!useScreen) modal.classList.add('active');
      return;
    }
    if (type === 'civilian') {
      const pool = window.CIVILIAN_FLIGHTS || [];
      const c = pool.find(f => f.code === id || f.name === id) || { code: id, name: id, speedMach: 0.78, altFt: 36000, rcs: 25.0 };
      titleEl.textContent = `Civilian Airliner: ${c.code || id}`;
      bodyEl.innerHTML = renderer.renderCivilian ? renderer.renderCivilian(c) : '';
      this.syncInspectFooter(bodyEl);
      if (!useScreen) modal.classList.add('active');
      return;
    }
    if (type === 'surface') {
      let surf = (window.Game && window.Game.surfaceUnits) ? window.Game.surfaceUnits.find(u => u.type === id || u.name === id) : null;
      if (!surf && typeof SurfaceUnit !== 'undefined') surf = new SurfaceUnit(id, 'hostile', 0, 0);
      const s = surf || { type: id, name: id, hp: 6, maxHp: 6, desc: 'Surface tactical air-defense battery or logistics facility.' };
      titleEl.textContent = s.name || s.type || id;
      bodyEl.innerHTML = renderer.renderSurfaceUnit ? renderer.renderSurfaceUnit(s) : '';
      this.syncInspectFooter(bodyEl);
      if (!useScreen) modal.classList.add('active');
    }
  }

  syncInspectFooter(bodyEl) {
    const footerEl = document.getElementById('inspect-modal-footer');
    if (bodyEl) bodyEl.scrollTop = 0;
    if (!footerEl) return;
    footerEl.replaceChildren();
    const bar = bodyEl ? bodyEl.querySelector('.inspect-action-bar') : null;
    if (bar) {
      footerEl.appendChild(bar);
      footerEl.classList.remove('hidden');
    } else {
      footerEl.classList.add('hidden');
    }
  }
}

window.ProcurementSpecs = ProcurementSpecs;