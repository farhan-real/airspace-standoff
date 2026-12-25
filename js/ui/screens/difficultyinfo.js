/**
 * js/ui/screens/difficultyinfo.js - Manual-sourced colored enemy difficulty intelligence panel.
 */

class DifficultyInfo {
  static AIR_INTEL = {
    CADET: { fleet: '3-5 jets', roles: ['Basic Sweep'], approach: 'Direct charge', leadLoss: 'Panic (6.0s)', search: '42 km / 25%', fireDist: 'Max range', speedCtrl: 'Flat burner', alt: 'Level flight', maneuverRange: '11.5 km Basic', adapt: '25%' },
    BUFFER: { fleet: '4-6 jets', roles: ['Sweep', 'Intercept'], approach: 'Direct center', leadLoss: 'Hesitation (5.5s)', search: '50 km / 35%', fireDist: '65-90% max', speedCtrl: 'Cruise throttle', alt: 'Rare climbs', maneuverRange: '13 km Basic', adapt: '35%' },
    VETERAN: { fleet: '5-7 jets', roles: ['Sweep', 'Intercept', 'Dogfight'], approach: 'Straight path', leadLoss: 'Confused (5.0s)', search: '65 km / 50%', fireDist: '55-85% max', speedCtrl: 'Normal cruise', alt: 'Occasional climbs', maneuverRange: '15 km +Split-S', adapt: '50%' },
    ESCALATED: { fleet: '6-8 jets', roles: ['Sweep', 'Intercept', 'Dogfight', 'SEAD'], approach: 'Offset route', leadLoss: 'Hesitation (4.5s)', search: '78 km / 65%', fireDist: '45-80% max', speedCtrl: 'Turn step', alt: 'Basic climbs', maneuverRange: '17 km +Corner', adapt: '65%' },
    ELITE: { fleet: '7-9 jets', roles: ['Intercept', 'Dogfight', 'Strike', 'SEAD', 'Swarm'], approach: 'High sweep', leadLoss: 'Pause (4.0s)', search: '92 km / 78%', fireDist: '40-75% max', speedCtrl: 'Best turn speed', alt: 'Climbs as needed', maneuverRange: '19 km +Cobra', adapt: '78%' },
    FORWARD: { fleet: '7-9 jets', roles: ['Snipers', 'Strike', 'SEAD', 'Swarm'], approach: 'Flank sweep', leadLoss: 'Pause (3.8s)', search: '105 km / 85%', fireDist: '40-70% max', speedCtrl: 'Corner speed', alt: 'Tactical climb', maneuverRange: '21 km Full', adapt: '85%' },
    ACE: { fleet: '8-10 jets', roles: ['Snipers', 'Ambush', 'Dogfight', 'SEAD', 'Swarm'], approach: 'Outer hold', leadLoss: 'Wingman leads (3.5s)', search: '120 km / 92%', fireDist: '35-70% max', speedCtrl: 'Corner speed', alt: 'High perch', maneuverRange: '23 km Full', adapt: '92%' },
    FORTIFIED: { fleet: '8-11 jets', roles: ['Superfighters', 'Snipers', 'Ambush', 'SEAD'], approach: 'Pincer bracket', leadLoss: 'Wingman leads (3.0s)', search: '135 km / 96%', fireDist: '30-65% max', speedCtrl: 'Energy steps', alt: 'Stratospheric', maneuverRange: '25 km Full', adapt: '96%' },
    MASTER: { fleet: '9-11 jets', roles: ['Superfighters', 'Snipers', 'Ambush', 'SEAD', 'Swarm'], approach: 'Flank attack', leadLoss: 'Falls back (2.5s)', search: '155 km / 98%', fireDist: 'Top accuracy', speedCtrl: 'Smooth turns', alt: 'High/low spread', maneuverRange: '27 km Full', adapt: '100%' },
    LEGEND: { fleet: '9-12 jets', roles: ['Full Superfighter Wing'], approach: 'Multi-angle', leadLoss: 'Instant defense (1.8s)', search: '180 km / 100%', fireDist: 'Lethal traps', speedCtrl: 'Master energy', alt: 'Aggressive climb', maneuverRange: '30 km Master', adapt: '100%' }
  };

  static tierColor(mult) {
    if (mult >= 2.3) return 'var(--stat-tier-5)';
    if (mult >= 1.75) return 'var(--stat-tier-4)';
    if (mult >= 1.25) return 'var(--stat-tier-3)';
    if (mult >= 0.9) return 'var(--stat-tier-1)';
    return 'var(--stat-tier-2)';
  }

