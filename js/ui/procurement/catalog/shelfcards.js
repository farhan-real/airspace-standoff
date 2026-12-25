/**
 * js/ui/procurement/catalog/shelfcards.js - Rich Material 3 cards for weapons, missiles, guns, pods, and upgrades.
 */

class ShelfCardBuilders {
  static buildMissileWezHtml(wpn) {
    if (!wpn || wpn.isGunpod || wpn.isJammerPod || wpn.isTargetingPod || wpn.grantsESM || wpn.isDecoy || wpn.isDecoyDrone) return '';
    const maxR = Number(wpn.rangeKm || 0);
    if (maxR <= 0 || wpn.minRangeKm === undefined) return '';
    const minR = Number(wpn.minRangeKm || 0);
    const swMin = Number(wpn.sweetSpotMin !== undefined ? wpn.sweetSpotMin : minR);
    const swMax = Number(wpn.sweetSpotMax !== undefined ? wpn.sweetSpotMax : maxR);
    const deadPct = Math.min(40, (minR / maxR) * 100);
    const swLeft = Math.min(95, (swMin / maxR) * 100);
    const swWidth = Math.max(8, Math.min(100 - swLeft, ((swMax - swMin) / maxR) * 100));

    return `
      <div class="wpn-wez-bar" title="Engagement envelope: deadzone under ${minR} km, optimal kill zone ${swMin}-${swMax} km, max range ${maxR} km">
        <div class="wpn-wez-track">
          <span class="wpn-wez-dead" style="width:${deadPct}%;"></span>
          <span class="wpn-wez-sweet" style="left:${swLeft}%;width:${swWidth}%;"></span>
        </div>
        <div class="wpn-wez-labels">
          <span>MIN ${minR}km</span>
          <span>OPTIMAL ${swMin}-${swMax}km</span>
          <span>MAX ${maxR}km</span>
        </div>
      </div>`;
  }

  static buildTraitChips(wpn) {
    const chips = [];
    if (wpn.antiNotchBonus) chips.push(`<span class="m3-chip primary">+${Math.round(wpn.antiNotchBonus * 100)}% Anti-Notch</span>`);
    if (wpn.decoyResistance) chips.push(`<span class="m3-chip secondary">${Math.round(wpn.decoyResistance * 100)}% Chaff Res</span>`);
    if (wpn.hojBonus) chips.push(`<span class="m3-chip tertiary">HOJ +${Math.round(wpn.hojBonus * 100)}%</span>`);
    if (wpn.antiEmcon) chips.push('<span class="m3-chip primary">Anti-EMCON</span>');
    if (wpn.isAntiRadiation) chips.push('<span class="m3-chip tertiary">3x Radar</span>');
    if (wpn.heavyTargetBonus) chips.push('<span class="m3-chip secondary">Heavy Target</span>');
    if (wpn.isStealthMissile) chips.push('<span class="m3-chip cat-stealth">Stealth</span>');
    if (wpn.isCluster && wpn.clusterRadiusKm) chips.push(`<span class="m3-chip tertiary">${wpn.clusterRadiusKm}km AoE</span>`);
    if (wpn.armorPiercing) chips.push(`<span class="m3-chip secondary">AP ${Math.round(wpn.armorPiercing * 100)}%</span>`);
    if (wpn.isAntiRunway) chips.push('<span class="m3-chip tertiary">Anti-Runway</span>');
    if (wpn.isBunkerBuster) chips.push('<span class="m3-chip tertiary">Bunker Buster</span>');
    if (wpn.rcs !== undefined && wpn.rcs <= 0.01 && !wpn.isStealthMissile) chips.push(`<span class="m3-chip">${wpn.rcs}m&sup2; RCS</span>`);
    if (wpn.minRating) chips.push(`<span class="m3-chip">${wpn.minRating}</span>`);
    if (wpn.sigmaPylon > 0 && wpn.slotType !== 'INTERNAL') chips.push(`<span class="m3-chip">+${wpn.sigmaPylon}m&sup2; RCS</span>`);
    return chips.join('');
  }

