/**
 * AIRSPACE STANDOFF: Simulation Command Tokens, Focus & Win Conditions
 * Extracted from simulation.js to keep simulation files modular and under 250 lines.
 */

class SimulationRules {
  static _els = null;
  static _last = { tokenW: '', tokenVal: '', tokenRate: '', vpAlly: null, vpAllyCol: '', vpHostile: null, vpHostileCol: '' };

  static getEls() {
    if (this._els) return this._els;
    this._els = {
      tokenBar: document.getElementById('token-bar'),
      tokenVal: document.getElementById('token-value'),
      tokenRate: document.getElementById('token-regen-rate'),
      vpAlly: document.getElementById('vp-ally'),
      vpHostile: document.getElementById('vp-hostile'),
      targetInfo: document.getElementById('selected-target-info')
    };
    return this._els;
  }

  static updateCommandTokens(sim, dt) {
    const game = sim.game;
    const baseRegen = window.CONFIG.TOKEN_BASE_REGEN;
    const perAcRegen = window.CONFIG.TOKEN_PER_AIRCRAFT_REGEN;
    const maxToken = window.CONFIG.TOKEN_MAX;

    let liveAllyCount = 0, allyDatalinkTotal = 0;
    const allies = game.alliedAircraft;
    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (a && a.hp > 0.05) {
        liveAllyCount++;
        allyDatalinkTotal += (a.datalinkBonus || 0);
      }
    }
    const regenBlue = baseRegen + perAcRegen * liveAllyCount + allyDatalinkTotal;
    game.tokenBucketBlue = Math.min(maxToken, game.tokenBucketBlue + regenBlue * dt);

    let liveHostileCount = 0, hostileDatalinkTotal = 0;
    const hostiles = game.hostileAircraft;
    for (let i = 0; i < hostiles.length; i++) {
      const h = hostiles[i];
      if (h && h.hp > 0.05) {
        liveHostileCount++;
        hostileDatalinkTotal += (h.datalinkBonus || 0);
      }
    }
    const regenRed = baseRegen + perAcRegen * liveHostileCount + hostileDatalinkTotal;
    game.tokenBucketRed = Math.min(maxToken, game.tokenBucketRed + regenRed * dt);

    const currentTokens = game.getCurrentCommanderTokenBucket();
    const currentRegen = (game.currentPvpCommander === 'friendly') ? regenBlue : regenRed;

