/**
 * js/ui/screens/spotlight.js - Right-hand spotlight & current squadron panel for Buy Aircraft screen.
 */

class AircraftSpotlight {
  static tierColorVar(tier) {
    return `var(--stat-tier-${Math.min(5, Math.max(1, tier || 3))})`;
  }

  static buildBarRow(label, valText, pct, comparePct, tier = 3) {
    const col = this.tierColorVar(tier);
    const marker = comparePct !== null
      ? `<span class="m3-meter-marker" style="left:${Math.min(100, Math.max(0, comparePct))}%;" title="Current active aircraft"></span>`
      : '';
    return `
      <div class="buy-bar-row">
        <div class="buy-bar-meta"><span>${label}</span><b style="color:${col};">${valText}</b></div>
        <div class="m3-meter"><div class="m3-meter-fill" style="transform:translateX(${Math.min(100, Math.max(4, pct)) - 100}%);background:${col};"></div>${marker}</div>
      </div>`;
  }

  static render(controller) {
    const pm = controller.pm;
    const game = pm.game;
    const sq = game.procurementSquadron || [];
    const activeItem = sq[pm.activeBayIndex] || sq[0] || null;
    const activeSpec = activeItem ? window.AIRCRAFT_CATALOG[activeItem.specId] : null;
    const spec = (controller.selectedId && window.AIRCRAFT_CATALOG[controller.selectedId])
      || activeSpec
      || Object.values(window.AIRCRAFT_CATALOG || {})[0];

    const toggleHtml = `
      <div class="m3-connected-group" role="tablist">
        <button type="button" class="m3-seg-btn ${controller.rightTab === 'selected' ? 'active' : ''}" data-right-tab="selected">Selected</button>
        <button type="button" class="m3-seg-btn ${controller.rightTab === 'squadron' ? 'active' : ''}" data-right-tab="squadron">Current (${sq.length})</button>
      </div>`;

    if (controller.rightTab === 'squadron') {
      const rows = sq.length === 0
        ? '<p class="buy-spot-desc">Your squadron is empty. Select an aircraft on the left and press Add to Squadron.</p>'
        : sq.map((it, idx) => {
            const s = window.AIRCRAFT_CATALOG[it.specId];
            if (!s) return '';
            const m = LoadoutMetrics.calculate(s, it.weapons || [], it.upgrades || [], it.chosenGunId, it.isLead);
            const r = StatEvaluator.rate;
            return `
              <button type="button" class="buy-squad-mini-row ${idx === pm.activeBayIndex ? 'active' : ''}" data-buy-open-cfg="${idx}">
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:0.86rem;">#${idx + 1} ${it.callsign || 'Pilot'} &middot; ${s.name}</div>
                  <div class="modes-section-hint">
                    <b class="${r('speed', m.loadedSpeed).colorClass}">M ${m.loadedSpeed.toFixed(2)}</b> &middot;
                    <b class="${r('agility', m.loadedAgility).colorClass}">AGI ${m.loadedAgility.toFixed(2)}</b> &middot;
                    <b class="${r('rcs', m.loadedRcs).colorClass}">${m.formatRcs(m.loadedRcs)}m&sup2;</b> &middot;
                    <b style="color:${m.weightColor};">${m.wrPercent}% load</b>
                  </div>
                </div>
                <span class="m3-chip round primary">Configure</span>
              </button>`;
          }).join('');

      return `${toggleHtml}<div class="buy-right-scroll"><div class="buy-squad-mini-list">${rows}</div></div>`;
    }

    if (!spec) {
      return `${toggleHtml}<div class="buy-right-scroll"><p class="buy-spot-desc">Select an aircraft to view details.</p></div>`;
    }

    const maxUnits = game.getMaxSquadronSize();
    const budgetAfter = game.budgetRemaining - spec.cost;
    const isFull = sq.length >= maxUnits;
    const isOver = budgetAfter < 0;
    const canAdd = !isFull && !isOver;
    const addLabel = isFull ? `Squadron Full (${maxUnits})` : (isOver ? 'Over Budget' : `Add to Squadron ($${spec.cost.toFixed(1)}M)`);
    const cmp = (activeSpec && activeSpec.id !== spec.id) ? activeSpec : null;
    const specialHtml = (window.BehaviorCodex && typeof window.BehaviorCodex.renderCardSummaryHtml === 'function')
      ? window.BehaviorCodex.renderCardSummaryHtml('airframe', spec) : '';
    const svg = window.AirframeSchematic ? window.AirframeSchematic.buildSvg(spec, null) : '';
    const rcsPct = (v) => Math.max(4, Math.min(100, (1 - Math.log10(Math.max(0.00008, v) / 0.00008) / 5.5) * 100));

    const pinnedHtml = activeItem && activeSpec ? `
      <button type="button" class="buy-current-pin" id="buy-pin-current">
        <div>
          <span class="home-stat-label">Current Aircraft</span>
          <div style="font-weight:700;font-size:0.86rem;">#${pm.activeBayIndex + 1} ${activeItem.callsign || 'Pilot'} &middot; ${activeSpec.name}</div>
        </div>
        <span class="m3-chip round secondary">Configure</span>
      </button>` : '';

    return `
      ${toggleHtml}
      <div class="buy-right-scroll">
        <div class="buy-spot-head">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span class="m3-chip cat-${spec.category.toLowerCase()}">${spec.category}</span>
            <span class="m3-chip">${spec.thrustVector ? '3D TVC' : (spec.isCoffin ? 'COFFIN' : 'AERO')}</span>
            <span class="m3-chip">${spec.maxPylonRating}</span>
          </div>
          <h2 class="buy-spot-title">${spec.name}</h2>
          <div class="buy-card-role">${spec.role}</div>
          <div class="buy-spot-cost-row">
            <span class="buy-spot-price ${StatEvaluator.rate('cost_airframe', spec.cost).colorClass}">$${spec.cost.toFixed(1)}M</span>
            <span class="m3-chip round ${isOver ? 'error' : 'primary'}">${isOver ? `$${Math.abs(budgetAfter).toFixed(1)}M short` : `$${budgetAfter.toFixed(1)}M left after buy`}</span>
          </div>
        </div>

        <div class="schematic-box"><div class="schematic-svg-wrap">${svg}</div></div>

        <div class="buy-spot-bars">
          ${this.buildBarRow('Sprint Speed', `M ${spec.S_0.toFixed(2)}`, (spec.S_0 / 2.5) * 100, cmp ? (cmp.S_0 / 2.5) * 100 : null, StatEvaluator.rate('speed', spec.S_0).tier)}
          ${this.buildBarRow('Turn Agility', `${spec.AGI_0.toFixed(2)} (${spec.G_limit}G)`, (spec.AGI_0 / 1.6) * 100, cmp ? (cmp.AGI_0 / 1.6) * 100 : null, StatEvaluator.rate('agility', spec.AGI_0).tier)}
          ${this.buildBarRow('Radar Range', `${spec.R_0} km`, (spec.R_0 / 120) * 100, cmp ? (cmp.R_0 / 120) * 100 : null, StatEvaluator.rate('radar_range', spec.R_0).tier)}
          ${this.buildBarRow('Stealth (low RCS)', `${spec.sigma_0} m2`, rcsPct(spec.sigma_0), cmp ? rcsPct(cmp.sigma_0) : null, StatEvaluator.rate('rcs', spec.sigma_0).tier)}
          ${this.buildBarRow('Hull Armor', `${spec.hp} HP`, (spec.hp / 10) * 100, cmp ? (cmp.hp / 10) * 100 : null, StatEvaluator.rate('hp', spec.hp).tier)}
          ${this.buildBarRow('Payload Limit', `${(spec.M_max || 0).toLocaleString()} kg`, (spec.M_max / 32000) * 100, cmp ? (cmp.M_max / 32000) * 100 : null, StatEvaluator.rate('payload_capacity', spec.M_max).tier)}
        </div>

        <div class="buy-spot-specs">
          <div class="buy-spot-kv"><span>Internal Bay</span><b class="${StatEvaluator.rate('pylon_slots', spec.internalSlots).colorClass}">${spec.internalSlots} slots</b></div>
          <div class="buy-spot-kv"><span>External Pylons</span><b class="${StatEvaluator.rate('pylon_slots', spec.externalSlots).colorClass}">${spec.externalSlots} slots</b></div>
          <div class="buy-spot-kv"><span>Centerline</span><b class="${spec.hasCenterline ? 'stat-tier-2' : 'stat-tier-4'}">${spec.hasCenterline ? `${spec.centerlineSlots || 6} slots` : 'None'}</b></div>
          <div class="buy-spot-kv"><span>System Sockets</span><b class="${StatEvaluator.rate('upgrade_sockets', spec.upgradeSockets).colorClass}">${spec.upgradeSockets} sockets</b></div>
          <div class="buy-spot-kv"><span>IR Exhaust</span><b class="${StatEvaluator.rate('thermal_bloom', Number(spec.thermalBloom ?? 1)).colorClass}">${Number(spec.thermalBloom ?? 1).toFixed(2)}x bloom</b></div>
          <div class="buy-spot-kv"><span>Clutter Filter</span><b class="${StatEvaluator.rate('clutter', spec.lookDownBonus || 0).colorClass}">+${Math.round((spec.lookDownBonus || 0) * 100)}%</b></div>
        </div>

        ${specialHtml}
        <p class="buy-spot-desc">${spec.desc}</p>
      </div>

      <div class="buy-spot-actions">
        <button type="button" class="m3-btn-tonal neutral" id="buy-btn-specs">Specs</button>
        <button type="button" class="m3-btn-primary" id="buy-btn-add" ${canAdd ? '' : 'disabled'}>${addLabel}</button>
      </div>
      ${pinnedHtml}
    `;
  }