  static buildGunCard(pm, g, active, activeSpec) {
    if (!window.BehaviorCodex) throw new Error('BehaviorCodex is not loaded.');
    const card = document.createElement('div');
    card.className = 'catalog-item-card';
    const isComp = activeSpec ? window.AircraftRegistry.isGunCompatible(activeSpec, g) : false;
    card.setAttribute('draggable', isComp ? 'true' : 'false');
    card.dataset.dragType = 'gun'; card.dataset.dragId = g.id; card.dataset.dragName = g.name;
    const rate = StatEvaluator.rate;
    const burstDmg = g.damagePerBurst.toFixed(2);
    const specialLineHtml = window.BehaviorCodex.renderCardSummaryHtml('gun', g);

    const totalDmg = (g.defaultAmmo && g.damagePerBurst) ? (g.defaultAmmo * g.damagePerBurst).toFixed(0) : '--';
    card.innerHTML = `
      <div class="cic-top"><span class="cic-title">${g.name}</span><span class="cic-cost">${g.caliber}</span></div>
      <div class="cic-type-bar">
        <span class="m3-chip ${rate('gun_rpm', g.rpm).colorClass}">${g.rpm} RPM</span>
        <span class="m3-chip">+${g.mass} kg</span>
        <span class="m3-chip secondary">${totalDmg} Total HP</span>
        ${g.speedPenalty > 0 ? `<span class="m3-chip error">-${Math.round(g.speedPenalty * 100)}% SPD</span>` : ''}
        ${g.rcsPenalty > 0 ? `<span class="m3-chip error">+${Math.round(g.rcsPenalty * 100)}% RCS</span>` : ''}
      </div>
      <div class="cic-specs">
        <div><span>RNG</span><b class="${rate('gun_range', g.rangeKm).colorClass}">${g.rangeKm} km</b></div>
        <div><span>CONE</span><b>${g.coneAngleDeg}&deg;</b></div>
        <div><span>DPS</span><b class="${rate('gun_dps', g.damagePerSec).colorClass}">${g.damagePerSec.toFixed(1)} HP/s</b></div>
        <div><span>BURST</span><b class="${rate('gun_burst', g.damagePerBurst).colorClass}">${burstDmg} HP</b></div>
        <div><span>RELOAD</span><b class="${rate('gun_cooldown', g.burstCooldown).colorClass}">${g.burstCooldown.toFixed(1)}s</b></div>
        <div><span>MAG</span><b class="${rate('gun_ammo', g.defaultAmmo).colorClass}">${g.defaultAmmo} rds</b></div>
      </div>
      ${specialLineHtml}
      <div class="cic-desc">${g.desc}</div>
      <div class="cic-footer">
        <button type="button" class="spec-inspect-btn" data-inspect-type="gun" data-inspect-id="${g.id}">Specs</button>
        <button type="button" class="btn-quick-equip btn-equip-gun" data-gun-id="${g.id}" style="flex:1;" ${!isComp ? 'disabled' : ''}>${!isComp ? 'Incompatible' : (active ? `Equip to #${active.index}` : 'Equip')}</button>
      </div>`;
    card.querySelector('.btn-equip-gun').onclick = (e) => {
      e.stopPropagation();
      if (isComp) pm.equipItemDirectly({ type: 'gun', id: g.id, name: g.name });
    };
    return card;
  }

  static buildUpgradeCard(pm, upg, active, activeSpec) {
    if (!window.BehaviorCodex) throw new Error('BehaviorCodex is not loaded.');
    const card = document.createElement('div');
    card.className = 'catalog-item-card';
    const isDisallowed = Boolean(upg.isAllowed && activeSpec && !upg.isAllowed(activeSpec));
    card.setAttribute('draggable', isDisallowed ? 'false' : 'true');
    card.dataset.dragType = 'upgrade'; card.dataset.dragId = upg.id; card.dataset.dragName = upg.name;

    let compBadge = 'Universal';
    if (upg.id === 'THRUST_VECTOR' || upg.id === 'TITANIUM_COCKPIT') compBadge = 'No Drones/COFFIN';
    else if (upg.id === 'KEVLAR_BELLY_ARMOR') compBadge = 'Manned Only';
    else if (upg.id === 'TFR_TERRAIN_RADAR') compBadge = 'No HALE/Hypersonic';
    else if (upg.id === 'ZOE_NEURAL_PROCESSOR') compBadge = 'Drones & COFFIN';
    else if (upg.id === 'COFFIN_OPTICAL_BUS') compBadge = 'Exp, COFFIN & Drones';
    else if (upg.id === 'SWARM_AI_COPROCESSOR') compBadge = 'Drones Only';
    const rate = StatEvaluator.rate;
    const specialLineHtml = window.BehaviorCodex.renderCardSummaryHtml('upgrade', upg);

    card.innerHTML = `
      <div class="cic-top"><span class="cic-title">${upg.name}</span><span class="cic-cost ${rate('cost_upgrade', upg.cost).colorClass}">$${upg.cost.toFixed(1)}M</span></div>
      <div class="cic-type-bar">
        <span class="m3-chip secondary">${upg.category}</span>
        <span class="m3-chip">+${upg.mass} kg</span>
        <span class="m3-chip">1 Socket</span>
        <span class="m3-chip ${compBadge === 'Universal' ? 'primary' : 'tertiary'}">${compBadge}</span>
      </div>
      ${specialLineHtml}
      <div class="cic-desc">${upg.desc}</div>
      <div class="cic-footer">
        <button type="button" class="spec-inspect-btn" data-inspect-type="upgrade" data-inspect-id="${upg.id}">Specs</button>
        <button type="button" class="btn-quick-equip btn-equip-upgrade" data-upg-id="${upg.id}" style="flex:1;" ${isDisallowed ? 'disabled' : ''}>${isDisallowed ? 'Incompatible' : (active ? `Install on #${active.index}` : 'Equip')}</button>
      </div>`;
    card.querySelector('.btn-equip-upgrade').onclick = (e) => {
      e.stopPropagation();
      if (!isDisallowed) pm.equipItemDirectly({ type: 'upgrade', id: upg.id, name: upg.name });
    };
    return card;
  }

  static buildWeaponCard(pm, wpn, active, activeSpec) {
    if (!window.BehaviorCodex) throw new Error('BehaviorCodex is not loaded.');
    const card = document.createElement('div');
    card.className = 'catalog-item-card';
    const ratings = ['Type S', 'Type M', 'Type H', 'Type X'];
    const pylonMismatch = activeSpec && (ratings.indexOf(wpn.minRating) > ratings.indexOf(activeSpec.maxPylonRating));
    const isRestricted = Boolean((wpn.allowedAirframes && active && !wpn.allowedAirframes.includes(active.specId)) || pylonMismatch);
    const slotWord = wpn.slots === 1 ? 'Slot' : 'Slots';

    const slotType = wpn.slotType;
    let stationChip = `<span class="m3-chip secondary">Ext Only</span>`;
    if (slotType === 'INTERNAL') stationChip = `<span class="m3-chip primary">Int / Ext</span>`;
    else if (slotType === 'CENTERLINE') stationChip = `<span class="m3-chip tertiary">Centerline</span>`;

    card.setAttribute('draggable', isRestricted ? 'false' : 'true');
    card.dataset.dragType = 'weapon'; card.dataset.dragId = wpn.id; card.dataset.dragName = wpn.name;

    const rate = StatEvaluator.rate;
    let specsRow = '';
    if (wpn.grantsESM) {
      specsRow = `<div><span>ESM</span><b class="${rate('spot_range', wpn.spotRangeKm).colorClass}">${wpn.spotRangeKm} km</b></div><div><span>ARM BOOST</span><b class="stat-tier-1">+${Math.round((wpn.armRangeBoost - 1) * 100)}%</b></div>`;
    } else if (wpn.podGroup === 'AIR_COMBAT' || (wpn.grantsIRST && wpn.a2aPkBonus > 0)) {
      specsRow = `<div><span>IRST</span><b class="stat-tier-1">${wpn.irstRangeKm || 28} km</b></div><div><span>A2A PK</span><b class="stat-tier-1">+${Math.round((wpn.a2aPkBonus || 0) * 100)}%</b></div><div><span>AIR ID</span><b class="stat-tier-2">+${Math.round(((wpn.airTrackSpeedMult || 1) - 1) * 100)}%</b></div><div><span>RECON</span><b>${wpn.spotRangeKm || 30} km</b></div>`;
    } else if (wpn.grantsIRST && wpn.a2gPkBonus <= 0) {
      specsRow = `<div><span>TRACK</span><b class="stat-tier-1">Passive IRST</b></div><div><span>BURN</span><b class="stat-tier-1">${wpn.irstRangeKm || 28} km</b></div>`;
    } else if (wpn.isTargetingPod) {
      specsRow = `<div><span>RECON</span><b class="${rate('spot_range', wpn.spotRangeKm).colorClass}">${wpn.spotRangeKm} km</b></div><div><span>A2G PK</span><b class="${rate('a2g_pk_bonus', wpn.a2gPkBonus).colorClass}">+${Math.round(wpn.a2gPkBonus * 100)}%</b></div><div><span>CLOUD</span><b>-${Math.round((wpn.cloudMitigation || 0) * 100)}%</b></div><div><span>DECOYS</span><b>${wpn.exposesDecoys ? 'Exposes' : 'No'}</b></div>`;
    } else if (wpn.isJammerPod) {
      specsRow = `<div><span>RANGE</span><b class="${rate('jam_range', wpn.rangeKm).colorClass}">${wpn.rangeKm} km</b></div><div><span>JAMMING</span><b class="${rate('jam_efficiency', wpn.jamEfficiency).colorClass}">-${Math.round(wpn.jamEfficiency * 100)}%</b></div>`;
    } else if (wpn.isDecoy || wpn.isDecoyDrone) {
      specsRow = `<div>${wpn.isDecoyDrone ? `<span>RANGE</span><b>${wpn.rangeKm} km</b>` : '<span>MODE</span><b>Towed</b>'}</div><div><span>CHARGES</span><b class="${rate('ammo_count', wpn.ammoCount).colorClass}">${wpn.ammoCount}x</b></div>`;
    } else if (wpn.isGunpod) {
      specsRow = `<div><span>RNG</span><b>${wpn.rangeKm} km</b></div><div><span>MAG</span><b>${wpn.ammoCount}x</b></div><div><span>DPS</span><b>${(wpn.damagePerSec || 2.8).toFixed(1)} HP/s</b></div><div><span>BURST</span><b>${(wpn.damagePerBurst || wpn.damage).toFixed(2)} HP</b></div>`;
    } else {
      const pkPct = wpn.T_0 !== undefined ? `${Math.round(wpn.T_0 * 100)}%` : '--';
      const turnVal = wpn.p !== undefined ? `${wpn.p.toFixed(1)}` : '--';
      const dragVal = wpn.lambda !== undefined ? `${wpn.lambda.toFixed(2)}` : '--';
      specsRow = `
        <div><span>SPEED</span><b class="${rate('missile_speed', wpn.speedMach).colorClass}">M ${wpn.speedMach}</b></div>
        <div><span>DAMAGE</span><b class="${rate('missile_damage', wpn.damage).colorClass}">${wpn.damage} HP</b></div>
        <div><span>AMMO</span><b class="${rate('ammo_count', wpn.ammoCount || 4).colorClass}">${wpn.ammoCount || 4}x</b></div>
        <div><span>BASE PK</span><b class="stat-tier-1">${pkPct}</b></div>
        <div><span>TURN (p)</span><b>${turnVal}</b></div>
        <div><span>DRAG (&lambda;)</span><b>${dragVal}</b></div>`;
    }

    const seekerLabel = wpn.grantsESM ? 'ELINT' : (wpn.grantsIRST ? 'IRST' : (wpn.isTargetingPod ? 'TGP' : (wpn.isJammerPod ? 'ECM' : (wpn.isDecoy || wpn.isDecoyDrone ? 'Decoy' : (wpn.seeker || 'Guided')))));
    const specialLineHtml = window.BehaviorCodex.renderCardSummaryHtml('weapon', wpn);
    const wezHtml = this.buildMissileWezHtml(wpn);
    const traitChips = this.buildTraitChips(wpn);

    card.innerHTML = `
      <div class="cic-top"><span class="cic-title">${wpn.name}</span><span class="cic-cost ${rate('cost_weapon', wpn.cost).colorClass}">$${wpn.cost.toFixed(1)}M</span></div>
      <div class="cic-type-bar">
        <span class="m3-chip">${wpn.slots} ${slotWord}</span>
        ${stationChip}
        <span class="m3-chip">+${wpn.mass} kg</span>
        <span class="m3-chip secondary">${seekerLabel}</span>
        ${traitChips}
      </div>
      ${wezHtml}
      <div class="cic-specs">${specsRow}</div>
      ${specialLineHtml}
      <div class="cic-desc">${wpn.behaviorDesc || wpn.desc}</div>
      <div class="cic-footer">
        <button type="button" class="spec-inspect-btn" data-inspect-type="weapon" data-inspect-id="${wpn.id}">Specs</button>
        <button type="button" class="btn-quick-equip btn-equip-wpn" data-wpn-id="${wpn.id}" style="flex:1;" ${isRestricted ? 'disabled' : ''}>${isRestricted ? 'Incompatible' : (active ? `Equip to #${active.index}` : 'Equip')}</button>
      </div>`;
    card.querySelector('.btn-equip-wpn').onclick = (e) => {
      e.stopPropagation();
      if (!isRestricted) pm.equipItemDirectly({ type: 'weapon', id: wpn.id, name: wpn.name });
    };
    return card;
  }
}

window.ShelfCardBuilders = ShelfCardBuilders;
