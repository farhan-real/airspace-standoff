/**
 * js/ui/cards/updater.js - Real-time pylon status, Pk bar, and sensor pod indicator updater.
 */

class PylonCardUpdater {
  static updatePylons(pylonBay, targetContainer, activeUnit, validTarget, isMobile) {
    const curGame = pylonBay.currentGame;
    const clouds = (curGame && curGame.simulation && curGame.simulation.weatherClouds) || [];
    const cards = targetContainer.querySelectorAll('.pylon-item-card, .mob-compact-pylon');
    const tokenCost = window.CONFIG.TOKEN_ACTION_COST;
    const curTokens = curGame ? curGame.getCurrentCommanderTokenBucket() : 8.0;

    cards.forEach(cardEl => {
      const idx = parseInt(cardEl.dataset.pylonIdx || cardEl.getAttribute('data-pylon-idx'), 10);
      if (isNaN(idx)) return;
      const item = activeUnit.equippedWeapons[idx];
      if (!item || !item.weapon) return;
      const w = item.weapon;

      const ammoTag = cardEl.querySelector('.pylon-ammo-counter');
      if (ammoTag) {
        const expectedAmmo = (w.isJammerPod || w.isTargetingPod) ? 'ACTIVE' : (isMobile ? `${item.ammo}/${item.maxAmmo}` : `${item.ammo} / ${item.maxAmmo}`);
        if (ammoTag.textContent !== expectedAmmo) ammoTag.textContent = expectedAmmo;
      }

      const pkTag = cardEl.querySelector('.pk-value-tag');
      const pkFill = cardEl.querySelector('.pk-progress-fill');
      const fireBtn = cardEl.querySelector('.btn-fire-pylon');

      const pkResult = Physics.calcPk(w, activeUnit, validTarget, clouds);
      const currentPk = (typeof pkResult.pk === 'number' && !isNaN(pkResult.pk)) ? pkResult.pk : 0;

      if (pkTag) {
        let expectedTag = '';
        let expectedColor = 'var(--md-on-surface-variant)';

        if (w.isJammerPod) {
          expectedTag = isMobile ? '[ECM]' : 'ACTIVE: [ECM]';
          expectedColor = 'var(--md-primary)';
        } else if (w.isTargetingPod) {
          if (w.grantsESM) {
            expectedTag = isMobile ? '[ESM]' : 'ACTIVE: [ESM / ELINT]';
            expectedColor = 'var(--md-tertiary)';
          } else if (w.grantsIRST && w.a2aPkBonus > 0) {
            expectedTag = isMobile ? '[A2A IRST]' : `ACTIVE: [IRST +${Math.round(w.a2aPkBonus * 100)}% A2A]`;
            expectedColor = 'var(--md-primary)';
          } else if (w.grantsIRST && w.a2gPkBonus <= 0) {
            expectedTag = isMobile ? '[IRST]' : 'ACTIVE: [PASSIVE IRST]';
            expectedColor = 'var(--md-primary)';
          } else {
            expectedTag = isMobile ? '[TGP]' : `ACTIVE: [TGP +${Math.round((w.a2gPkBonus || 0) * 100)}%]`;
            expectedColor = 'var(--stat-tier-2)';
          }
        } else if (w.isDecoy || w.isDecoyDrone) {
          expectedTag = isMobile ? '[DECOY]' : 'DEFENSE: [DECOY]';
          expectedColor = 'var(--md-secondary)';
        } else if (w.isGunpod || w.category === 'GUN') {
          expectedTag = isMobile ? '[GUNPOD]' : 'BATTERY: [GUNPOD]';
          expectedColor = 'var(--md-tertiary)';
        } else if (w.isLaser) {
          expectedTag = isMobile ? '[DEW]' : 'DIRECT: [DEW]';
          expectedColor = 'var(--md-primary)';
        } else {
          const seeker = w.seeker;
          const mixedTag = pkResult.hasMixedSeekers ? ' [MIXED +25%]' : '';
          expectedTag = isMobile ? `[${seeker}]${mixedTag}` : `HOMING: [${seeker}]${mixedTag}`;
          const seekerColors = {
            'ARH': 'var(--md-primary)', 'IIR': 'var(--stat-tier-2)', 'EO': 'var(--md-primary)', 'OPT': 'var(--md-primary)',
            'PASSIVE_RADAR': 'var(--md-tertiary)', 'GPS_INS': 'var(--md-on-surface-variant)', 'INS': 'var(--md-secondary)', 'LASER': 'var(--stat-tier-2)',
            'MMW': 'var(--md-secondary)', 'MMW_IIR': 'var(--md-secondary)', 'UNGUIDED': 'var(--stat-tier-4)', 'DIRECT_FIRE': 'var(--md-tertiary)'
          };
          expectedColor = pkResult.hasMixedSeekers ? 'var(--stat-tier-2)' : (seekerColors[seeker] || 'var(--md-on-surface-variant)');
        }

        if (pkTag.textContent !== expectedTag) pkTag.textContent = expectedTag;
        if (pkTag.style.color !== expectedColor) pkTag.style.color = expectedColor;
      }

      if (w.isJammerPod) {
        if (pkFill) pkFill.style.clipPath = `inset(0 ${100 - Math.round(w.jamEfficiency * 100)}% 0 0 round 9999px)`;
        if (fireBtn && !fireBtn.disabled) { fireBtn.disabled = true; fireBtn.textContent = 'ECM ACTIVE'; }
        return;
      }

      if (w.isTargetingPod) {
        if (pkFill) { pkFill.style.clipPath = 'inset(0 0% 0 0 round 9999px)'; pkFill.style.background = w.grantsESM ? 'var(--md-tertiary)' : (w.grantsIRST && w.a2aPkBonus > 0 ? 'var(--md-primary)' : 'var(--stat-tier-2)'); }
        if (fireBtn && !fireBtn.disabled) {
          fireBtn.disabled = true;
          fireBtn.textContent = w.grantsESM
            ? `ESM ACTIVE (${w.spotRangeKm}km)`
            : (w.grantsIRST && w.a2aPkBonus > 0
              ? `IRST ${w.irstRangeKm || 28}km (+${Math.round(w.a2aPkBonus * 100)}% A2A)`
              : (w.grantsIRST && w.a2gPkBonus <= 0 ? 'IRST TRACK ACTIVE' : `TGP RECON (${w.spotRangeKm}km)`));
        }
        return;
      }

      if (item.cooldown && item.cooldown > 0) {
        if (pkFill) pkFill.style.clipPath = 'inset(0 100% 0 0 round 9999px)';
        if (fireBtn) {
          fireBtn.disabled = true;
          const coolText = `RECHARGE (${item.cooldown.toFixed(1)}s)`;
          if (fireBtn.textContent !== coolText) fireBtn.textContent = coolText;
          fireBtn.style.color = 'var(--md-on-surface-variant)';
          fireBtn.style.borderColor = '';
        }
        return;
      }

      if (w.isDecoy || w.isDecoyDrone) {
        const hasTokens = (curTokens >= tokenCost);
        if (pkFill) pkFill.style.clipPath = item.ammo > 0 ? 'inset(0 0% 0 0 round 9999px)' : 'inset(0 100% 0 0 round 9999px)';
        if (fireBtn) {
          const isDis = (!hasTokens || item.ammo <= 0);
          if (fireBtn.disabled !== isDis) fireBtn.disabled = isDis;
          const dText = item.ammo <= 0 ? 'DEPLETED' : (hasTokens ? 'DEPLOY' : 'NEED TOK');
          if (fireBtn.textContent !== dText) fireBtn.textContent = dText;
        }
        return;
      }

      if (item.ammo <= 0) {
        if (pkFill) pkFill.style.clipPath = 'inset(0 100% 0 0 round 9999px)';
        if (fireBtn) {
          fireBtn.disabled = true;
          const depText = (item.station === 'INTERNAL') ? 'EMPTY BAY' : 'DEPLETED (JETTISONED)';
          if (fireBtn.textContent !== depText) fireBtn.textContent = depText;
          fireBtn.style.color = 'var(--md-on-surface-variant)';
          fireBtn.style.borderColor = '';
        }
        cardEl.classList.add('depleted-rack');
        return;
      }
      cardEl.classList.remove('depleted-rack');

      if (w.isGunpod || w.category === 'GUN') {
        const hasTokens = (curTokens >= tokenCost);
        if (pkFill) pkFill.style.clipPath = 'inset(0 0% 0 0 round 9999px)';
        if (fireBtn) {
          fireBtn.disabled = !hasTokens;
          const podText = hasTokens ? `POD BURST (${w.damagePerBurst} HP)` : 'NEED TOK';
          if (fireBtn.textContent !== podText) fireBtn.textContent = podText;
          fireBtn.style.color = '';
          fireBtn.style.borderColor = '';
        }
        return;
      }

      if (!validTarget) {
        if (pkFill) pkFill.style.clipPath = 'inset(0 100% 0 0 round 9999px)';
        if (fireBtn) {
          fireBtn.disabled = true;
          if (fireBtn.textContent !== 'SELECT TARGET') fireBtn.textContent = 'SELECT TARGET';
          fireBtn.style.color = 'var(--md-on-surface-variant)';
          fireBtn.style.borderColor = '';
        }
        return;
      }

      if (pkFill) {
        const nextW = `${100 - currentPk}%`;
        const nextBg = pkResult.color || 'var(--md-primary)';
        if (pkFill._lastW !== nextW) { pkFill._lastW = nextW; pkFill.style.clipPath = `inset(0 ${nextW} 0 0 round 9999px)`; }
        if (pkFill._lastBg !== nextBg) { pkFill._lastBg = nextBg; pkFill.style.background = nextBg; }
      }

      const canFire = curGame ? curGame.canFirePylon(activeUnit, item, validTarget) : false;

      if (fireBtn) {
        fireBtn.disabled = !canFire;
        let expectedBtnText = '';
        let expectedBtnColor = '';

        const trackState = (validTarget.type || validTarget.team === activeUnit.team)
          ? 'TRACKED'
          : (typeof validTarget.getTrackState === 'function'
            ? validTarget.getTrackState(curGame.currentPvpCommander)
            : ((typeof validTarget.isIdentifiedBy === 'function' ? validTarget.isIdentifiedBy(curGame.currentPvpCommander) : validTarget.isIdentified) ? 'TRACKED' : 'BOGEY'));
        const isKnown = (trackState === 'TRACKED' || trackState === 'DECAYING');
        const isStale = (trackState === 'STALE');

        if (isStale) {
          expectedBtnText = 'STALE TRACK (RE-ACQUIRE)';
          expectedBtnColor = 'var(--stat-tier-5)';
        } else if (['AIR ONLY', 'GROUND ONLY', 'IMMUNE', 'TOO CLOSE', 'OUT OF RANGE', 'OFF BORESIGHT'].includes(pkResult.label)) {
          expectedBtnText = pkResult.label;
          if (pkResult.label === 'OUT OF RANGE' || pkResult.label === 'TOO CLOSE' || pkResult.label === 'OFF BORESIGHT') {
            expectedBtnColor = 'var(--stat-tier-5)';
          } else {
            expectedBtnColor = 'var(--md-on-surface-variant)';
          }
        } else if (curTokens < tokenCost) {
          expectedBtnText = 'NEED TOK';
          expectedBtnColor = 'var(--md-tertiary)';
        } else if (validTarget.isCivilian) {
          expectedBtnText = 'CIVILIAN ROE (-2000 VP)';
          expectedBtnColor = 'var(--stat-tier-5)';
        } else if (!isKnown) {
          expectedBtnText = `ENGAGE BOGEY [? (${currentPk}%)]`;
          expectedBtnColor = 'var(--stat-tier-4)';
        } else if (pkResult.hasMixedSeekers) {
          expectedBtnText = `ENGAGE (EST. ${currentPk}% MIXED +25%)`;
        } else {
          expectedBtnText = `ENGAGE (EST. ${currentPk}%)`;
        }

        if (fireBtn.textContent !== expectedBtnText) fireBtn.textContent = expectedBtnText;
        if (fireBtn.style.color !== expectedBtnColor) fireBtn.style.color = expectedBtnColor;
        if (fireBtn.style.borderColor) fireBtn.style.borderColor = '';
      }
    });
  }
}

window.PylonCardUpdater = PylonCardUpdater;