  static buildCatalogGrid(controller, list) {
    const sq = controller.pm.game.procurementSquadron || [];
    if (list.length === 0) {
      return '<p class="buy-spot-desc" style="grid-column:1/-1;padding:24px;">No aircraft match your filter.</p>';
    }
    const rate = StatEvaluator.rate;
    return list.map(spec => {
      const isSel = spec.id === controller.selectedId;
      const owned = sq.filter(it => it && it.specId === spec.id).length;
      const slotStr = `${spec.internalSlots ? `${spec.internalSlots}I ` : ''}${spec.externalSlots ? `${spec.externalSlots}E` : ''}${spec.hasCenterline ? ' +C' : ''}`;
      return `
        <button type="button" class="buy-card ${isSel ? 'selected' : ''}" data-pick-ac="${spec.id}">
          <div class="buy-card-top">
            <div class="buy-card-name">${spec.name}</div>
            <span class="buy-card-cost ${rate('cost_airframe', spec.cost).colorClass}">$${spec.cost.toFixed(1)}M</span>
          </div>
          <div class="buy-card-role">${spec.role}</div>
          <div class="buy-card-stats">
            <div class="buy-card-stat"><span>MACH</span><b class="${rate('speed', spec.S_0).colorClass}">${spec.S_0.toFixed(2)}</b></div>
            <div class="buy-card-stat"><span>AGI</span><b class="${rate('agility', spec.AGI_0).colorClass}">${spec.AGI_0.toFixed(2)}</b></div>
            <div class="buy-card-stat"><span>RADAR</span><b class="${rate('radar_range', spec.R_0).colorClass}">${spec.R_0}km</b></div>
            <div class="buy-card-stat"><span>RCS</span><b class="${rate('rcs', spec.sigma_0).colorClass}">${spec.sigma_0}m&sup2;</b></div>
          </div>
          <div class="buy-card-foot">
            <span class="m3-chip cat-${spec.category.toLowerCase()}">${spec.category}</span>
            <span class="modes-section-hint">${slotStr} &middot; <b class="${rate('hp', spec.hp).colorClass}">${spec.hp}HP</b>${owned > 0 ? ` &middot; ${owned} owned` : ''}</span>
          </div>
        </button>`;
    }).join('');
  }
}

window.AircraftSpotlight = AircraftSpotlight;
