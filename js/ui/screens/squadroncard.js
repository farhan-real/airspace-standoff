/**
 * js/ui/screens/squadroncard.js - Overview card builder for Squadron screen.
 */

class SquadronOverviewCard {
  static ROLE_COLORS = {
    STEALTH: 'var(--md-cat-stealth)',
    SUPERIORITY: 'var(--md-cat-superiority)',
    MULTIROLE: 'var(--md-cat-multirole)',
    STRIKE: 'var(--md-cat-strike)',
    EW: 'var(--md-cat-ew)',
    DRONES: 'var(--md-cat-drones)',
    EXPERIMENTAL: 'var(--md-cat-experimental)'
  };

  static buildHtml(pm, item, sIdx) {
    const acMap = window.AIRCRAFT_CATALOG || {};
    const wpnMap = window.WEAPONS_CATALOG || {};
    const gunsMap = window.AUTOCANNONS_CATALOG || {};
    const spec = acMap[item.specId];
    if (!spec) return '';

    const metrics = LoadoutMetrics.calculate(spec, item.weapons || [], item.upgrades || [], item.chosenGunId, item.isLead);
    const counts = new Map();
    (item.weapons || []).forEach(w => {
      const id = typeof w === 'object' && w ? (w.id || w.specId) : w;
      const obj = wpnMap[id];
      const lbl = obj ? (obj.shortName || obj.name || id) : id;
      counts.set(lbl, (counts.get(lbl) || 0) + 1);
    });
    const wpnChips = Array.from(counts.entries()).slice(0, 6).map(([lbl, cnt]) => `<span class="sq-ov-wpn">${lbl}${cnt > 1 ? ` &times;${cnt}` : ''}</span>`).join('') || '<span class="modes-section-hint">No weapons mounted</span>';
    const catClass = `cat-${(spec.category || 'multirole').toLowerCase()}`;
    const match = (typeof PresetMatcher !== 'undefined') ? PresetMatcher.match(item.specId, item.weapons || [], item.chosenGunId, item.upgrades || [], pm.customLoadouts) : null;
    const gunObj = gunsMap[item.chosenGunId || spec.builtInGun];
    const gunName = gunObj ? gunObj.name.split(' ')[0] : 'Gun';
    const upgUsed = (item.upgrades || []).length;
    const upgCap = spec.upgradeSockets || 0;

    return `
      <article class="sq-overview-card ${item.isLead ? 'is-lead' : ''}">
        <div class="sq-ov-top">
          <div class="sq-ov-id">
            <div class="sq-ov-kicker">
              <span class="sq-ov-num">#${sIdx + 1}</span>
              <span class="m3-chip ${catClass}">${spec.category}</span>
              ${item.isLead ? '<span class="m3-chip tertiary round">Lead</span>' : ''}
              <span class="m3-chip round">${item.callsign || `Viper ${sIdx + 1}`}</span>
            </div>
            <div class="sq-ov-name">${spec.name}</div>
            <span class="modes-section-hint">${gunName} &middot; ${upgUsed}/${upgCap} systems &middot; ${(item.weapons || []).length} stores${match ? ` &middot; ${match.type === 'exact' ? 'Preset' : 'Mod'}: ${match.name}` : ''}</span>
          </div>
          <span class="sq-ov-cost">$${metrics.totalCost.toFixed(1)}M</span>
        </div>
        <div class="sq-ov-stats">
          <div class="sq-ov-stat"><span>Speed</span><b>M ${metrics.loadedSpeed.toFixed(2)}</b></div>
          <div class="sq-ov-stat"><span>RCS</span><b>${metrics.formatRcs(metrics.loadedRcs)} m&sup2;</b></div>
          <div class="sq-ov-stat"><span>Hull</span><b>${metrics.loadedHp} HP</b></div>
          <div class="sq-ov-stat"><span>Load</span><b style="color:${metrics.weightColor};">${metrics.wrPercent}%</b></div>
        </div>
        <div class="sq-ov-weapons">${wpnChips}</div>
        <div class="sq-ov-actions">
          <button type="button" class="m3-btn-primary m3-btn-sm" data-sq-cfg="${sIdx}">Configure</button>
          <button type="button" class="m3-btn-tonal neutral m3-btn-sm" data-sq-lead="${sIdx}" ${item.isLead ? 'disabled' : ''}>Set Lead</button>
          <button type="button" class="m3-btn-tonal neutral m3-btn-sm" data-sq-clone="${sIdx}">Clone</button>
          <button type="button" class="m3-btn-error m3-btn-sm" data-sq-rm="${sIdx}">Remove</button>
        </div>
      </article>`;
  }
}

window.SquadronOverviewCard = SquadronOverviewCard;
