/**
 * js/systems/simulation.js - Simulation System Orchestrator
 * Real-time time warp, weather cloud generation, combat physics loop, and Attack mode updates.
 */

class SimulationSystem {
  constructor(gameEngine) {
    if (!gameEngine) throw new Error('SimulationSystem requires gameEngine instance.');
    this.game = gameEngine;
    this.scoring = new SimulationScoring(gameEngine);
    this.detection = new SimulationDetectionSystem(this);
    this.timeWarp = 1;
    this.isPaused = false;
    this.weatherClouds = [];
    this.civilianTraffic = [];
    this.cloudCoverage = 'RANDOM';
    this.civilianTrafficEnabled = true;
    this.ghostContacts = [];
    this.decoyDrones = [];
    this.civilianSpawnTimer = 0.0;
    this.waveSpawnTimer = 0.0;
    this.ghostSpawnTimer = 0.0;
    this.currentWave = 1;
    this.elapsedTimeSec = 0;
    this.replaySnapshots = [];
    this.replayCaptureAccumulator = 0;
    this.fleetStrengthHistory = [];
    this.fleetStrengthTimer = 0;
    this._satelliteUplinkAnnouncedBlue = false;
    this.victoryDelayTimer = 0.0;
    this.pendingGameOver = null;
    this._clockEl = null;
    this._lastClockText = '';
    this._hostileSurfaceTargets = [];
    this._blueDecoys = [];
    this._redDecoys = [];
    this._alliedSurfaceTargets = [];
    this._hostileSurfaceTargetsAir = [];
    this._emptyList = [];
    this._incomingByTarget = new Map();
    this._incomingListsPool = [];
    this.initWeatherClouds();
  }

  get scoreLog() { return this.scoring.scoreLog; }
  set scoreLog(v) { this.scoring.scoreLog = v; }
  get timelineEvents() { return this.scoring.timelineEvents; }
  set timelineEvents(v) { this.scoring.timelineEvents = v; }

  logScoreEvent(team, pts, reason) { this.scoring.logScoreEvent(team, pts, reason); }
  recordKillEvent(team, tgt, src, details) { this.scoring.recordKillEvent(team, tgt, src, details); }
  recordCivilianHit(team, civ, src, wpn) { this.scoring.recordCivilianHit(team, civ, src, wpn); }
  recordCivilianShootdown(team, civ, src, wpn) { this.scoring.recordCivilianShootdown(team, civ, src, wpn); }
  getElapsedTimeString() { return this.scoring.getElapsedTimeString(); }

  sampleFleetStrength() {
    let bVal = 0, rVal = 0;
    for (const a of (this.game.alliedAircraft || [])) {
      if (a.hp > 0.05) bVal += (a.totalProcurementCost || 20) * (a.hp / Math.max(1, a.maxHp || 4));
    }
    for (const h of (this.game.hostileAircraft || [])) {
      if (h.hp > 0.05) rVal += (h.totalProcurementCost || 20) * (h.hp / Math.max(1, h.maxHp || 4));
    }
    if (this.game.scenarioMode === 'ATTACK') {
      for (const s of (this.game.surfaceUnits || [])) {
        if (!s || s.team !== 'hostile' || s.hp <= 0.05 || s.isIndestructible || s.isGroundDecoy) continue;
        const unitWorth = Math.max(8, (s.vpValue || 200) / 14);
        rVal += unitWorth * (s.hp / Math.max(1, s.maxHp || 6));
        if (s.isAircraftParking && Array.isArray(s.parkedAircraft) && s.parkedAircraft.length > 0) {
          rVal += s.parkedAircraft.length * 14;
        }
      }
    }
    this.fleetStrengthHistory.push({
      time: Number(this.elapsedTimeSec.toFixed(1)),
      blueCost: Number(bVal.toFixed(1)),
      redCost: Number(rVal.toFixed(1))
    });
    if (this.fleetStrengthHistory.length > 350) this.fleetStrengthHistory.shift();
  }

