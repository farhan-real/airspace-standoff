/**
 * js/ui/screens/modecopy.js - Mode descriptions and doctrine modifier tag builder.
 */

class ModesCopy {
  static MODE_COPY = {
    SP_SKIRMISH: { tag: '1P Air', desc: 'Air battle between your squadron and an AI wing matched to your chosen difficulty and doctrine.' },
    TP_SKIRMISH: { tag: '2P Hotseat', desc: 'Local versus match using cloned rosters, live Blue/Red switching, and pre-identified contacts.' },
    SP_DYNAMIC: { tag: '1P Waves', desc: 'Ongoing battle where friendly and hostile reinforcement wings enter every 80 seconds.' },
    SP_ATTACK: { tag: '1P Strike', desc: 'Strike primary objectives marked [OBJ] against layered SAM belts, radars, and QRA airbases.' }
  };

  static buildDoctrineMods(doc, isAttack) {
    const mods = [];
    if (isAttack) {
      if (doc.extraLrSam) mods.push(`+${doc.extraLrSam} LR SAM`);
      if (doc.extraMrSam) mods.push(`+${doc.extraMrSam} MR SAM`);
      if (doc.extraSrSam) mods.push(`+${doc.extraSrSam} SR SAM`);
      if (doc.extraCiws) mods.push(`+${doc.extraCiws} CIWS`);
      if (doc.extraAaa) mods.push(`+${doc.extraAaa} AAA`);
      if (doc.extraJammer) mods.push(`+${doc.extraJammer} Jammer`);
      if (doc.extraDecoy) mods.push(`+${doc.extraDecoy} Decoy`);
      if (doc.extraEwRadar) mods.push(`+${doc.extraEwRadar} EW Radar`);
      if (doc.extraGapFiller) mods.push(`+${doc.extraGapFiller} Gap-Filler`);
      if (doc.extraInitialCap) mods.push(`+${doc.extraInitialCap} Start CAP`);
      if (doc.emconBonus) mods.push(`${doc.emconBonus > 0 ? '+' : ''}${Math.round(doc.emconBonus * 100)}% EMCON`);
      if (doc.jamEfficiencyMult && doc.jamEfficiencyMult !== 1) mods.push(`${Math.round((doc.jamEfficiencyMult - 1) * 100)}% Jam Power`);
      if (doc.takeoffIntervalMult && doc.takeoffIntervalMult !== 1) mods.push(`${Math.round((1 - doc.takeoffIntervalMult) * 100)}% Faster QRA`);
      if (doc.samCooldownMult && doc.samCooldownMult !== 1) mods.push(`${Math.round((1 - doc.samCooldownMult) * 100)}% Faster SAM`);
    } else {
      if (doc.desiredHoldKm) mods.push(`${doc.desiredHoldKm} km hold`);
      if (doc.altitudeBiasFt) mods.push(`${doc.altitudeBiasFt > 0 ? '+' : ''}${doc.altitudeBiasFt.toLocaleString()} ft alt`);
      if (doc.throttleBias) mods.push(`${doc.throttleBias > 0 ? '+' : ''}${Math.round(doc.throttleBias * 100)}% thrust`);
      if (doc.minPkOffset) mods.push(`${doc.minPkOffset > 0 ? '+' : ''}${doc.minPkOffset}% Pk gate`);
      if (doc.salvoBias) mods.push(`${doc.salvoBias > 0 ? '+' : ''}${doc.salvoBias} salvo`);
      if (doc.stealthWeightBoost) mods.push('Stealth heavy');
      if (doc.droneWeightBoost > 0) mods.push('UCAV heavy');
      if (doc.maxEwCount > 1) mods.push(`Up to ${doc.maxEwCount} EW`);
    }
    return mods.slice(0, 4);
  }
}

window.ModesCopy = ModesCopy;