  static severityColor(ratio) {
    if (ratio >= 0.78) return 'var(--stat-tier-5)';
    if (ratio >= 0.56) return 'var(--stat-tier-4)';
    if (ratio >= 0.36) return 'var(--stat-tier-3)';
    if (ratio >= 0.2) return 'var(--stat-tier-1)';
    return 'var(--stat-tier-2)';
  }

  static barCell(label, text, ratio) {
    const pct = Math.min(100, Math.max(4, Math.round(ratio * 100)));
    const col = this.severityColor(ratio);
    return `
      <div class="diff-stat-cell bar">
        <div class="diff-stat-head"><span class="diff-stat-label">${label}</span><b style="color:${col};">${text}</b></div>
        <div class="m3-meter"><div class="m3-meter-fill" style="transform:translateX(${pct - 100}%);background:${col};"></div></div>
      </div>`;
  }

  static cell(label, text, color = 'var(--md-on-surface)') {
    return `<div class="diff-stat-cell"><span class="diff-stat-label">${label}</span><b class="diff-stat-val" style="color:${color};">${text}</b></div>`;
  }

  static render(isAttack, key, d) {
    if (isAttack) return this.renderAttack(d);
    return this.renderAir(key, d);
  }

  static renderAir(key, d) {
    const info = this.AIR_INTEL[key] || this.AIR_INTEL.VETERAN;
    const tCol = this.tierColor(d.scoreMultiplier);
    const fmtDoctrine = String(d.formationDoctrine || '').replace(/_/g, ' ').toLowerCase();
    const adaptNum = parseInt(info.adapt, 10) / 100;
    const leadCol = d.scoreMultiplier >= 2.0 ? 'var(--stat-tier-5)' : (d.scoreMultiplier >= 1.25 ? 'var(--stat-tier-3)' : 'var(--stat-tier-2)');

    return `
      <div class="diff-intel-banner">
        <div>
          <span class="diff-intel-kicker" style="color:${tCol};">${d.name}</span>
          <div class="diff-intel-sub">Formation: <b>${fmtDoctrine}</b> &middot; Approach: <b>${info.approach}</b> &middot; 3D Combat: <b>${d.verticalCombat ? info.alt : 'Level flight'}</b></div>
        </div>
        <span class="m3-chip round" style="background:color-mix(in srgb, ${tCol} 20%, transparent);color:${tCol};">${info.fleet} &middot; ${d.scoreMultiplier.toFixed(2)}x VP</span>
      </div>

      <div class="diff-stats-bars">
        ${this.barCell('Maneuver Rate', `${Math.round(d.maneuverChance * 100)}% (${d.maneuverCooldownSec}s)`, d.maneuverChance)}
        ${this.barCell('Notch Accuracy', `${Math.round(d.notchChance * 100)}% (&plusmn;${d.notchToleranceDeg}&deg;)`, d.notchChance)}
        ${this.barCell('Decoy Filter', `${Math.round(d.decoyDiscrimination * 100)}% spot`, d.decoyDiscrimination)}
        ${this.barCell('Dynamic AI Adapt', info.adapt, adaptNum)}
      </div>

      <div class="diff-stats-grid">
        ${this.cell('Enemy Budget', `$${d.budgetCap.toFixed(0)}M`, this.severityColor(d.budgetCap / 650))}
        ${this.cell('Reaction Delay', `${d.reactionCooldown.toFixed(1)}s`, this.severityColor(1 - d.reactionCooldown / 7.5))}
        ${this.cell('Focus / Aces', `${d.attentionSlots} slots / ${d.aceCount}`, d.aceCount >= 2 ? 'var(--stat-tier-5)' : (d.aceCount >= 1 ? 'var(--stat-tier-3)' : 'var(--stat-tier-2)'))}
        ${this.cell('Search / Re-lock', info.search, 'var(--stat-tier-1)')}
        ${this.cell('Salvo / Mixed', `Up to ${d.salvoMaxMissiles}x (${Math.round((d.mixedSeekerChance || 0) * 100)}%)`, d.salvoMaxMissiles >= 3 ? 'var(--stat-tier-5)' : (d.salvoMaxMissiles === 2 ? 'var(--stat-tier-3)' : 'var(--stat-tier-2)'))}
        ${this.cell('Shot Cooldown', `${d.shotCooldownSec.toFixed(1)}s`, 'var(--md-secondary)')}
        ${this.cell('Reserve Hold', `${Math.round(d.reserveRatio * 100)}%`, this.severityColor(d.reserveRatio * 1.4))}
        ${this.cell('Inbound / Overkill', `Max ${d.maxInboundPerTarget} / -${Math.round(d.inboundKillDiscount * 100)}%`, 'var(--stat-tier-3)')}
        ${this.cell('Firing Distance', info.fireDist, leadCol)}
        ${this.cell('Speed Control', info.speedCtrl, 'var(--stat-tier-1)')}
        ${this.cell('Defense Range', info.maneuverRange, leadCol)}
        ${this.cell('Lead Loss Reaction', info.leadLoss, leadCol)}
      </div>

      <div class="diff-roles-row">
        <span class="diff-stat-label">Active Roles:</span>
        ${info.roles.map(r => `<span class="m3-chip round secondary">${r}</span>`).join('')}
      </div>`;
  }