  resetReplay() {
    this.elapsedTimeSec = 0;
    this.replaySnapshots = [];
    this.replayCaptureAccumulator = 0;
    this.fleetStrengthHistory = [];
    this.fleetStrengthTimer = 0;
    this.victoryDelayTimer = 0.0;
    this.pendingGameOver = null;
    this.sampleFleetStrength();
  }

  captureReplayFrame(force = false) {
    if (typeof AfterActionReplayCodec === 'undefined') throw new Error('AfterActionReplayCodec is not loaded.');
    AfterActionReplayCodec.captureFrame(this, force);
  }

  setTimeWarp(multiplier) {
    this.isPaused = (multiplier === 0);
    if (!this.isPaused) this.timeWarp = multiplier;
    document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
    const btn = document.getElementById(this.isPaused ? 'btn-time-pause' : `btn-time-${this.timeWarp}x`);
    if (btn) btn.classList.add('active');
    if (this.game && typeof this.game.wakeLoop === 'function') this.game.wakeLoop();
  }

  togglePause() {
    if (window.ModalDialogTemplates && typeof window.ModalDialogTemplates.ensure === 'function') {
      window.ModalDialogTemplates.ensure('pause-modal');
      if (this.game && this.game.controls && typeof this.game.controls.bindPauseModalEvents === 'function') {
        this.game.controls.bindPauseModalEvents();
      }
    }
    this.setTimeWarp(this.isPaused ? this.timeWarp : 0);
    const pModal = document.getElementById('pause-modal');
    if (pModal) pModal.classList.toggle('active', this.game.simulation.isPaused);
  }

  getAtmosphereSystem() {
    const sys = window.SimulationAtmosphereSystem;
    if (!sys) throw new Error('SimulationAtmosphereSystem is not loaded.');
    return sys;
  }

  initWeatherClouds() { this.weatherClouds = this.getAtmosphereSystem().createClouds(this.cloudCoverage); }

  initGhostContacts() {
    this.ghostContacts = [];
    const g = this.getAtmosphereSystem().createGhostContact(this.weatherClouds);
    if (g) this.ghostContacts.push(g);
  }

  spawnCivilianFlight() {
    if (!this.civilianTrafficEnabled) return;
    const flight = this.getAtmosphereSystem().createCivilianFlight();
    if (flight) this.civilianTraffic.push(flight);
  }

