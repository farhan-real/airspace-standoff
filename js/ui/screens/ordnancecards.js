/**
 * js/ui/screens/ordnancecards.js - Store card builders for Buy Ordnance & Systems screen.
 */

class OrdnanceCards {
  static SUBGROUPS = {
    a2a: [
      { id: 'ALL', label: 'All A2A' }, { id: 'WVR', label: 'WVR / Dogfight' }, { id: 'PASSIVE_IR', label: 'Silent IR' },
      { id: 'LEGACY_SARH', label: 'Legacy BVR' }, { id: 'MR_BVR', label: 'Medium BVR' }, { id: 'LR_BVR', label: 'Long-Range' },
      { id: 'RAMJET_BVR', label: 'Ramjet' }, { id: 'HOJ_A2A', label: 'HOJ' }, { id: 'ULR_BVR', label: 'Ultra-Long' },
      { id: 'SWARM_MICRO', label: 'Micro' }, { id: 'AOE_SPECIAL', label: 'Area Burst' }
    ],
    a2g: [
      { id: 'ALL', label: 'All A2G' }, { id: 'DUMB_BOMBS', label: 'Dumb Bombs' }, { id: 'CLUSTER', label: 'Cluster' },
      { id: 'GLIDE_SDB', label: 'Glide & SDB' }, { id: 'LASER_BOMBS', label: 'Laser' }, { id: 'BUNKER_RUNWAY', label: 'Bunker/Runway' },
      { id: 'ROCKETS', label: 'Rockets' }, { id: 'ATGM', label: 'ATGMs' }, { id: 'ARM', label: 'ARM (SEAD)' },
      { id: 'CRUISE', label: 'Cruise' }, { id: 'LOITERING', label: 'Loitering' }
    ],
    guns: [
      { id: 'ALL', label: 'All Gunpods' }, { id: 'A2A_POD', label: 'A2A Gunpods' }, { id: 'A2G_POD', label: 'A2G Strafe Pods' }
    ],
    utility: [
      { id: 'ALL', label: 'All Pods' }, { id: 'AIR_COMBAT', label: 'A2A Sensors' }, { id: 'ECM', label: 'ECM Jammers' },
      { id: 'TARGETING', label: 'Targeting' }, { id: 'RECON_IRST', label: 'Recon/ELINT' }, { id: 'DECOY', label: 'Decoys' }
    ],
    upgrades: [
      { id: 'ALL', label: 'All Systems' }, { id: 'STRIKE', label: 'Strike' }, { id: 'SEAD', label: 'SEAD' },
      { id: 'AVIONICS', label: 'Avionics' }, { id: 'ENGINE', label: 'Engine' }, { id: 'ARMOR', label: 'Armor' },
      { id: 'STEALTH', label: 'Stealth' }, { id: 'DATALINK', label: 'Datalink' }
    ]
  };

