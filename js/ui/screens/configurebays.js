/**
 * js/ui/screens/configurebays.js - Mounted weapon bay group renderer for Configure workbench.
 */

class ConfigureBays {
  static renderGroup(spec, metrics, stationKey, title, tag, tagClass, cap, items) {
    if (cap <= 0 && items.length === 0) return '';
    const rate = StatEvaluator.rate;
    const used = items.reduce((s, d) => s + d.slots, 0);
    const rem = Math.max(0, cap - used);
    const rows = items.map((d, i) => {
      const w = d.w;
      const dmg = w.damage !== undefined ? w.damage : 0;
      let metricHtml = `<b class="${rate('missile_damage', dmg).colorClass}">${dmg} HP</b>`;
      if (w.isTargetingPod) metricHtml = `<b class="${rate('spot_range', w.spotRangeKm || 40).colorClass}">${w.spotRangeKm || 40} km</b>`;
      else if (w.isJammerPod) metricHtml = `<b class="${rate('jam_efficiency', w.jamEfficiency || 0.3).colorClass}">-${Math.round((w.jamEfficiency || 0.3) * 100)}%</b>`;
      else if (w.isDecoy || w.isDecoyDrone) metricHtml = `<b class="${rate('ammo_count', w.ammoCount || 2).colorClass}">${w.ammoCount || 2}x</b>`;
      else if (w.isGunpod) metricHtml = `<b class="${rate('gun_dps', w.damagePerSec || 2.8).colorClass}">${(w.damagePerSec || 2.8).toFixed(1)} HP/s</b>`;
      const rngHtml = w.rangeKm ? `<span class="${rate('missile_range', w.rangeKm).colorClass}">${w.rangeKm}km</span>` : '';
      const seeker = w.isTargetingPod ? 'TGP' : (w.isJammerPod ? 'ECM' : (w.isDecoyDrone ? 'MALD' : (w.isDecoy ? 'DECOY' : (w.seeker || 'GUIDED'))));
      const canUp = i > 0 || (stationKey === 'EXTERNAL' && w.slotType === 'INTERNAL' && metrics.remainingInternal >= d.slots) || (stationKey === 'CENTERLINE' && w.slotType !== 'CENTERLINE' && metrics.remainingExternal >= d.slots);
      const canDn = i < items.length - 1 || (stationKey === 'INTERNAL' && metrics.remainingExternal >= d.slots) || (stationKey === 'EXTERNAL' && spec.hasCenterline && metrics.centerlineCapacity - metrics.centerlineUsed >= d.slots);
      return `
        <div class="cfgp-mount station-${stationKey.toLowerCase()}">
          <div class="cfgp-mount-order">
            <button type="button" class="cfgp-arrow" data-cfgp-up="${d.wIdx}" ${canUp ? '' : 'disabled'} aria-label="Move up"><img src="icons/arrowup.svg" width="8" height="8" alt=""></button>
            <button type="button" class="cfgp-arrow" data-cfgp-dn="${d.wIdx}" ${canDn ? '' : 'disabled'} aria-label="Move down"><img src="icons/arrowdown.svg" width="8" height="8" alt=""></button>
          </div>
          <div class="cfgp-mount-info">
            <div class="cfgp-mount-name">${w.name}</div>
            <div class="cfgp-mount-meta">${d.slots}S &middot; ${metricHtml} ${rngHtml ? `&middot; ${rngHtml}` : ''} &middot; <span class="cfgp-seeker">${seeker}</span></div>
          </div>
          <div class="cfgp-mount-acts">
            <button type="button" class="spec-inspect-btn small" data-inspect-type="weapon" data-inspect-id="${w.id}">Specs</button>
            <button type="button" class="cfgp-store-btn" data-cfgp-unwpn="${d.wIdx}" title="Return to storage">Store</button>
          </div>
        </div>`;
    }).join('');

    const emptyBtn = rem > 0
      ? `<button type="button" class="cfgp-empty-bay" data-cfgp-target="${stationKey}">+ Equip to ${title} (${rem} ${rem === 1 ? 'slot' : 'slots'} free)</button>`
      : '';
    return `
      <div class="cfgp-bay-group">
        <div class="cfgp-bay-head">
          <span>${title} <b>${used}/${cap}</b></span>
          <span class="m3-chip ${tagClass}">${tag}</span>
        </div>
        <div class="cfgp-bay-list">${rows}${emptyBtn}</div>
      </div>`;
  }
}

window.ConfigureBays = ConfigureBays;
