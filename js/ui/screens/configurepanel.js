/**
 * js/ui/screens/configurepanel.js - Wide M3 Expressive aircraft loadout workbench for Configure screen.
 */

class ConfigureAircraftPanel {
  static build(pm, controller, item, sIdx) {
    const acMap = window.AIRCRAFT_CATALOG || {};
    const wpnMap = window.WEAPONS_CATALOG || {};
    const upgMap = window.UPGRADES_CATALOG || {};
    const gunsMap = window.AUTOCANNONS_CATALOG || {};
    const spec = acMap[item.specId];
    if (!spec) return document.createElement('div');

    if (!item.weapons) item.weapons = [];
    if (!item.upgrades) item.upgrades = [];
    if (!item.chosenGunId) item.chosenGunId = spec.builtInGun || 'M61A2';
    if (!item.callsign) {
      const pool = window.CALLSIGN_POOL || ['Trigger', 'Mobius', 'Cipher'];
      item.callsign = pool[(sIdx * 3) % pool.length] || `Viper ${sIdx + 1}`;
    }

    RosterStationsRenderer.normalizeWeapons(item, spec);
    const metrics = LoadoutMetrics.calculate(spec, item.weapons, item.upgrades, item.chosenGunId, item.isLead);
    const rate = StatEvaluator.rate;
    const rG = rate('glimit', spec.G_limit || 9.0);
    const activeGun = gunsMap[item.chosenGunId] || gunsMap[spec.builtInGun] || gunsMap['M61A2'];
    const gunDmg = activeGun ? (activeGun.damagePerSec || 2.5) : 2.5;
    const gunTotalHp = activeGun && activeGun.defaultAmmo && activeGun.damagePerBurst ? Math.round(activeGun.defaultAmmo * activeGun.damagePerBurst) : 0;
    const cat = (spec.category || 'MULTIROLE').toLowerCase();
    const match = (typeof PresetMatcher !== 'undefined') ? PresetMatcher.match(item.specId, item.weapons, item.chosenGunId, item.upgrades, pm.customLoadouts) : null;
    const schematicHtml = window.AirframeSchematic ? AirframeSchematic.renderLoadoutWidget(spec, metrics, pm.targetEquipStation) : '';
    const socketCount = spec.upgradeSockets || 0;

    let socketsHtml = '';
    for (let u = 0; u < socketCount; u++) {
      const raw = item.upgrades[u];
      const upgId = (typeof raw === 'object' && raw !== null) ? (raw.id || raw.specId) : raw;
      const upg = upgMap[upgId];
      if (upg) {
        socketsHtml += `
          <div class="cfgp-socket filled">
            <div class="cfgp-socket-main">
              <span class="m3-chip secondary">${upg.category || 'SYS'}</span>
              <span class="cfgp-socket-name">${upg.name || upgId}</span>
            </div>
            <div class="cfgp-socket-acts">
              <button type="button" class="spec-inspect-btn small" data-inspect-type="upgrade" data-inspect-id="${upg.id}">Specs</button>
              <button type="button" class="cfgp-store-btn" data-cfgp-unupg="${u}" title="Return to storage">Store</button>
            </div>
          </div>`;
      } else {
        socketsHtml += `<button type="button" class="cfgp-socket empty" data-cfgp-filter="upgrades">+ Empty System Socket</button>`;
      }
    }

    const renderGroup = (st, t, tag, tc, cap, list) => ConfigureBays.renderGroup(spec, metrics, st, t, tag, tc, cap, list);

    const intItems = [], extItems = [], ctrItems = [];
    item.weapons.forEach((entry, wIdx) => {
      const w = wpnMap[entry.id];
      if (!w) return;
      const d = { wId: entry.id, w, wIdx, slots: Number(w.slots || 1) };
      if (entry.station === 'INTERNAL') intItems.push(d);
      else if (entry.station === 'CENTERLINE') ctrItems.push(d);
      else extItems.push(d);
    });

    const el = document.createElement('div');
    el.className = 'cfgp-root';
    el.dataset.sidx = sIdx;
    el.innerHTML = `
      <div class="cfgp-hero">
        <div class="cfgp-hero-top">
          <div class="cfgp-id-line">
            <span class="sq-ov-num">#${sIdx + 1}</span>
            <button type="button" class="cfgp-callsign-btn" id="cfgp-rename-cs" title="Rename callsign">${item.isLead ? '★ ' : ''}${item.callsign}</button>
            <h2 class="cfgp-model">${spec.name}</h2>
            <span class="m3-chip cat-${cat}">${spec.category}</span>
            ${match ? `<span class="m3-chip ${match.type === 'exact' ? 'primary' : 'tertiary'}">${match.type === 'exact' ? 'Preset' : 'Mod'}: ${match.name}</span>` : ''}
          </div>
          <div class="cfgp-hero-right">
            <span class="cfgp-cost ${metrics.costColorClass}">$${metrics.totalCost.toFixed(1)}M</span>
            <button type="button" class="spec-inspect-btn" data-inspect-type="airframe" data-inspect-id="${spec.id}">Specs</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="cfgp-lead" ${item.isLead ? 'disabled' : ''}>${item.isLead ? 'Lead' : 'Set Lead'}</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="cfgp-save">Save</button>
            <button type="button" class="m3-btn-tonal neutral m3-btn-sm" id="cfgp-clone">Clone</button>
            <button type="button" class="m3-btn-error m3-btn-sm" id="cfgp-remove">Remove</button>
          </div>
        </div>

        <div class="cfgp-stats-strip">
          <div class="cfgp-stat"><span>Speed</span>${metrics.speedDualHtml}</div>
          <div class="cfgp-stat"><span>Agility</span>${metrics.agilityDualHtml}</div>
          <div class="cfgp-stat"><span>Radar</span>${metrics.radarDualHtml}</div>
          <div class="cfgp-stat"><span>RCS</span>${metrics.rcsDualHtml}</div>
          <div class="cfgp-stat"><span>Hull</span>${metrics.armorDualHtml}</div>
          <div class="cfgp-stat"><span>G-Limit</span><b class="${rG.colorClass}">${(spec.G_limit || 9).toFixed(1)} G</b></div>
          <div class="cfgp-stat load">
            <span>Payload <b style="color:${metrics.weightColor};">${metrics.weightCategory} ${metrics.wrPercent}%</b></span>
            <div class="m3-meter"><div class="m3-meter-fill" style="transform:translateX(${Math.min(100, metrics.wrPercent) - 100}%);background:${metrics.weightColor};"></div></div>
          </div>
        </div>
      </div>

      <div class="cfgp-columns">
        <div class="cfgp-col-left">
          ${schematicHtml}
          <div class="cfgp-card">
            <div class="cfgp-card-head">
              <span>Built-in Gun</span>
              <span class="m3-chip ${rate('gun_dps', gunDmg).colorClass}">${gunDmg.toFixed(1)} HP/s</span>
            </div>
            <div id="cdd-cfgp-gun" class="cfgp-gun-dd"></div>
            <div class="cfgp-gun-stats">
              <span>RNG <b class="${rate('gun_range', activeGun.rangeKm).colorClass}">${activeGun.rangeKm}km</b></span>
              <span>MAG <b class="${rate('gun_ammo', activeGun.defaultAmmo).colorClass}">${activeGun.defaultAmmo}</b></span>
              <span>TOTAL <b class="stat-tier-2">${gunTotalHp} HP</b></span>
              <button type="button" class="spec-inspect-btn small" data-inspect-type="gun" data-inspect-id="${activeGun.id}">Specs</button>
            </div>
          </div>
          <div class="cfgp-card">
            <div class="cfgp-card-head">
              <span>Avionics &amp; Systems</span>
              <span class="m3-chip round secondary">${item.upgrades.length}/${socketCount}</span>
            </div>
            <div class="cfgp-sockets">${socketsHtml}</div>
          </div>
        </div>

        <div class="cfgp-col-right cfgp-card">
          <div class="cfgp-card-head">
            <span>Mounted Stores</span>
            <span class="modes-section-hint">${item.weapons.length} equipped &middot; Store returns to inventory</span>
          </div>
          ${renderGroup('INTERNAL', 'Internal Bay', 'Stealth', 'primary', metrics.internalCapacity, intItems)}
          ${renderGroup('EXTERNAL', 'External Pylons', 'Standard', 'secondary', metrics.externalCapacity, extItems)}
          ${metrics.hasCenterline || ctrItems.length > 0 ? renderGroup('CENTERLINE', 'Centerline', 'Heavy', 'tertiary', metrics.centerlineCapacity, ctrItems) : ''}
        </div>
      </div>`;

    this.bind(el, pm, controller, item, spec, sIdx, gunsMap);
    return el;
  }