  static buildWeaponCard(game, wpn, activeSpec) {
    const rate = StatEvaluator.rate;
    const stored = HangarStorage.getCount(game, 'weapon', wpn.id);
    const mounted = HangarStorage.getMountedCount(game, 'weapon', wpn.id);
    const cost = Number(wpn.cost || 0);
    const canBuy1 = game.budgetRemaining >= cost - 1e-6;
    const canBuy4 = game.budgetRemaining >= cost * 4 - 1e-6;
    const ratings = ['Type S', 'Type M', 'Type H', 'Type X'];
    const pylonBad = activeSpec && ratings.indexOf(wpn.minRating) > ratings.indexOf(activeSpec.maxPylonRating);
    const frameBad = activeSpec && wpn.allowedAirframes && !wpn.allowedAirframes.includes(activeSpec.id);
    const incompat = Boolean(pylonBad || frameBad);

    const slotTag = wpn.slotType === 'INTERNAL'
      ? '<span class="m3-chip primary">Int / Ext</span>'
      : (wpn.slotType === 'CENTERLINE' ? '<span class="m3-chip tertiary">Centerline</span>' : '<span class="m3-chip secondary">Ext Only</span>');
    const seekerLabel = wpn.grantsESM ? 'ELINT' : (wpn.grantsIRST ? 'IRST' : (wpn.isTargetingPod ? 'TGP' : (wpn.isJammerPod ? 'ECM' : (wpn.isDecoy || wpn.isDecoyDrone ? 'Decoy' : (wpn.seeker || 'Guided')))));
    const wezHtml = window.ShelfCardBuilders ? ShelfCardBuilders.buildMissileWezHtml(wpn) : '';
    const traitChips = window.ShelfCardBuilders ? ShelfCardBuilders.buildTraitChips(wpn) : '';

    let statsHtml = '';
    if (wpn.grantsESM) {
      statsHtml = `
        <div><span>ESM</span><b class="${rate('spot_range', wpn.spotRangeKm).colorClass}">${wpn.spotRangeKm} km</b></div>
        <div><span>ARM BOOST</span><b class="stat-tier-1">+${Math.round((wpn.armRangeBoost - 1) * 100)}%</b></div>`;
    } else if (wpn.podGroup === 'AIR_COMBAT' || (wpn.grantsIRST && wpn.a2aPkBonus > 0)) {
      statsHtml = `
        <div><span>IRST</span><b class="stat-tier-1">${wpn.irstRangeKm || 28} km</b></div>
        <div><span>A2A PK</span><b class="stat-tier-1">+${Math.round((wpn.a2aPkBonus || 0) * 100)}%</b></div>
        <div><span>AIR ID</span><b class="stat-tier-2">+${Math.round(((wpn.airTrackSpeedMult || 1) - 1) * 100)}%</b></div>
        <div><span>RECON</span><b class="stat-tier-3">${wpn.spotRangeKm || 30} km</b></div>`;
    } else if (wpn.isTargetingPod) {
      statsHtml = `
        <div><span>RECON</span><b class="${rate('spot_range', wpn.spotRangeKm).colorClass}">${wpn.spotRangeKm} km</b></div>
        <div><span>A2G PK</span><b class="${rate('a2g_pk_bonus', wpn.a2gPkBonus).colorClass}">+${Math.round(wpn.a2gPkBonus * 100)}%</b></div>
        <div><span>CLOUD</span><b class="${rate('cloud_mitigation', wpn.cloudMitigation || 0).colorClass}">-${Math.round((wpn.cloudMitigation || 0) * 100)}%</b></div>
        <div><span>DECOYS</span><b class="${wpn.exposesDecoys ? 'stat-tier-2' : 'stat-tier-4'}">${wpn.exposesDecoys ? 'Exposes' : 'No'}</b></div>`;
    } else if (wpn.isJammerPod) {
      statsHtml = `
        <div><span>RANGE</span><b class="${rate('jam_range', wpn.rangeKm).colorClass}">${wpn.rangeKm} km</b></div>
        <div><span>JAM</span><b class="${rate('jam_efficiency', wpn.jamEfficiency).colorClass}">-${Math.round(wpn.jamEfficiency * 100)}%</b></div>`;
    } else if (wpn.isDecoy || wpn.isDecoyDrone) {
      statsHtml = `
        <div><span>${wpn.isDecoyDrone ? 'RANGE' : 'MODE'}</span><b class="stat-tier-2">${wpn.isDecoyDrone ? `${wpn.rangeKm} km` : 'Towed'}</b></div>
        <div><span>CHARGES</span><b class="${rate('ammo_count', wpn.ammoCount).colorClass}">${wpn.ammoCount}x</b></div>`;
    } else if (wpn.isGunpod) {
      statsHtml = `
        <div><span>RANGE</span><b class="${rate('gun_range', wpn.rangeKm).colorClass}">${wpn.rangeKm} km</b></div>
        <div><span>DPS</span><b class="${rate('gun_dps', wpn.damagePerSec || 2.8).colorClass}">${(wpn.damagePerSec || 2.8).toFixed(1)} HP/s</b></div>
        <div><span>BURST</span><b class="${rate('gun_burst', wpn.damagePerBurst || wpn.damage).colorClass}">${(wpn.damagePerBurst || wpn.damage).toFixed(2)} HP</b></div>
        <div><span>MAG</span><b class="${rate('gun_ammo', wpn.ammoCount).colorClass}">${wpn.ammoCount}x</b></div>`;
    } else {
      const pkPct = wpn.T_0 !== undefined ? `${Math.round(wpn.T_0 * 100)}%` : '--';
      const pkTier = wpn.T_0 >= 0.72 ? 'stat-tier-1' : (wpn.T_0 >= 0.56 ? 'stat-tier-2' : (wpn.T_0 >= 0.42 ? 'stat-tier-3' : 'stat-tier-4'));
      const turnTier = (wpn.p || 0) >= 6 ? 'stat-tier-1' : ((wpn.p || 0) >= 4.2 ? 'stat-tier-2' : 'stat-tier-3');
      statsHtml = `
        <div><span>SPEED</span><b class="${rate('missile_speed', wpn.speedMach).colorClass}">M ${wpn.speedMach}</b></div>
        <div><span>DAMAGE</span><b class="${rate('missile_damage', wpn.damage).colorClass}">${wpn.damage} HP</b></div>
        <div><span>AMMO</span><b class="${rate('ammo_count', wpn.ammoCount || 4).colorClass}">${wpn.ammoCount || 4}x</b></div>
        <div><span>BASE PK</span><b class="${pkTier}">${pkPct}</b></div>
        <div><span>TURN</span><b class="${turnTier}">${wpn.p !== undefined ? wpn.p.toFixed(1) : '--'}</b></div>
        <div><span>DRAG</span><b class="stat-tier-3">${wpn.lambda !== undefined ? wpn.lambda.toFixed(2) : '--'}</b></div>`;
    }

    return `
      <article class="ord-card ${stored > 0 ? 'has-stock' : ''}">
        <div class="ord-card-top">
          <div class="ord-card-title">${wpn.name}</div>
          <span class="ord-card-cost ${rate('cost_weapon', cost).colorClass}">$${cost.toFixed(1)}M</span>
        </div>
        <div class="ord-chip-row">
          <span class="m3-chip">${wpn.slots} ${wpn.slots === 1 ? 'Slot' : 'Slots'}</span>
          ${slotTag}
          <span class="m3-chip">+${wpn.mass} kg</span>
          <span class="m3-chip secondary">${seekerLabel}</span>
          ${traitChips}
          ${activeSpec ? `<span class="m3-chip ${incompat ? 'error' : 'round'}">${incompat ? 'Not for active jet' : 'Fits active jet'}</span>` : ''}
        </div>
        ${wezHtml}
        <div class="ord-stats-grid">${statsHtml}</div>
        <p class="ord-card-desc">${wpn.behaviorDesc || wpn.desc}</p>
        <div class="ord-stock-row">
          <span class="ord-stock-pill ${stored > 0 ? 'owned' : ''}">Stored: <b>${stored}</b></span>
          <span class="ord-stock-pill">Mounted: <b>${mounted}</b></span>
          ${stored > 0 ? `<button type="button" class="ord-mini-btn danger" data-ord-del="weapon:${wpn.id}" title="Delete all stored units and refund">Delete (${stored})</button>` : ''}
        </div>
        <div class="ord-card-actions">
          <button type="button" class="spec-inspect-btn" data-inspect-type="weapon" data-inspect-id="${wpn.id}">Specs</button>
          ${stored > 0 ? `<button type="button" class="m3-btn-tonal neutral m3-btn-sm" data-ord-sell="weapon:${wpn.id}:1">-1</button>` : ''}
          <button type="button" class="m3-btn-tonal m3-btn-sm" data-ord-buy="weapon:${wpn.id}:4" ${canBuy4 ? '' : 'disabled'}>+4</button>
          <button type="button" class="m3-btn-primary m3-btn-sm ord-buy-one" data-ord-buy="weapon:${wpn.id}:1" ${canBuy1 ? '' : 'disabled'}>Buy $${cost.toFixed(1)}M</button>
        </div>
      </article>`;
  }

