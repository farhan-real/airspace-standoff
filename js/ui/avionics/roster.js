/**
 * AIRSPACE STANDOFF: Avionics Flight Roster Submodule
 * Differential DOM rendering of flight-units-list with zero mobile flickering and no radar camera jumping on selection
 */

class AvionicsRosterDisplay {
  constructor(avionicsUI) {
    this.ui = avionicsUI;
    this.game = avionicsUI.game;
    this.cachedRosterIds = '';
    this.cardElementsMap = new Map();
  }

  renderFlightRoster() {
    const listEl = document.getElementById('flight-units-list');
    if (!listEl) return;

    const workspace = document.getElementById('cockpit-workspace');
    const fleetPane = document.getElementById('pane-fleet');
    const isMobile = (window.innerWidth <= 1024);
    if (isMobile && fleetPane && !fleetPane.classList.contains('drawer-open')) {
      return;
    }
    if (!isMobile && workspace && workspace.classList.contains('fleet-collapsed')) {
      return;
    }

    const roster = (this.game.currentPvpCommander === 'friendly') ? this.game.alliedAircraft : this.game.hostileAircraft;
    const currentIds = roster.map(a => `${a.id}:${Math.round(a.hp)}`).join(',');

    if (this.cachedRosterIds !== currentIds || listEl.children.length !== roster.length) {
      this.cachedRosterIds = currentIds;
      listEl.replaceChildren();
      this.cardElementsMap.clear();

      roster.forEach((a) => {
        const card = document.createElement('div');
        card.id = 'flight-card-' + a.id;
        card.className = 'flight-card' + (a.team === 'hostile' ? ' team-red' : '');

        const rawCallsign = a.callsign || 'PILOT';
        const callsignText = String(rawCallsign).replace(/<[^>]*>/g, '');
        const specText = a.spec ? (a.spec.name || a.spec.id || 'JET') : 'JET';
        const isBlue = (a.team === 'friendly');

        const machNum = (a.speed || 0.85);
        const sOpt = a.getOptimalCornerSpeed();
        const spdColor = this.ui.getSpeedColor(machNum, sOpt, a.effectiveMaxSpeed || 1.0);
        const altColor = this.ui.getAltColor(a.altFt || 30000);
        const loadColor = this.ui.getLoadColor(a.Wr || 0);
        const displayHp = a.hp > 0.05 ? Math.max(1, Math.round(a.hp)) : 0;
        const hpColor = displayHp <= 1 ? 'var(--stat-tier-5)' : (displayHp <= 2 ? 'var(--stat-tier-4)' : 'var(--stat-tier-2)');
        const payloadPercent = Math.round((a.Wr || 0) * 100);
        const teamColor = a.isAce ? 'var(--md-secondary)' : (isBlue ? 'var(--md-primary)' : 'var(--md-error)');

        card.innerHTML = `
          <div class="tcard-top">
            <span class="tcard-callsign" style="color:${teamColor};">${callsignText} <i class="tcard-model">[${specText}]</i></span>
            <span class="tcard-hp">${displayHp} / ${a.maxHp} HP</span>
          </div>
          <div class="tcard-hp-bar"><div class="tcard-hp-fill" style="transform:translateX(${Math.max(0, Math.min(100, (a.hp / a.maxHp) * 100)) - 100}%);background:${hpColor};"></div></div>
          <div class="tcard-metrics">
            <div class="tcard-metric-cell"><span>SPD:</span><b class="tcard-spd" style="color:${spdColor};">M ${machNum.toFixed(2)}</b></div>
            <div class="tcard-metric-cell"><span>ALT:</span><b class="tcard-alt" style="color:${altColor};">FL${Math.round((a.altFt || 30000) / 100)}</b></div>
            <div class="tcard-metric-cell"><span>PAYLOAD:</span><b class="tcard-load" style="color:${loadColor};">${payloadPercent}%</b></div>
            <div class="tcard-metric-cell"><span>STATUS:</span><b class="tcard-status" style="color:var(--md-primary);">COMBAT</b></div>
          </div>`;

        card.onclick = () => {
          if (a.hp > 0.05) {
            this.game.activeUnit = a;
            if (this.game.radar) {
              this.game.radar.trackingUnit = null;
              if (this.game.radar.cam) this.game.radar.cam.trackingUnit = null;
            }
            this.renderFlightRoster();
            this.ui.updateActiveUnitMFD();
            if (typeof AudioSys !== 'undefined') AudioSys.playClick();
            if (fleetPane) fleetPane.classList.remove('drawer-open');
            if (this.game.controls && typeof this.game.controls.syncFleetToggleButton === 'function') {
              this.game.controls.syncFleetToggleButton();
            }
          }
        };

        listEl.appendChild(card);

        this.cardElementsMap.set(a.id, {
          card,
          hpEl: card.querySelector('.tcard-hp'),
          hpFill: card.querySelector('.tcard-hp-fill'),
          spdEl: card.querySelector('.tcard-spd'),
          altEl: card.querySelector('.tcard-alt'),
          loadEl: card.querySelector('.tcard-load'),
          statusEl: card.querySelector('.tcard-status'),
          csEl: card.querySelector('.tcard-callsign'),
          lastMach: null,
          lastAlt: null,
          lastWr: null,
          lastStatus: null,
          lastHp: null
        });
      });
    }

    roster.forEach((a) => {
      let cached = this.cardElementsMap.get(a.id);
      if (!cached) {
        const card = document.getElementById('flight-card-' + a.id);
        if (!card) return;
        cached = {
          card,
          hpEl: card.querySelector('.tcard-hp'),
          hpFill: card.querySelector('.tcard-hp-fill'),
          spdEl: card.querySelector('.tcard-spd'),
          altEl: card.querySelector('.tcard-alt'),
          loadEl: card.querySelector('.tcard-load'),
          statusEl: card.querySelector('.tcard-status'),
          csEl: card.querySelector('.tcard-callsign'),
          lastMach: null,
          lastAlt: null,
          lastWr: null,
          lastStatus: null,
          lastHp: null
        };
        this.cardElementsMap.set(a.id, cached);
      }

      const isSelected = this.game.activeUnit && this.game.activeUnit.id === a.id;
      cached.card.classList.toggle('selected', isSelected);
      cached.card.classList.toggle('destroyed', a.hp <= 0.05);

      const machNum = a.speed || 0.85;
      const sOpt = a.getOptimalCornerSpeed();
      const displayHp = a.hp > 0.05 ? Math.max(1, Math.round(a.hp)) : 0;
      const payloadPercent = Math.round((a.Wr || 0) * 100);
      const curStatus = a.isRTB ? 'RTB' : (a.activeManeuverTimer > 0 ? 'EVADE' : 'COMBAT');
      const curAltFL = Math.round((a.altFt || 30000) / 100);

      if (cached.lastHp !== displayHp) {
        cached.lastHp = displayHp;
        if (cached.hpEl) {
          cached.hpEl.textContent = `${displayHp} / ${a.maxHp} HP`;
          cached.hpEl.style.color = displayHp <= 1 ? 'var(--stat-tier-5)' : (displayHp <= 2 ? 'var(--stat-tier-4)' : 'var(--stat-tier-2)');
        }
        if (cached.hpFill) {
          cached.hpFill.style.transform = `translateX(${Math.max(0, Math.min(100, (a.hp / a.maxHp) * 100)) - 100}%)`;
          cached.hpFill.style.background = displayHp <= 1 ? 'var(--stat-tier-5)' : (displayHp <= 2 ? 'var(--stat-tier-4)' : 'var(--stat-tier-2)');
        }
      }

      if (cached.lastMach !== machNum.toFixed(2)) {
        cached.lastMach = machNum.toFixed(2);
        if (cached.spdEl) {
          cached.spdEl.textContent = `M ${cached.lastMach}`;
          cached.spdEl.style.color = this.ui.getSpeedColor(machNum, sOpt, a.effectiveMaxSpeed || 1.0);
        }
      }

      if (cached.lastAlt !== curAltFL) {
        cached.lastAlt = curAltFL;
        if (cached.altEl) {
          cached.altEl.textContent = `FL${curAltFL}`;
          cached.altEl.style.color = this.ui.getAltColor(a.altFt || 30000);
        }
      }

      if (cached.lastWr !== payloadPercent) {
        cached.lastWr = payloadPercent;
        if (cached.loadEl) {
          cached.loadEl.textContent = `${payloadPercent}%`;
          cached.loadEl.style.color = this.ui.getLoadColor(a.Wr || 0);
        }
      }

      if (cached.lastStatus !== curStatus) {
        cached.lastStatus = curStatus;
        if (cached.statusEl) {
          cached.statusEl.textContent = curStatus;
          cached.statusEl.style.color = a.isRTB ? 'var(--stat-tier-2)' : (a.activeManeuverTimer > 0 ? 'var(--stat-tier-5)' : 'var(--md-primary)');
        }
      }
    });
  }
}

window.AvionicsRosterDisplay = AvionicsRosterDisplay;