  static bind(el, pm, controller, item, spec, sIdx, gunsMap) {
    el._initGunDropdown = () => {
      if (typeof CustomDropdown === 'undefined') return;
      const gunOpts = Object.values(gunsMap).map(g => {
        const ok = window.AircraftRegistry.isGunCompatible(spec, g);
        return { value: g.id, text: ok ? `${g.name} (${g.damagePerSec} HP/s)` : `${g.name} (incompatible)`, disabled: !ok };
      });
      CustomDropdown.setup('cdd-cfgp-gun', {
        value: item.chosenGunId,
        options: gunOpts,
        onChange: (val) => {
          const g = gunsMap[val];
          if (g && window.AircraftRegistry.isGunCompatible(spec, g)) {
            item.chosenGunId = val;
            pm.updateSquadronCard(sIdx);
            if (typeof AudioSys !== 'undefined') AudioSys.playClick();
          }
        }
      });
    };

    el.querySelector('#cfgp-rename-cs').onclick = () => pm.openCallsignPickerModal(sIdx);
    el.querySelector('#cfgp-lead').onclick = () => pm.setLeadAirframe(sIdx);
    el.querySelector('#cfgp-save').onclick = () => pm.saveSquadronBayConfig(sIdx);
    el.querySelector('#cfgp-clone').onclick = () => pm.cloneAirframe(sIdx);
    el.querySelector('#cfgp-remove').onclick = () => {
      const returned = HangarStorage.returnLoadoutToStorage(pm.game, item);
      pm.game.procurementSquadron.splice(sIdx, 1);
      if (pm.activeBayIndex >= pm.game.procurementSquadron.length) {
        pm.activeBayIndex = Math.max(0, pm.game.procurementSquadron.length - 1);
      }
      if (returned > 0 && typeof AudioSys !== 'undefined') AudioSys.playClick();
      pm.updateUI();
    };

    el.querySelectorAll('[data-target-station]').forEach(btn => {
      btn.onclick = () => {
        const st = btn.getAttribute('data-target-station');
        pm.targetEquipStation = (pm.targetEquipStation === st) ? null : st;
        controller.syncTargetPill();
        controller.renderLoadoutOnly();
        controller.renderStoredPane();
        if (window.innerWidth < 900) controller.setMobView('stored');
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
    el.querySelectorAll('[data-cfgp-target]').forEach(btn => {
      btn.onclick = () => {
        pm.targetEquipStation = btn.dataset.cfgpTarget;
        if (controller.storedTab === 'upgrades') controller.storedTab = 'a2a';
        controller.syncTargetPill();
        controller.renderLoadoutOnly();
        controller.renderStoredPane();
        if (window.innerWidth < 900) controller.setMobView('stored');
      };
    });
    el.querySelectorAll('[data-cfgp-filter]').forEach(btn => {
      btn.onclick = () => {
        controller.storedTab = btn.dataset.cfgpFilter;
        controller.renderStoredPane();
        if (window.innerWidth < 900) controller.setMobView('stored');
      };
    });
    el.querySelectorAll('[data-cfgp-unwpn]').forEach(btn => {
      btn.onclick = () => {
        const wIdx = parseInt(btn.dataset.cfgpUnwpn, 10);
        const [removed] = item.weapons.splice(wIdx, 1);
        const rid = removed && typeof removed === 'object' ? removed.id : removed;
        if (rid) HangarStorage.addToStorage(pm.game, 'weapon', rid, 1);
        pm.updateSquadronCard(sIdx);
        controller.renderStoredPane();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
    el.querySelectorAll('[data-cfgp-unupg]').forEach(btn => {
      btn.onclick = () => {
        const uIdx = parseInt(btn.dataset.cfgpUnupg, 10);
        const [removed] = item.upgrades.splice(uIdx, 1);
        const rid = removed && typeof removed === 'object' ? removed.id : removed;
        if (rid) HangarStorage.addToStorage(pm.game, 'upgrade', rid, 1);
        pm.updateSquadronCard(sIdx);
        controller.renderStoredPane();
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
    el.querySelectorAll('[data-cfgp-up]').forEach(btn => {
      btn.onclick = () => RosterStationsRenderer.moveWeaponUp(pm, sIdx, parseInt(btn.dataset.cfgpUp, 10));
    });
    el.querySelectorAll('[data-cfgp-dn]').forEach(btn => {
      btn.onclick = () => RosterStationsRenderer.moveWeaponDown(pm, sIdx, parseInt(btn.dataset.cfgpDn, 10));
    });
  }
}

window.ConfigureAircraftPanel = ConfigureAircraftPanel;