  step(realDt) {
    if (this.isPaused || this.game.isGameOver) return;
    const dt = realDt * this.timeWarp;
    this.elapsedTimeSec += dt;

    if (!this._clockEl) this._clockEl = document.getElementById('mission-clock');
    if (this._clockEl) {
      const clockText = this.getElapsedTimeString();
      if (this._lastClockText !== clockText) {
        this._lastClockText = clockText;
        this._clockEl.textContent = clockText;
      }
    }

    for (let i = 0; i < this.weatherClouds.length; i++) this.weatherClouds[i].update(dt);

    if (this.civilianTrafficEnabled) this.civilianSpawnTimer += dt;
    if (this.civilianTrafficEnabled && this.civilianSpawnTimer >= 45.0 && this.civilianTraffic.length < 2) {
      this.civilianSpawnTimer = 0.0;
      this.spawnCivilianFlight();
    }
    let civWrite = 0;
    for (let i = 0; i < this.civilianTraffic.length; i++) {
      const civ = this.civilianTraffic[i];
      civ.update(dt);
      if (civ.hp > 0.05) this.civilianTraffic[civWrite++] = civ;
    }
    this.civilianTraffic.length = civWrite;

    this.ghostSpawnTimer += dt;
    if (this.ghostSpawnTimer >= 90.0 && this.ghostContacts.length < 1) {
      this.ghostSpawnTimer = 0.0;
      this.initGhostContacts();
    }
    let ghostWrite = 0;
    for (let i = 0; i < this.ghostContacts.length; i++) {
      const ghost = this.ghostContacts[i];
      ghost.update(dt);
      if (!ghost.isDissolved && ghost.hp > 0.05) this.ghostContacts[ghostWrite++] = ghost;
    }
    this.ghostContacts.length = ghostWrite;

    let decoyWrite = 0;
    for (let i = 0; i < this.decoyDrones.length; i++) {
      const decoy = this.decoyDrones[i];
      decoy.update(dt);
      if (decoy.hp > 0.05) this.decoyDrones[decoyWrite++] = decoy;
    }
    this.decoyDrones.length = decoyWrite;

    if (this.game.scenarioMode === 'DYNAMIC_THEATER' && this.game.playerMode !== '2P') {
      this.waveSpawnTimer += dt;
      if (this.waveSpawnTimer >= 80.0 && this.currentWave <= 3) {
        this.waveSpawnTimer = 0.0;
        this.currentWave++;
        const mapW = window.CONFIG.THEATER_WIDTH_KM;
        const mapH = window.CONFIG.THEATER_HEIGHT_KM;
        const redReinforcements = FleetGenerator.generateDynamicSquadronWave(this.currentWave, 'hostile', mapW, mapH, this.game.aiDifficulty, this.game.aiDoctrine);
        const blueReinforcements = FleetGenerator.generateDynamicSquadronWave(this.currentWave, 'friendly', mapW, mapH, this.game.aiDifficulty, this.game.aiDoctrine);
        const mission = this.game.activeMissionEditorConfig;
        if (mission && window.MissionEditor) {
          if (mission.redWeapons === 'RANDOM') window.MissionEditor.randomizeWeaponsForFleet(redReinforcements);
          if (mission.blueWeapons === 'RANDOM') window.MissionEditor.randomizeWeaponsForFleet(blueReinforcements);
          else if (mission.blueWeapons === 'STANDARD') blueReinforcements.forEach(unit => window.MissionEditor.applyStandardWeapons(unit, mission));
        }
        this.game.hostileAircraft.push(...redReinforcements);
        this.game.alliedAircraft.push(...blueReinforcements);
        SortieSpawner.ensureUniqueAircraftCallsigns(this.game);
        this.logScoreEvent('friendly', 0, `REINFORCEMENTS: Wave ${this.currentWave} entered theater`);
      }
    }

    if (this.game.scenarioMode === 'ATTACK') {
      if (typeof AttackDirector === 'undefined') throw new Error('AttackDirector is not loaded.');
      AttackDirector.update(this.game, dt);
    }

    if (typeof SimulationRules === 'undefined') throw new Error('SimulationRules is not loaded.');
    SimulationRules.updateCommandTokens(this, dt);
    this.detection.update(dt);

    const isAttackMode = (this.game.scenarioMode === 'ATTACK');
    const surfaceUnits = this.game.surfaceUnits;
    const hostileSurfaceTargets = isAttackMode ? this._hostileSurfaceTargets : null;
    if (hostileSurfaceTargets) hostileSurfaceTargets.length = 0;

    let hostileRadarAlive = false, friendlyRadarAlive = false;
    for (let i = 0; i < surfaceUnits.length; i++) {
      const s = surfaceUnits[i];
      if (!s || s.hp <= 0.05) continue;
      if (hostileSurfaceTargets && s.team === 'hostile') hostileSurfaceTargets.push(s);
      if (s.emconTimer <= 0 && (s.category === 'EW_RADAR' || s.type === 'RADAR_ARRAY')) {
        if (s.team === 'hostile') hostileRadarAlive = true;
        else if (s.team === 'friendly') friendlyRadarAlive = true;
      }
    }

    const incomingByTarget = this._incomingByTarget;
    incomingByTarget.clear();
    let poolIdx = 0;
    const missiles = this.game.missiles;
    for (let i = 0; i < missiles.length; i++) {
      const m = missiles[i];
      if (!m || !m.active || !m.target) continue;
      const tid = m.target.id;
      let list = incomingByTarget.get(tid);
      if (!list) {
        list = this._incomingListsPool[poolIdx];
        if (!list) {
          list = [];
          this._incomingListsPool[poolIdx] = list;
        }
        list.length = 0;
        poolIdx++;
        incomingByTarget.set(tid, list);
      }
      list.push(m);
    }

    const emptyList = this._emptyList;
    const allies = this.game.alliedAircraft;
    const hostiles = this.game.hostileAircraft;
    for (let i = 0; i < allies.length; i++) {
      const ally = allies[i];
      ally.update(dt, incomingByTarget.get(ally.id) || emptyList);
      ally.updateAutomaticGun(dt, hostiles, this.game.radar, hostileSurfaceTargets);
    }
    for (let i = 0; i < hostiles.length; i++) {
      const hostile = hostiles[i];
      hostile.update(dt, incomingByTarget.get(hostile.id) || emptyList);
      hostile.updateAutomaticGun(dt, allies, this.game.radar);
    }

    const blueDecoys = this._blueDecoys;
    const redDecoys = this._redDecoys;
    blueDecoys.length = 0;
    redDecoys.length = 0;
    for (let i = 0; i < this.decoyDrones.length; i++) {
      const d = this.decoyDrones[i];
      if (d && d.hp > 0.05) {
        if (d.team === 'friendly') blueDecoys.push(d);
        else if (d.team === 'hostile') redDecoys.push(d);
      }
    }

    let alliedSurfaceTargets = allies;
    if (blueDecoys.length > 0) {
      alliedSurfaceTargets = this._alliedSurfaceTargets;
      alliedSurfaceTargets.length = 0;
      for (let i = 0; i < allies.length; i++) alliedSurfaceTargets.push(allies[i]);
      for (let i = 0; i < blueDecoys.length; i++) alliedSurfaceTargets.push(blueDecoys[i]);
    }
    let hostileSurfaceTargetsAir = hostiles;
    if (redDecoys.length > 0) {
      hostileSurfaceTargetsAir = this._hostileSurfaceTargetsAir;
      hostileSurfaceTargetsAir.length = 0;
      for (let i = 0; i < hostiles.length; i++) hostileSurfaceTargetsAir.push(hostiles[i]);
      for (let i = 0; i < redDecoys.length; i++) hostileSurfaceTargetsAir.push(redDecoys[i]);
    }

    if (typeof SurfaceCombatSystem !== 'undefined' && typeof SurfaceCombatSystem.prepareFrameCache === 'function') {
      SurfaceCombatSystem.prepareFrameCache(this.game);
    }
    try {
      for (let i = 0; i < surfaceUnits.length; i++) {
        const surf = surfaceUnits[i];
        const isRed = (surf.team === 'hostile');
        surf.update(dt, isRed ? alliedSurfaceTargets : hostileSurfaceTargetsAir, this.game.missiles, this.game.missiles, isRed ? hostileRadarAlive : friendlyRadarAlive);
      }
    } finally {
      if (typeof SurfaceCombatSystem !== 'undefined' && typeof SurfaceCombatSystem.clearFrameCache === 'function') {
        SurfaceCombatSystem.clearFrameCache();
      }
    }

    let mWrite = 0;
    for (let i = 0; i < this.game.missiles.length; i++) {
      const m = this.game.missiles[i];
      m.update(dt, this.weatherClouds);
      if (!m.isDead) this.game.missiles[mWrite++] = m;
    }
    this.game.missiles.length = mWrite;

    SimulationRules.resolveUnitFocus(this);
    this.game.ai.update(dt, incomingByTarget);
    this.game.avionics.updateRWRState();

    this.replayCaptureAccumulator += dt;
    if (this.replayCaptureAccumulator >= 0.40) {
      this.replayCaptureAccumulator %= 0.40;
      this.captureReplayFrame();
    }

    this.fleetStrengthTimer += dt;
    if (this.fleetStrengthTimer >= 0.50) {
      this.fleetStrengthTimer %= 0.50;
      this.sampleFleetStrength();
    }

    SimulationRules.checkWinConditions(this, dt);
  }
}

window.SimulationSystem = SimulationSystem;