  static renderAttack(d) {
    const tCol = this.tierColor(d.scoreMultiplier);
    const poolText = (arr) => (arr && arr.length) ? arr.slice(0, 3).map(s => s.replace(/^SAM_|^AAA_|^EW_RADAR_|^CIWS_/, '')).join(', ') : 'None';
    const qraCol = this.tierColor(d.scoreMultiplier);
    return `
      <div class="diff-intel-banner">
        <div>
          <span class="diff-intel-kicker" style="color:${tCol};">${d.name}</span>
          <div class="diff-intel-sub">Primary [OBJ]: <b>${d.primaryObjectiveCount}</b> &middot; QRA Tier: <b style="color:${qraCol};">${d.qraDifficulty}</b> &middot; Alert Radius: <b>${d.dispersalAlertKm} km</b></div>
        </div>
        <span class="m3-chip round" style="background:color-mix(in srgb, ${tCol} 20%, transparent);color:${tCol};">${d.scoreMultiplier.toFixed(2)}x VP</span>
      </div>

      <div class="diff-stats-bars">
        ${this.barCell('EMCON Shutdown', `${Math.round((d.emconChance || 0) * 100)}% (${d.emconCooldownSec}s)`, d.emconChance || 0)}
        ${this.barCell('Network Cueing', `${Math.round((d.networkCueing || 0) * 100)}%`, d.networkCueing || 0)}
        ${this.barCell('CIWS Intercept', `${Math.round((d.ciwsInterceptRate || 0) * 100)}%`, d.ciwsInterceptRate || 0)}
        ${this.barCell('Pair Scramble', `${Math.round((d.scramblePairChance || 0) * 100)}%`, d.scramblePairChance || 0)}
      </div>

      <div class="diff-stats-grid">
        ${this.cell('LR SAM', `${d.lrSamCount} (${poolText(d.lrSamPool)})`, d.lrSamCount >= 2 ? 'var(--stat-tier-5)' : (d.lrSamCount ? 'var(--stat-tier-4)' : 'var(--stat-tier-2)'))}
        ${this.cell('MR SAM', `${d.mrSamCount} (${poolText(d.mrSamPool)})`, d.mrSamCount >= 2 ? 'var(--stat-tier-4)' : (d.mrSamCount ? 'var(--stat-tier-3)' : 'var(--stat-tier-2)'))}
        ${this.cell('SR SAM', `${d.srSamCount} (${poolText(d.srSamPool)})`, 'var(--stat-tier-3)')}
        ${this.cell('CIWS / AAA', `${d.ciwsCount} CIWS / ${d.aaaCount} AAA`, d.ciwsCount >= 2 ? 'var(--stat-tier-5)' : 'var(--stat-tier-3)')}
        ${this.cell('EW Radars', `${d.ewRadarCount} sites`, 'var(--stat-tier-1)')}
        ${this.cell('Jammer / ELINT', `${d.jammerCount} jam / ${d.elintCount} elint`, d.jammerCount >= 2 ? 'var(--stat-tier-5)' : 'var(--md-secondary)')}
        ${this.cell('Comms / Power / Decoy', `${d.commsCount} / ${d.powerCount} / ${d.decoyCount}`, 'var(--md-primary)')}
        ${this.cell('SAM Reaction / Salvo', `${d.samReactionDelaySec.toFixed(1)}s / ${d.salvoSize}x`, this.severityColor(1 - d.samReactionDelaySec / 5))}
        ${this.cell('Ambush Hold', `${Math.round((d.ambushHoldRatio || 0) * 100)}% range`, 'var(--stat-tier-3)')}
        ${this.cell('Airbase Sites', `${d.runwayCount} RWY / ${d.hasCount} HAS / ${d.hangarCount} HGR`, 'var(--stat-tier-1)')}
        ${this.cell('Depots', `${d.fuelCount} fuel / ${d.munitionCount} ammo`, 'var(--stat-tier-3)')}
        ${this.cell('QRA Air / Base', `${d.qraInitialCount} air + ${d.airbaseAircraftCount} (${d.takeoffIntervalSec}s)`, qraCol)}
      </div>`;
  }
}

window.DifficultyInfo = DifficultyInfo;