    const els = this.getEls();
    const last = this._last;
    const nextW = (100 - Math.min(100, (currentTokens / maxToken) * 100)).toFixed(1) + '%';
    const nextVal = currentTokens.toFixed(1) + ' / ' + maxToken.toFixed(1);
    const nextRate = '+' + currentRegen.toFixed(1) + '/s';
    if (els.tokenBar && last.tokenW !== nextW) { last.tokenW = nextW; els.tokenBar.style.clipPath = `inset(0 ${nextW} 0 0 round 9999px)`; }
    if (els.tokenVal && last.tokenVal !== nextVal) { last.tokenVal = nextVal; els.tokenVal.textContent = nextVal; }
    if (els.tokenRate && last.tokenRate !== nextRate) { last.tokenRate = nextRate; els.tokenRate.textContent = nextRate; }
  }

  static resolveUnitFocus(sim) {
    const game = sim.game;
    if (game.activeUnit && game.activeUnit.hp <= 0.05) {
      const roster = (game.currentPvpCommander === 'friendly') ? game.alliedAircraft : game.hostileAircraft;
      const nextLive = roster.find(a => a.hp > 0.05);
      if (nextLive) {
        game.activeUnit = nextLive;
        if (game.radar && game.radar.cam && game.radar.cam.trackingUnit) {
          game.radar.cam.trackActiveCraft(nextLive);
        }
      }
    }
    const tgt = game.selectedTarget;
    const isMsl = Boolean(tgt && tgt.weapon && tgt.target);
    const isGnd = Boolean(tgt && ((typeof SurfaceUnit !== 'undefined' && tgt instanceof SurfaceUnit) || (tgt.type && !tgt.isCivilian && !tgt.weapon)));
    const gndShown = Boolean(game.radar && game.radar.cam && game.radar.cam.showGroundTargets);
    const inspOpen = Boolean(game.inspection && game.inspection.isOpen);
    if (tgt && ((typeof tgt.hp === 'number' && tgt.hp <= 0.05) || tgt.isDissolved || tgt.isDead || (isMsl && !inspOpen) || (isGnd && !gndShown))) {
      game.selectedTarget = null;
      const targetInfo = this.getEls().targetInfo;
      if (targetInfo) targetInfo.textContent = 'TARGET: NONE';
    }
  }

  static checkWinConditions(sim, dt = 0.016) {
    const game = sim.game;
    const els = this.getEls();
    const last = this._last;
    const allyCol = (game.vpAlly < 0) ? '#f43f5e' : '';
    const hostileCol = (game.vpHostile < 0) ? '#f43f5e' : '';
    if (els.vpAlly) {
      if (last.vpAlly !== game.vpAlly) { last.vpAlly = game.vpAlly; els.vpAlly.textContent = game.vpAlly; }
      if (last.vpAllyCol !== allyCol) { last.vpAllyCol = allyCol; els.vpAlly.style.color = allyCol; }
    }
    if (els.vpHostile) {
      if (last.vpHostile !== game.vpHostile) { last.vpHostile = game.vpHostile; els.vpHostile.textContent = game.vpHostile; }
      if (last.vpHostileCol !== hostileCol) { last.vpHostileCol = hostileCol; els.vpHostile.style.color = hostileCol; }
    }

    for (const h of game.hostileAircraft) { if (h && h.hp <= 0.05) h.hp = 0; }
    for (const a of game.alliedAircraft) { if (a && a.hp <= 0.05) a.hp = 0; }

    if (sim.victoryDelayTimer > 0) {
      sim.victoryDelayTimer -= dt;
      if (sim.victoryDelayTimer <= 0 && sim.pendingGameOver) {
        game.triggerGameOver(sim.pendingGameOver.blueWon, sim.pendingGameOver.reason);
        sim.pendingGameOver = null;
      }
      return;
    }

    const allAlliesDead = game.alliedAircraft.length > 0 && game.alliedAircraft.every(a => a.hp <= 0.05);
    if (allAlliesDead) {
      sim.victoryDelayTimer = 2.8;
      sim.pendingGameOver = { blueWon: false, reason: 'ALL ALLIED AIR ASSETS NEUTRALIZED' };
      sim.captureReplayFrame(true);
      return;
    }

    if (game.scenarioMode === 'ATTACK') {
      if (typeof AttackDirector === 'undefined') throw new Error('AttackDirector is not loaded.');
      const obj = AttackDirector.getObjectiveSummary(game);
      if (obj.total > 0 && obj.remaining === 0) {
        sim.victoryDelayTimer = 2.8;
        sim.pendingGameOver = { blueWon: true, reason: `ALL ${obj.total} PRIMARY STRIKE OBJECTIVES DESTROYED` };
        sim.captureReplayFrame(true);
        if (game.radar) {
          game.radar.spawnCombatText(window.CONFIG.THEATER_WIDTH_KM * 0.75, window.CONFIG.THEATER_HEIGHT_KM * 0.5, 'ALL OBJECTIVES DESTROYED', '#00f5a0');
        }
      }
      return;
    }

    const allHostilesDead = game.hostileAircraft.length > 0 && game.hostileAircraft.every(h => h.hp <= 0.05);
    const hasUpcomingWaves = game.scenarioMode === 'DYNAMIC_THEATER' && game.playerMode !== '2P' && sim.currentWave <= 3;

    if (allHostilesDead && !hasUpcomingWaves) {
      const hostileBunkerDestroyed = game.surfaceUnits.some(s => s.type === 'BUNKER' && s.team === 'hostile' && s.hp <= 0.05);
      const winReason = hostileBunkerDestroyed
        ? 'ALL HOSTILE AIR ASSETS NEUTRALIZED & COMMAND BUNKER DESTROYED'
        : 'ALL HOSTILE AIR ASSETS NEUTRALIZED: AIR SUPERIORITY SECURED';

      sim.victoryDelayTimer = 2.8;
      sim.pendingGameOver = { blueWon: true, reason: winReason };
      sim.captureReplayFrame(true);
      if (game.radar) {
        const lastEnemy = game.hostileAircraft[game.hostileAircraft.length - 1];
        const cx = (lastEnemy && Number.isFinite(lastEnemy.x)) ? lastEnemy.x : (window.CONFIG.THEATER_WIDTH_KM / 2);
        const cy = (lastEnemy && Number.isFinite(lastEnemy.y)) ? lastEnemy.y : (window.CONFIG.THEATER_HEIGHT_KM / 2);
        game.radar.spawnCombatText(cx, cy, 'AIR SUPERIORITY SECURED', '#00f0ff');
        game.radar.spawnShockwave(cx, cy, '#00f0ff', 48);
      }
    }
  }
}

window.SimulationRules = SimulationRules;
