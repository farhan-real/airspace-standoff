/**
 * AIRSPACE STANDOFF: Squadron Roster Bay Card DOM Builder
 * Structured boxes for stats, gun, and systems matching the modular stores design.
 */

class RosterCardBuilder {
  static build(pm, item, sIdx) {
    const aircraftMap = window.AIRCRAFT_CATALOG || {};
    const upgradesMap = window.UPGRADES_CATALOG || {};
    const gunsMap = window.AUTOCANNONS_CATALOG || {};

    const spec = aircraftMap[item.specId];
    if (!spec) return null;

    const isActiveBay = (pm.activeBayIndex === sIdx);
    const isExpanded = (typeof pm.isBayExpanded === 'function') ? pm.isBayExpanded(sIdx) : isActiveBay;
    const card = document.createElement('div');
    card.className = 'squad-unit-card' + (item.isLead ? ' lead-bay-card' : '') + (isActiveBay ? ' active-bay' : '') + (isExpanded ? '' : ' collapsed');
    card.dataset.sidx = sIdx;

    if (!item.weapons) item.weapons = [];
    if (!item.upgrades) item.upgrades = [];
    if (!item.chosenGunId) item.chosenGunId = spec.builtInGun || 'M61A2';
    if (!item.callsign) {
      const pool = window.CALLSIGN_POOL || ['Trigger', 'Mobius', 'Cipher'];
      item.callsign = pool[(sIdx * 3) % pool.length] || `Viper ${sIdx + 1}`;
    }

    const metrics = LoadoutMetrics.calculate(spec, item.weapons, item.upgrades, item.chosenGunId, item.isLead);

    const totalCost = metrics ? metrics.totalCost : Number(spec.cost || 0);
    const wrPercent = metrics ? metrics.wrPercent : 50;
    const weightCategory = metrics ? metrics.weightCategory : 'NORMAL';
    const weightColor = metrics ? metrics.weightColor : '#00f5a0';
    const totalMass = metrics ? metrics.totalMass : 100;

    const rate = StatEvaluator.rate;
    const rG = rate('glimit', spec.G_limit || 9.0);

    const activeGun = gunsMap[item.chosenGunId] || gunsMap[spec.builtInGun] || gunsMap['M61A2'];

    const gunOptsList = Object.values(gunsMap).map(g => {
      const isComp = window.AircraftRegistry.isGunCompatible(spec, g);
      const isSelected = item.chosenGunId === g.id;
      const penalties = [];
      if (g.speedPenalty > 0) penalties.push(`-${Math.round(g.speedPenalty * 100)}% SPD`);
      if (g.rcsPenalty > 0) penalties.push(`+${Math.round(g.rcsPenalty * 100)}% RCS`);
      const penSuffix = penalties.length > 0 ? ` | ${penalties.join(', ')}` : '';
      return `<button type="button" class="custom-dropdown-opt ${isSelected ? 'active' : ''}" data-gun-id="${g.id}" ${isComp ? '' : 'disabled'}>
        ${isComp ? g.name + ' (' + (g.damagePerSec || 2.5) + ' HP/s' + penSuffix + ')' : '[INCOMPATIBLE] ' + g.name}
      </button>`;
    }).join('');

    const socketCount = spec.upgradeSockets || 3;
    let upgradesHtml = '';
    for (let u = 0; u < socketCount; u++) {
      const rawUpg = item.upgrades[u];
      const upgId = (typeof rawUpg === 'object' && rawUpg !== null) ? (rawUpg.id || rawUpg.specId) : rawUpg;
      const upg = upgradesMap[upgId];
      if (upg) {
        upgradesHtml += `
          <div class="upgrade-socket filled">
            <span>[${upg.category || 'SYSTEM'}] ${upg.name || upgId}</span>
            <button type="button" class="spec-inspect-btn small" data-inspect-type="upgrade" data-inspect-id="${upg.id}">SPECS</button>
            <button type="button" class="btn-socket-dismount" data-sidx="${sIdx}" data-uidx="${u}" title="Remove component">
              <img src="icons/close.svg" width="8" height="8" alt="Remove">
            </button>
          </div>`;
      } else {
        upgradesHtml += `<div class="upgrade-socket empty" data-sidx="${sIdx}" title="Click to install system"><span>EMPTY SOCKET (CLICK TO INSTALL)</span></div>`;
      }
    }

    const stationsHtml = RosterStationsRenderer.renderStations(pm, card, item, sIdx, metrics);

    const category = spec.category || 'MULTIROLE';
    const activeGunDmg = activeGun ? (activeGun.damagePerSec || 2.5) : 2.5;
    const rGunDps = rate('gun_dps', activeGunDmg);

    if (typeof PresetMatcher === 'undefined') throw new Error('PresetMatcher is not loaded.');
    const presetMatch = PresetMatcher.match(item.specId, item.weapons, item.chosenGunId, item.upgrades, pm.customLoadouts);
    const presetMatchHtml = presetMatch ? PresetMatcher.renderMatchHtml(presetMatch) : '';
    const subRowHtml = presetMatchHtml
      ? `<div class="suh-preset-row">${presetMatchHtml}</div>`
      : '';

    const weaponsMap = window.WEAPONS_CATALOG || {};
    const wpnCounts = new Map();
    item.weapons.forEach(wEntry => {
      const wId = (typeof wEntry === 'object' && wEntry !== null) ? (wEntry.id || wEntry.specId) : wEntry;
      const wObj = weaponsMap[wId];
      const wLabel = wObj ? (wObj.shortName || wObj.name || wId) : wId;
      wpnCounts.set(wLabel, (wpnCounts.get(wLabel) || 0) + 1);
    });
    const wpnChips = [];
    wpnCounts.forEach((cnt, lbl) => {
      wpnChips.push(`<span class="suh-wpn-chip">${lbl}${cnt > 1 ? ` <b>&times;${cnt}</b>` : ''}</span>`);
    });
    const wpnChipsHtml = wpnChips.length > 0 ? wpnChips.join('') : '<span class="suh-wpn-empty">NO ORDNANCE</span>';

    const totalSlotCap = metrics
      ? ((metrics.internalCapacity || 0) + (metrics.externalCapacity || 0) + (metrics.centerlineCapacity || 0))
      : Number(spec.externalSlots !== undefined ? spec.externalSlots : (spec.totalSlots || 6));
    const totalSlotUsed = metrics
      ? ((metrics.internalUsed || 0) + (metrics.externalUsed || 0) + (metrics.centerlineUsed || 0))
      : 0;

    const leadButtonHtml = item.isLead
      ? `<button type="button" class="hud-btn small btn-toggle-lead active-lead" data-sidx="${sIdx}" data-inspect-type="lead" data-inspect-id="${spec.id}"><img src="icons/star.svg" width="11" height="11" alt="Lead" style="vertical-align:middle;margin-right:3px;">FLIGHT LEAD</button>`
      : `<button type="button" class="hud-btn small btn-toggle-lead" data-sidx="${sIdx}" data-inspect-type="lead" data-inspect-id="${spec.id}">SET LEAD</button>`;

    card.innerHTML = `
      <div class="squad-unit-header">
        <div class="suh-top-row">
          <div class="suh-title-group">
            <button type="button" class="btn-toggle-collapse" data-sidx="${sIdx}" aria-expanded="${isExpanded ? 'true' : 'false'}" title="${isExpanded ? 'Collapse card' : 'Expand card'}">
              <img src="icons/chevron.svg" width="9" height="9" alt="Toggle">
            </button>
            <span class="suh-slot-num">#${sIdx + 1}</span>
            <span class="squad-callsign-tag" data-sidx="${sIdx}" title="Click to rename callsign">${item.isLead ? '<img src="icons/star.svg" width="9" height="9" alt="Lead" class="suh-lead-star">' : ''}${item.callsign}</span>
            <span class="squad-unit-name">${spec.name}</span>
            <span class="squad-unit-badge badge-cat-${category.toLowerCase()}">${category}</span>
            ${isActiveBay ? '<span class="active-bay-badge">SELECTED</span>' : ''}
          </div>
          <div class="suh-right-meta">
            <span class="squad-unit-cost ${metrics ? metrics.costColorClass : 'stat-tier-3'}">$${totalCost.toFixed(1)}M</span>
            <button type="button" class="spec-inspect-btn small" data-inspect-type="airframe" data-inspect-id="${spec.id}">SPECS</button>
            <button type="button" class="btn-quick-remove-jet" data-sidx="${sIdx}" title="Remove aircraft"><img src="icons/close.svg" width="8" height="8" alt="Remove"></button>
          </div>
        </div>
        <div class="suh-collapsed-summary">
          <div class="suh-summary-weapons">
            ${item.isLead ? '<span class="suh-mini-pill lead">LEAD</span>' : ''}
            ${wpnChipsHtml}
          </div>
          <div class="suh-summary-stats">
            <span class="suh-stat-pill">SLOTS <b>${totalSlotUsed}/${totalSlotCap}</b></span>
            <span class="suh-stat-pill">SYS <b>${item.upgrades.length}/${socketCount}</b></span>
            <span class="suh-stat-pill weight" style="color:${weightColor};">${weightCategory} ${wrPercent}%</span>
          </div>
        </div>
      </div>

      <div class="squad-unit-body">
        ${subRowHtml}
        <div class="squad-unit-actions">
          ${leadButtonHtml}
          <button type="button" class="hud-btn small btn-save-config" data-sidx="${sIdx}" title="Save as reusable preset">SAVE PRESET</button>
          <button type="button" class="hud-btn small btn-clone-jet" data-sidx="${sIdx}">CLONE</button>
          <button type="button" class="hud-btn small alert btn-remove-airframe" data-sidx="${sIdx}">REMOVE</button>
        </div>

      <div class="roster-section-box stats-section-box">
        <div class="station-header-row">
          <span class="station-title">FLIGHT PERFORMANCE &amp; STATS</span>
          <span class="station-tag external-tag">KINEMATICS</span>
        </div>
        <div class="unit-metric-strip">
          <div class="metric-block"><div class="metric-meta"><span>SPEED:</span>${metrics ? metrics.speedDualHtml : `<b>M ${(spec.S_0 || 0.9).toFixed(2)}</b>`}</div></div>
          <div class="metric-block"><div class="metric-meta"><span>AGILITY:</span>${metrics ? metrics.agilityDualHtml : `<b>${(spec.AGI_0 || 0.85).toFixed(2)}</b>`}</div></div>
          <div class="metric-block"><div class="metric-meta"><span>RADAR:</span>${metrics ? metrics.radarDualHtml : `<b>${spec.R_0 || 75}km</b>`}</div></div>
          <div class="metric-block"><div class="metric-meta"><span>RCS:</span>${metrics ? metrics.rcsDualHtml : `<b>${spec.sigma_0 || 1.0}m2</b>`}</div></div>
          <div class="metric-block"><div class="metric-meta"><span>ARMOR:</span>${metrics ? metrics.armorDualHtml : `<b>${spec.hp || 4} HP</b>`}</div></div>
          <div class="metric-block"><div class="metric-meta"><span>G-LIMIT:</span><span class="dual-val" data-tag-title="STRUCTURAL G-LIMIT" data-tag-tooltip="Structural maneuvering tolerance: ${(spec.G_limit || 9.0).toFixed(1)}G."><b class="${rG.colorClass}">${(spec.G_limit || 9.0).toFixed(1)} G</b></span></div></div>
          <div class="metric-block"><div class="metric-meta"><span>STATIONS:</span>${metrics ? metrics.stationsBadgeHtml : '<span>--</span>'}</div></div>
          <div class="metric-block">
            <div class="metric-meta"><span>PAYLOAD:</span><span><b style="color:${weightColor};">${weightCategory}</b> ${wrPercent}% (${totalMass}kg)</span></div>
            <div class="weight-bar-bg"><div class="weight-bar-fill ${wrPercent > 80 ? 'overload' : (wrPercent > 60 ? 'heavy' : '')}" style="transform:translateX(${Math.min(100, wrPercent) - 100}%);"></div></div>
          </div>
        </div>
      </div>

      <div class="roster-section-box gun-section-box">
        <div class="station-header-row">
          <span class="station-title">AUTOCANNON / GUN</span>
          <span class="station-tag centerline-tag ${rGunDps.colorClass}">${activeGunDmg} HP/s</span>
        </div>
        <div class="su-gun-selector-row">
          <div class="custom-dropdown su-gun-dropdown" id="cdd-gun-${sIdx}">
            <button type="button" class="custom-dropdown-trigger gun-sel-trigger">
              <span class="cdd-val">${activeGun ? activeGun.name : 'Gun'}</span>
              <span class="cdd-arrow"><img src="icons/chevron.svg" width="8" height="8" alt="v"></span>
            </button>
            <div class="custom-dropdown-menu gun-menu">${gunOptsList}</div>
          </div>
          <div class="su-gun-right-group">
            <button type="button" class="spec-inspect-btn small" data-inspect-type="gun" data-inspect-id="${activeGun ? activeGun.id : 'M61A2'}">SPECS</button>
          </div>
        </div>
      </div>

      <div class="roster-section-box systems-section-box">
        <div class="station-header-row">
          <span class="station-title">AVIONICS &amp; MODULAR SYSTEMS: <b>${item.upgrades.length} / ${socketCount} SOCKETS</b></span>
          <button type="button" class="spec-inspect-btn small btn-quick-to-upgrades" data-sidx="${sIdx}">INSTALL</button>
        </div>
        <div class="upgrade-slots-container">${upgradesHtml}</div>
      </div>

      ${stationsHtml}
      </div>
    `;

    const selectAndExpand = () => {
      if (pm.roster && typeof pm.roster.setActiveBay === 'function') {
        pm.roster.setActiveBay(pm, sIdx);
      } else {
        pm.activeBayIndex = sIdx;
        pm.targetEquipStation = null;
        if (typeof pm.expandOnlyBay === 'function') pm.expandOnlyBay(sIdx);
        pm.updateUI();
      }
    };

    card.onclick = (e) => {
      if (!e.target.closest('button, input, select, .squad-callsign-tag, .custom-dropdown, .empty-internal-slot, .empty-bay-indicator, .installed-item-card')) {
        const currentlyExpanded = (typeof pm.isBayExpanded === 'function') ? pm.isBayExpanded(sIdx) : (pm.activeBayIndex === sIdx);
        if (pm.activeBayIndex !== sIdx || !currentlyExpanded) {
          selectAndExpand();
          if (typeof AudioSys !== 'undefined') AudioSys.playClick();
        }
      }
    };

    const toggleCollapseBtn = card.querySelector('.btn-toggle-collapse');
    if (toggleCollapseBtn) {
      toggleCollapseBtn.onclick = (e) => {
        e.stopPropagation();
        const currentlyExpanded = (typeof pm.isBayExpanded === 'function') ? pm.isBayExpanded(sIdx) : (pm.activeBayIndex === sIdx);
        if (currentlyExpanded) {
          if (pm.expandedBays) pm.expandedBays.delete(sIdx);
          if (pm.roster && typeof pm.roster.syncAllExpansionStates === 'function') {
            pm.roster.syncAllExpansionStates(pm);
          } else {
            pm.updateUI();
          }
        } else {
          selectAndExpand();
        }
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    }

    const removeAirframe = (e) => {
      e.stopPropagation();
      pm.game.procurementSquadron.splice(sIdx, 1);
      if (pm.activeBayIndex >= pm.game.procurementSquadron.length) {
        pm.activeBayIndex = Math.max(0, pm.game.procurementSquadron.length - 1);
      }
      if (pm.expandedBays) {
        const nextExpanded = new Set();
        pm.expandedBays.forEach(idx => {
          if (idx < sIdx) nextExpanded.add(idx);
          else if (idx > sIdx) nextExpanded.add(idx - 1);
        });
        if (nextExpanded.size === 0 && pm.game.procurementSquadron.length > 0) {
          nextExpanded.add(pm.activeBayIndex);
        }
        pm.expandedBays = nextExpanded;
      }
      pm.updateUI();
      if (typeof AudioSys !== 'undefined') AudioSys.playClick();
    };

    card.querySelector('.squad-callsign-tag').onclick = (e) => { e.stopPropagation(); pm.openCallsignPickerModal(sIdx); };
    card.querySelector('.btn-toggle-lead').onclick = (e) => { e.stopPropagation(); pm.setLeadAirframe(sIdx); };
    card.querySelector('.btn-save-config').onclick = (e) => { e.stopPropagation(); pm.saveSquadronBayConfig(sIdx); };
    card.querySelector('.btn-clone-jet').onclick = (e) => { e.stopPropagation(); pm.cloneAirframe(sIdx); };
    card.querySelector('.btn-remove-airframe').onclick = removeAirframe;
    const quickRemoveBtn = card.querySelector('.btn-quick-remove-jet');
    if (quickRemoveBtn) quickRemoveBtn.onclick = removeAirframe;

    const gunCdd = card.querySelector(`#cdd-gun-${sIdx}`);
    if (gunCdd) {
      const trigger = gunCdd.querySelector('.gun-sel-trigger');
      trigger.onclick = (e) => {
        e.stopPropagation();
        const isOpen = gunCdd.classList.contains('open');
        document.querySelectorAll('.custom-dropdown.open').forEach(d => d.classList.remove('open'));
        if (!isOpen) gunCdd.classList.add('open');
      };

      gunCdd.querySelectorAll('.custom-dropdown-opt').forEach(opt => {
        opt.onclick = (e) => {
          e.stopPropagation();
          if (opt.disabled) return;
          const gunId = opt.getAttribute('data-gun-id');
          const gun = gunsMap[gunId];
          const isComp = window.AircraftRegistry.isGunCompatible(spec, gun);

          if (gunId && isComp) {
            item.chosenGunId = gunId;
            gunCdd.classList.remove('open');
            pm.updateSquadronCard(sIdx);
            if (typeof AudioSys !== 'undefined') AudioSys.playClick();
          }
        };
      });
    }

    const openShelfTab = (tabName, targetStation = null) => {
      pm.activeBayIndex = sIdx;
      pm.targetEquipStation = targetStation;
      pm.currentTab = tabName;
      document.querySelectorAll('.shelf-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
      pm.renderCatalog();
      if (pm.configureScreen && pm.router && pm.router.current === 'configure') {
        pm.configureScreen.syncTargetPill();
        if (window.innerWidth < 900) {
          pm.configureScreen.mobView = 'armory';
          const ws = pm.configureScreen.el.querySelector('.cfg-workspace');
          if (ws) ws.dataset.mob = 'armory';
          pm.configureScreen.el.querySelectorAll('[data-cfg-mob]').forEach(b => b.classList.toggle('active', b.dataset.cfgMob === 'armory'));
        }
      }
    };

    const emptyInternalSlot = card.querySelector('.empty-internal-slot');
    if (emptyInternalSlot) emptyInternalSlot.onclick = (e) => { e.stopPropagation(); openShelfTab('a2a', 'INTERNAL'); };

    const emptyExternalBay = card.querySelector('.empty-bay-indicator');
    if (emptyExternalBay) emptyExternalBay.onclick = (e) => { e.stopPropagation(); openShelfTab('a2a', 'EXTERNAL'); };

    const addExternalBtnEl = card.querySelector('.btn-add-external-slot');
    if (addExternalBtnEl) addExternalBtnEl.onclick = (e) => { e.stopPropagation(); openShelfTab('a2a', 'EXTERNAL'); };

    const quickUpg = card.querySelector('.btn-quick-to-upgrades');
    if (quickUpg) quickUpg.onclick = (e) => { e.stopPropagation(); openShelfTab('upgrades'); };

    card.querySelectorAll('.upgrade-socket.empty').forEach(el => {
      el.onclick = (e) => { e.stopPropagation(); openShelfTab('upgrades'); };
    });

    card.querySelectorAll('.btn-dismount-item').forEach(b => {
      b.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        item.weapons.splice(parseInt(b.dataset.widx, 10), 1);
        pm.updateSquadronCard(sIdx);
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });

    card.querySelectorAll('.btn-socket-dismount').forEach(b => {
      b.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        item.upgrades.splice(parseInt(b.dataset.uidx, 10), 1);
        pm.updateSquadronCard(sIdx);
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });

    card.querySelectorAll('.btn-move-up').forEach(b => {
      b.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!b.disabled) RosterStationsRenderer.moveWeaponUp(pm, sIdx, parseInt(b.dataset.widx, 10));
      };
    });

    card.querySelectorAll('.btn-move-down').forEach(b => {
      b.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!b.disabled) RosterStationsRenderer.moveWeaponDown(pm, sIdx, parseInt(b.dataset.widx, 10));
      };
    });

    return card;
  }
}

window.RosterCardBuilder = RosterCardBuilder;