  static buildUpgradeCard(game, upg, activeSpec) {
    const rate = StatEvaluator.rate;
    const stored = HangarStorage.getCount(game, 'upgrade', upg.id);
    const mounted = HangarStorage.getMountedCount(game, 'upgrade', upg.id);
    const cost = Number(upg.cost || 0);
    const canBuy1 = game.budgetRemaining >= cost - 1e-6;
    const incompat = Boolean(upg.isAllowed && activeSpec && !upg.isAllowed(activeSpec));
    const specialHtml = (window.BehaviorCodex && typeof window.BehaviorCodex.renderCardSummaryHtml === 'function')
      ? window.BehaviorCodex.renderCardSummaryHtml('upgrade', upg) : '';

    return `
      <article class="ord-card ${stored > 0 ? 'has-stock' : ''}">
        <div class="ord-card-top">
          <div class="ord-card-title">${upg.name}</div>
          <span class="ord-card-cost ${rate('cost_upgrade', cost).colorClass}">$${cost.toFixed(1)}M</span>
        </div>
        <div class="ord-chip-row">
          <span class="m3-chip secondary">${upg.category}</span>
          <span class="m3-chip ${rate('component_mass', upg.mass).colorClass}">+${upg.mass} kg</span>
          <span class="m3-chip">1 Socket</span>
          ${activeSpec ? `<span class="m3-chip ${incompat ? 'error' : 'round'}">${incompat ? 'Not for active jet' : 'Fits active jet'}</span>` : ''}
        </div>
        ${specialHtml}
        <p class="ord-card-desc">${upg.desc}</p>
        <div class="ord-stock-row">
          <span class="ord-stock-pill ${stored > 0 ? 'owned' : ''}">Stored: <b>${stored}</b></span>
          <span class="ord-stock-pill">Mounted: <b>${mounted}</b></span>
          ${stored > 0 ? `<button type="button" class="ord-mini-btn danger" data-ord-del="upgrade:${upg.id}" title="Delete all stored units and refund">Delete (${stored})</button>` : ''}
        </div>
        <div class="ord-card-actions">
          <button type="button" class="spec-inspect-btn" data-inspect-type="upgrade" data-inspect-id="${upg.id}">Specs</button>
          ${stored > 0 ? `<button type="button" class="m3-btn-tonal neutral m3-btn-sm" data-ord-sell="upgrade:${upg.id}:1">-1</button>` : ''}
          <button type="button" class="m3-btn-primary m3-btn-sm ord-buy-one" data-ord-buy="upgrade:${upg.id}:1" ${canBuy1 ? '' : 'disabled'}>Buy $${cost.toFixed(1)}M</button>
        </div>
      </article>`;
  }
}

window.OrdnanceCards = OrdnanceCards;
