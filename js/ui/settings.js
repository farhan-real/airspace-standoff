/* AIRSPACE STANDOFF: Settings, Rebinding & Safe Zone Configuration */

class SettingsManager {
  constructor(gameEngine) {
    this.game = gameEngine;
    this.currentTab = 'keybinds';
    this.keybinds = Object.assign({}, window.DEFAULT_KEYBINDS || {});
    this.safeZone = false;
    this.uiScale = 'auto';
    this.frameRate = (typeof FrameRateController !== 'undefined') ? new FrameRateController() : null;
    this.recordingAction = null;
    this.isRecordingKey = false;
    this._modalBound = false;
    this._updateUnsub = null;
    this.loadFromStorage();
    if (this.frameRate) {
      this.frameRate.detectRefreshRate(() => this.syncFpsSliderUI());
    }
    this.initTriggers();
  }

  getTargetFps() {
    return this.frameRate ? this.frameRate.getEffectiveTargetFps() : 60;
  }

  getDetectedFps() {
    return this.frameRate ? this.frameRate.getMaxFps() : 60;
  }

  isFpsCapped() {
    return this.frameRate ? this.frameRate.isCappedBelowDisplay() : false;
  }

  syncFpsSliderUI() {
    if (!this.frameRate) return;
    const slider = document.getElementById('cfg-target-fps');
    const valEl = document.getElementById('val-target-fps');
    const maxFps = this.frameRate.getMaxFps();
    const curFps = this.frameRate.getEffectiveTargetFps();
    if (slider) {
      slider.min = '20';
      slider.max = String(maxFps);
      slider.value = String(curFps);
    }
    if (valEl) {
      valEl.textContent = (curFps >= maxFps) ? `${curFps} FPS (MAX)` : `${curFps} FPS`;
    }
  }

  loadFromStorage() {
    try {
      let saved = localStorage.getItem('AIRSPACE_STANDOFF_SETTINGS');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.keybinds) this.keybinds = Object.assign(this.keybinds, parsed.keybinds);
        if (parsed.volumes && typeof AudioSys !== 'undefined') {
          AudioSys.setVolumes(parsed.volumes.master, parsed.volumes.rwr, parsed.volumes.fx);
        }
        this.safeZone = (parsed.safeZone === true);
        if (['auto', 'compact', 'normal', 'large'].includes(parsed.uiScale)) {
          this.uiScale = parsed.uiScale;
        }
        if (this.frameRate) {
          this.frameRate.applyStored(parsed.targetFps, parsed.targetFpsAutoMax);
        }
      }
    } catch (e) {
      console.warn('Could not load settings:', e);
    }
    this.applySafeZone();
    this.applyUiScale();
  }

  saveToStorage() {
    try {
      const payload = {
        keybinds: this.keybinds,
        safeZone: Boolean(this.safeZone),
        uiScale: this.uiScale || 'auto',
        volumes: { master: AudioSys.masterVolume, rwr: AudioSys.rwrVolume, fx: AudioSys.fxVolume }
      };
      if (this.frameRate) {
        payload.targetFps = this.frameRate.getEffectiveTargetFps();
        payload.targetFpsAutoMax = Boolean(this.frameRate.autoMax);
      }
      localStorage.setItem('AIRSPACE_STANDOFF_SETTINGS', JSON.stringify(payload));
    } catch (e) {}
  }

  applyUiScale() {
    const mode = ['compact', 'normal', 'large'].includes(this.uiScale) ? this.uiScale : 'auto';
    if (document.documentElement) {
      if (mode === 'auto') delete document.documentElement.dataset.uiScale;
      else document.documentElement.dataset.uiScale = mode;
    }
    window.dispatchEvent(new Event('resize'));
    if (this.game && this.game.radar && typeof this.game.radar.resize === 'function') {
      this.game.radar.resize();
    }
  }

  applySafeZone() {
    const active = Boolean(this.safeZone);
    if (document.documentElement) document.documentElement.classList.toggle('safe-zone-on', active);
    if (document.body) document.body.classList.toggle('safe-zone-on', active);
    window.dispatchEvent(new Event('resize'));
    if (this.game && this.game.radar && typeof this.game.radar.resize === 'function') {
      this.game.radar.resize();
    }
  }

  initTriggers() {
    ['btn-open-settings', 'btn-proc-settings'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.onclick = () => this.open();
    });
  }

  ensureModal() {
    if (document.getElementById('settings-modal')) return;
    if (window.ModalPanelsTemplates && typeof window.ModalPanelsTemplates.ensure === 'function') {
      window.ModalPanelsTemplates.ensure('settings-modal');
    }
    this.bindModalEvents();
  }

  open() {
    const router = this.game && this.game.procurement && this.game.procurement.router;
    if (router && document.getElementById('screen-settings')) {
      router.openFromAnywhere('settings');
      return;
    }
    this.ensureModal();
    const modal = document.getElementById('settings-modal');
    if (modal) {
      modal.querySelectorAll('.settings-tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.stab === this.currentTab);
      });
    }
    this.renderTabContent();
    if (modal) modal.classList.add('active');
    if (this.game.controls) this.game.controls.autoPauseOnDialogOpen();
  }

  openInScreen() {
    this.bindModalEvents();
    const tabs = document.getElementById('settings-screen-tabs');
    if (tabs) {
      tabs.querySelectorAll('.settings-tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.stab === this.currentTab);
      });
    }
    this.renderTabContent();
  }

  close() {
    if (this._updateUnsub) {
      this._updateUnsub();
      this._updateUnsub = null;
    }
    this.cancelRecording();
    const router = this.game && this.game.procurement && this.game.procurement.router;
    if (router && router.current === 'settings') {
      router.back('home');
      return;
    }
    const modal = document.getElementById('settings-modal');
    if (modal) modal.classList.remove('active');
    if (this.game.controls) this.game.controls.autoUnpauseOnDialogClose();
  }

  bindModalEvents() {
    if (this._modalBound) return;
    this._modalBound = true;
    const modal = document.getElementById('screen-settings') || document.getElementById('settings-modal');

    const closeBtn = document.getElementById('btn-close-settings');
    if (closeBtn) closeBtn.onclick = () => this.close();

    const saveBtn = document.getElementById('btn-save-settings');
    if (saveBtn) saveBtn.onclick = () => {
      this.saveToStorage();
      this.close();
    };

    const resetBtn = document.getElementById('btn-reset-keybinds');
    if (resetBtn) resetBtn.onclick = () => {
      this.keybinds = Object.assign({}, window.DEFAULT_KEYBINDS || {});
      this.safeZone = false;
      this.uiScale = 'auto';
      if (this.frameRate) this.frameRate.resetToMax();
      this.applySafeZone();
      this.applyUiScale();
      this.saveToStorage();
      this.renderTabContent();
      if (this.game && typeof this.game.wakeLoop === 'function') this.game.wakeLoop();
    };

    if (modal) {
      modal.querySelectorAll('.settings-tab-btn').forEach(btn => {
        btn.onclick = () => {
          modal.querySelectorAll('.settings-tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.currentTab = btn.dataset.stab;
          this.renderTabContent();
        };
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!this.isRecordingKey || !this.recordingAction) return;
      e.preventDefault(); e.stopPropagation();
      if (e.key !== 'Escape') this.keybinds[this.recordingAction] = e.code || e.key;
      this.cancelRecording();
      this.renderTabContent();
    }, true);
  }

  cancelRecording() {
    this.isRecordingKey = false;
    this.recordingAction = null;
  }

  renderTabContent() {
    this.ensureModal();
    if (this._updateUnsub) {
      this._updateUnsub();
      this._updateUnsub = null;
    }
    const container = document.getElementById('settings-tab-content');
    if (!container) return;
    container.replaceChildren();
    if (this.currentTab === 'keybinds') this.renderKeybindsTab(container);
    else if (this.currentTab === 'audio') this.renderAudioTab(container);
    else if (this.currentTab === 'radar') this.renderRadarTab(container);
    else if (this.currentTab === 'data') this.renderDataTab(container);
  }

  renderKeybindsTab(container) {
    const descriptions = {
      'STEER_LEFT': 'Continuous Aerodynamic Bank Left', 'STEER_RIGHT': 'Continuous Aerodynamic Bank Right',
      'NEXT_UNIT': 'Select Next Aircraft in Squadron', 'PREV_UNIT': 'Select Previous Aircraft in Squadron',
      'CYCLE_TARGET': 'Cycle Next Detected Threat [T] or [Tab]', 'AUTO_LOCK': 'Instant-Lock Nearest Threat [Space]',
      'FIRE_GUN': 'Fire Manual Autocannon Burst [G]', 'FIRE_PYLON_1': 'Discharge Station 1 Ordnance',
      'FIRE_PYLON_2': 'Discharge Station 2 Ordnance', 'FIRE_PYLON_3': 'Discharge Station 3 Ordnance',
      'FIRE_PYLON_4': 'Discharge Station 4 Ordnance', 'FIRE_PYLON_5': 'Discharge Station 5 Ordnance',
      'FIRE_PYLON_6': 'Discharge Station 6 Ordnance', 'FIRE_PYLON_7': 'Discharge Station 7 Ordnance',
      'FIRE_PYLON_8': 'Discharge Station 8 Ordnance', 'FIRE_PYLON_9': 'Discharge Station 9 Ordnance',
      'COUNTERMEASURES': 'Deploy Chaff Countermeasure Decoys', 'DIVE': 'Kinetic Altitude-to-Speed Dive',
      'ZOOM': 'Zoom Climb High-Altitude Perch', 'RTB': 'Toggle Return to Base & Re-Arm',
      'TOGGLE_DECLUTTER': 'Toggle Radar Declutter Mode [V]', 'TOGGLE_GROUND': 'Toggle Ground Targets [B]',
      'THROTTLE_UP': 'Advance Engine Power (+10%)', 'THROTTLE_DOWN': 'Reduce Engine Power (-10%)',
      'PAUSE_TIME': 'Pause / Resume Simulation [P]', 'TIME_WARP_1X': 'Simulation Speed 1X',
      'TIME_WARP_2X': 'Simulation Speed 2X', 'TIME_WARP_4X': 'Simulation Speed 4X',
      'CAMERA_TRACK': 'Center & Track Active Aircraft', 'CAMERA_RESET': 'Reset Panoramic Radar View',
      'OPEN_SETTINGS': 'Open Settings Modal', 'TOGGLE_FLEET_PANEL': 'Collapse / Expand Fleet & Log Sidebar [H]',
      'OPEN_MANUAL': 'Open Flight Manual'
    };

    const table = document.createElement('table');
    table.className = 'keybinds-table';
    table.innerHTML = `<thead><tr><th style="width:26%;">ACTION</th><th style="width:48%;">FUNCTION</th><th style="width:26%;text-align:right;">KEY</th></tr></thead><tbody></tbody>`;
    const tbody = table.querySelector('tbody');

    Object.keys(this.keybinds).forEach(actionKey => {
      const row = document.createElement('tr');
      const isRec = this.recordingAction === actionKey;
      row.innerHTML = `
        <td class="kb-action-cell">${actionKey.replace(/_/g, ' ')}</td>
        <td class="kb-desc-cell">${descriptions[actionKey] || actionKey}</td>
        <td style="text-align:right;">
          <button type="button" class="btn-rebind ${isRec ? 'recording' : ''}" data-action="${actionKey}">
            ${isRec ? 'PRESS KEY...' : this.formatKeyLabel(this.keybinds[actionKey])}
          </button>
        </td>`;
      row.querySelector('.btn-rebind').onclick = () => {
        this.isRecordingKey = true; this.recordingAction = actionKey; this.renderTabContent();
      };
      tbody.appendChild(row);
    });
    container.appendChild(table);
  }

  formatKeyLabel(code) {
    if (!code) return 'NONE';
    return code.replace('Key', '').replace('Digit', '')
      .replace('ArrowLeft', '<img src="icons/arrowleft.svg" width="10" height="10" alt="Left" class="btn-vector-ico"> LEFT')
      .replace('ArrowRight', 'RIGHT <img src="icons/arrowright.svg" width="10" height="10" alt="Right" class="btn-vector-ico">')
      .replace('ArrowUp', '<img src="icons/arrowup.svg" width="10" height="10" alt="Up" class="btn-vector-ico"> UP')
      .replace('ArrowDown', '<img src="icons/arrowdown.svg" width="10" height="10" alt="Down" class="btn-vector-ico"> DOWN')
      .replace('Space', 'SPACE').replace('BracketLeft', '[').replace('BracketRight', ']');
  }

  renderAudioTab(container) {
    const m = Math.round(AudioSys.masterVolume * 100);
    const r = Math.round(AudioSys.rwrVolume * 100);
    const f = Math.round(AudioSys.fxVolume * 100);
    container.innerHTML = `
      <div class="settings-form-row">
        <div class="settings-label-group"><label>MASTER AUDIO BUS</label><span class="settings-hint">Primary audio output volume level</span></div>
        <div class="slider-val-box"><input type="range" id="vol-master" min="0" max="100" value="${m}" class="settings-slider"><b id="val-master" class="slider-num">${m}%</b></div>
      </div>
      <div class="settings-form-row">
        <div class="settings-label-group"><label>RWR THREAT TONES</label><span class="settings-hint">Radar sweep and lock warning audio buzzers</span></div>
        <div class="slider-val-box"><input type="range" id="vol-rwr" min="0" max="100" value="${r}" class="settings-slider"><b id="val-rwr" class="slider-num">${r}%</b></div>
      </div>
      <div class="settings-form-row">
        <div class="settings-label-group"><label>COMBAT SFX</label><span class="settings-hint">Missile launches, autocannon fire, and detonations</span></div>
        <div class="slider-val-box"><input type="range" id="vol-fx" min="0" max="100" value="${f}" class="settings-slider"><b id="val-fx" class="slider-num">${f}%</b></div>
      </div>`;

    const bindSlider = (id, valId, setter) => {
      const sl = container.querySelector(id);
      const vl = container.querySelector(valId);
      const syncFill = () => {
        if (!sl) return;
        sl.style.setProperty('--attr-min', sl.min || '0');
        sl.style.setProperty('--attr-max', sl.max || '100');
        sl.style.setProperty('--control-value', sl.value);
      };
      syncFill();
      if (sl) sl.oninput = (e) => { setter(e.target.value / 100); syncFill(); if (vl) vl.textContent = e.target.value + '%'; };
    };
    bindSlider('#vol-master', '#val-master', v => AudioSys.setVolumes(v, undefined, undefined));
    bindSlider('#vol-rwr', '#val-rwr', v => AudioSys.setVolumes(undefined, v, undefined));
    bindSlider('#vol-fx', '#val-fx', v => AudioSys.setVolumes(undefined, v, undefined));
  }

  renderRadarTab(container) {
    const curZoom = (this.game.radar ? this.game.radar.zoom.toFixed(2) : '1.00');
    const fsHandler = this.game.controls ? this.game.controls.fullscreen : null;
    const hideFullscreen = Boolean(
      fsHandler &&
      typeof fsHandler.shouldHideFullscreenControls === 'function' &&
      fsHandler.shouldHideFullscreenControls()
    );
    const isFullscreenActive = fsHandler ? fsHandler.isActive() : false;
    const maxFps = this.getDetectedFps();
    const curFps = this.getTargetFps();
    const fpsLabel = (curFps >= maxFps) ? `${curFps} FPS (MAX)` : `${curFps} FPS`;
    const fullscreenRowHtml = hideFullscreen ? '' : `
      <div class="settings-form-row">
        <div class="settings-label-group"><label>FULLSCREEN DISPLAY</label><span class="settings-hint">Toggle full screen immersion across mobile, tablet or desktop</span></div>
        <button type="button" id="btn-cfg-fullscreen" class="hud-btn ${isFullscreenActive ? 'highlight' : ''}">${isFullscreenActive ? 'EXIT FULL' : 'FULLSCREEN'}</button>
      </div>`;

    const themeRowHtml = window.UiThemes ? `
      <div class="settings-form-row" style="flex-wrap:wrap;gap:10px;">
        <div class="settings-label-group"><label>COLOR THEME</label><span class="settings-hint">Material 3 Expressive color style on AMOLED black</span></div>
        ${UiThemes.renderPickerHtml(true)}
      </div>` : '';

    container.innerHTML = `${themeRowHtml}${fullscreenRowHtml}
      <div class="settings-form-row">
        <div class="settings-label-group"><label for="cfg-target-fps">TARGET FRAME RATE</label><span class="settings-hint">Caps frame rate from 20 FPS up to your display rate (${maxFps} FPS) to save battery when reached</span></div>
        <div class="slider-val-box"><input type="range" id="cfg-target-fps" min="20" max="${maxFps}" step="1" value="${curFps}" class="settings-slider"><b id="val-target-fps" class="slider-num" style="min-width:74px;">${fpsLabel}</b></div>
      </div>
      <div class="settings-form-row" style="flex-wrap:wrap;gap:10px;">
        <div class="settings-label-group"><label>UI SIZE</label><span class="settings-hint">Auto scales for phone, tablet, and PC. Pick a preset to override it.</span></div>
        <div class="m3-connected-group" id="cfg-ui-scale-group">
          <button type="button" class="m3-seg-btn ${this.uiScale === 'auto' ? 'active' : ''}" data-ui-scale-opt="auto">Auto</button>
          <button type="button" class="m3-seg-btn ${this.uiScale === 'compact' ? 'active' : ''}" data-ui-scale-opt="compact">Compact</button>
          <button type="button" class="m3-seg-btn ${this.uiScale === 'normal' ? 'active' : ''}" data-ui-scale-opt="normal">Normal</button>
          <button type="button" class="m3-seg-btn ${this.uiScale === 'large' ? 'active' : ''}" data-ui-scale-opt="large">Large</button>
        </div>
      </div>
      <div class="settings-form-row">
        <div class="settings-label-group"><label>CAMERA CUTOUT &amp; SAFE ZONE</label><span class="settings-hint">Pad viewport inwards to prevent phone camera notch overlap</span></div>
        <button type="button" id="btn-toggle-safe-zone" class="hud-btn ${this.safeZone ? 'highlight' : ''}">${this.safeZone ? 'SAFE ZONE: ON' : 'SAFE ZONE: OFF'}</button>
      </div>
      <div class="settings-form-row">
        <div class="settings-label-group"><label>VIEWPORT ZOOM</label><span class="settings-hint">Current radar magnification scale</span></div>
        <span class="slider-num" style="color:var(--md-primary);">${curZoom}x</span>
      </div>
      <div class="settings-form-row">
        <div class="settings-label-group"><label>CENTER ACTIVE AIRCRAFT</label><span class="settings-hint">Lock camera tracking directly onto selected fighter</span></div>
        <button type="button" id="btn-cfg-center" class="hud-btn small">TRACK [C]</button>
      </div>
      <div class="settings-form-row">
        <div class="settings-label-group"><label>RESET VIEWPORT</label><span class="settings-hint">Restore default panoramic 150km &times; 100km theater view</span></div>
        <button type="button" id="btn-cfg-reset-cam" class="hud-btn small">RESET [0]</button>
      </div>`;

    if (window.UiThemes) UiThemes.bind(container);
    container.querySelectorAll('[data-ui-scale-opt]').forEach(btn => {
      btn.onclick = () => {
        const val = btn.getAttribute('data-ui-scale-opt');
        if (!['auto', 'compact', 'normal', 'large'].includes(val)) return;
        this.uiScale = val;
        this.applyUiScale();
        this.saveToStorage();
        container.querySelectorAll('[data-ui-scale-opt]').forEach(b => b.classList.toggle('active', b === btn));
        if (typeof AudioSys !== 'undefined') AudioSys.playClick();
      };
    });
    const fsBtn = container.querySelector('#btn-cfg-fullscreen');
    if (fsBtn && this.game.controls && this.game.controls.fullscreen) {
      fsBtn.onclick = () => this.game.controls.fullscreen.toggle();
    }

    const fpsSlider = container.querySelector('#cfg-target-fps');
    const fpsValEl = container.querySelector('#val-target-fps');
    if (fpsSlider && this.frameRate) {
      const syncFpsFill = () => {
        fpsSlider.style.setProperty('--attr-min', fpsSlider.min || '20');
        fpsSlider.style.setProperty('--attr-max', fpsSlider.max || '120');
        fpsSlider.style.setProperty('--control-value', fpsSlider.value);
      };
      syncFpsFill();
      fpsSlider.oninput = (e) => {
        const applied = this.frameRate.setTargetFps(e.target.value);
        syncFpsFill();
        const displayMax = this.frameRate.getMaxFps();
        if (fpsValEl) fpsValEl.textContent = (applied >= displayMax) ? `${applied} FPS (MAX)` : `${applied} FPS`;
        this.saveToStorage();
        if (this.game && typeof this.game.wakeLoop === 'function') this.game.wakeLoop();
      };
      this.frameRate.detectRefreshRate((detectedMax, activeTarget) => {
        const s = container.querySelector('#cfg-target-fps');
        const v = container.querySelector('#val-target-fps');
        const hint = s ? s.closest('.settings-form-row').querySelector('.settings-hint') : null;
        if (s) {
          s.max = String(detectedMax);
          s.value = String(activeTarget);
        }
        if (v) v.textContent = (activeTarget >= detectedMax) ? `${activeTarget} FPS (MAX)` : `${activeTarget} FPS`;
        if (hint) hint.textContent = `Caps frame rate from 20 FPS up to your display rate (${detectedMax} FPS) to save battery when reached`;
      });
    }

    const szBtn = container.querySelector('#btn-toggle-safe-zone');
    if (szBtn) szBtn.onclick = () => {
      this.safeZone = !this.safeZone;
      this.applySafeZone();
      this.saveToStorage();
      szBtn.className = 'hud-btn ' + (this.safeZone ? 'highlight' : '');
      szBtn.textContent = this.safeZone ? 'SAFE ZONE: ON' : 'SAFE ZONE: OFF';
      if (typeof AudioSys !== 'undefined') AudioSys.playClick();
    };

    const cBtn = container.querySelector('#btn-cfg-center');
    const rBtn = container.querySelector('#btn-cfg-reset-cam');
    if (cBtn && this.game.radar) cBtn.onclick = () => this.game.radar.trackActiveCraft();
    if (rBtn && this.game.radar) rBtn.onclick = () => this.game.radar.resetCamera();
  }

  renderDataTab(container) {
    if (typeof DataExchange === 'undefined') throw new Error('DataExchange is not loaded.');
    const summary = DataExchange.getGameDataSummary(this.game);
    const updateReady = Boolean(window.PwaController && window.PwaController.isUpdateReady());

    container.innerHTML = `
      <div class="settings-data-summary">
        <div class="settings-data-stat"><span class="sd-label">SQUADRON</span><b class="sd-val">${summary.squadronName}</b></div>
        <div class="settings-data-stat"><span class="sd-label">CUSTOM PRESETS</span><b class="sd-val">${summary.customSquadronCount}</b></div>
        <div class="settings-data-stat"><span class="sd-label">AIRCRAFT LOADOUTS</span><b class="sd-val">${summary.customTemplateCount}</b></div>
        <div class="settings-data-stat"><span class="sd-label">LEADERBOARD</span><b class="sd-val">${summary.topSortiesCount}</b></div>
        <div class="settings-data-stat"><span class="sd-label">SORTIE HISTORY</span><b class="sd-val">${summary.historyCount}</b></div>
        <div class="settings-data-stat"><span class="sd-label">ACTIVE SAVE</span><b class="sd-val">${summary.hasSavedSortie ? 'PRESENT' : 'NONE'}</b></div>
      </div>
      <div class="settings-form-row">
        <div class="settings-label-group"><label>APP UPDATES</label><span class="settings-hint">${updateReady ? 'A new version is downloaded. Reload to apply it.' : 'Check for a newer version of the game'}</span></div>
        <button type="button" id="btn-check-pwa-update" class="hud-btn small ${updateReady ? 'highlight' : ''}">${updateReady ? 'RELOAD TO UPDATE' : 'CHECK FOR UPDATES'}</button>
      </div>
      <div class="settings-form-row">
        <div class="settings-label-group"><label>EXPORT GAME DATA</label><span class="settings-hint">Download keybinds, audio, presets, templates, leaderboard, and saved sortie as JSON</span></div>
        <button type="button" id="btn-export-gamedata" class="hud-btn small settings-data-btn export">EXPORT JSON</button>
      </div>
      <div class="settings-form-row">
        <div class="settings-label-group"><label>IMPORT GAME DATA</label><span class="settings-hint">Restore a previously exported AIRSPACE STANDOFF game data JSON file</span></div>
        <button type="button" id="btn-import-gamedata" class="hud-btn small settings-data-btn import">IMPORT JSON</button>
      </div>
      <div id="settings-data-status" class="settings-data-status hidden"></div>`;

    const statusEl = container.querySelector('#settings-data-status');
    const setStatus = (msg, isErr = false) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = `settings-data-status ${isErr ? 'error' : 'ok'}`;
    };

    const showAlert = (title, msg) => {
      if (this.game && this.game.procurement && typeof this.game.procurement.showAlertModal === 'function') {
        this.game.procurement.showAlertModal(title, msg);
      } else {
        setStatus(msg, true);
      }
    };

    const updBtn = container.querySelector('#btn-check-pwa-update');
    if (updBtn) {
      updBtn.onclick = async () => {
        if (window.PwaController && window.PwaController.isUpdateReady()) {
          window.PwaController.applyUpdate(true);
          return;
        }
        if (!window.PwaController || typeof window.PwaController.checkForUpdate !== 'function') {
          setStatus('Updates are unavailable here.', true);
          return;
        }
        updBtn.disabled = true;
        updBtn.textContent = 'CHECKING...';
        const status = await window.PwaController.checkForUpdate();
        updBtn.disabled = false;
        if (status === 'ready') {
          this.renderTabContent();
          const refreshed = document.getElementById('settings-data-status');
          if (refreshed) {
            refreshed.textContent = 'Update ready. Click Reload to apply.';
            refreshed.className = 'settings-data-status ok';
          }
        } else if (status === 'downloading') {
          updBtn.textContent = 'DOWNLOADING...';
          setStatus('Downloading update...');
          if (this._updateUnsub) this._updateUnsub();
          this._updateUnsub = window.PwaController.onUpdateReady(() => {
            if (this._updateUnsub) {
              this._updateUnsub();
              this._updateUnsub = null;
            }
            if (this.currentTab === 'data' && container.isConnected) {
              this.renderTabContent();
              const refreshed = document.getElementById('settings-data-status');
              if (refreshed) {
                refreshed.textContent = 'Update ready. Click Reload to apply.';
                refreshed.className = 'settings-data-status ok';
              }
            }
          });
        } else if (status === 'uptodate') {
          updBtn.textContent = 'CHECK FOR UPDATES';
          setStatus('You have the latest version.');
        } else if (status === 'offline') {
          updBtn.textContent = 'CHECK FOR UPDATES';
          setStatus('Offline. Connect to check for updates.', true);
        } else {
          updBtn.textContent = 'CHECK FOR UPDATES';
          setStatus('Updates are unavailable here.', true);
        }
      };
    }

    const expBtn = container.querySelector('#btn-export-gamedata');
    if (expBtn) {
      expBtn.onclick = () => {
        try {
          const count = DataExchange.exportGameData(this.game);
          if (typeof AudioSys !== 'undefined') AudioSys.playClick();
          setStatus(`Exported ${count} storage section${count === 1 ? '' : 's'} to JSON.`);
        } catch (err) {
          setStatus(err.message || String(err), true);
          showAlert('EXPORT FAILED', err.message || String(err));
        }
      };
    }

    const impBtn = container.querySelector('#btn-import-gamedata');
    if (impBtn) {
      impBtn.onclick = async () => {
        try {
          const picked = await DataExchange.pickJsonFile();
          if (!picked) return;
          const { data, keys } = DataExchange.parseAndValidateGameData(picked.text);
          const applyRestore = () => {
            const count = DataExchange.applyGameDataImport(data, this.game, this);
            this.renderTabContent();
            const refreshedStatus = document.getElementById('settings-data-status');
            if (refreshedStatus) {
              refreshedStatus.textContent = `Imported ${count} game data section${count === 1 ? '' : 's'}.`;
              refreshedStatus.className = 'settings-data-status ok';
            }
            if (typeof AudioSys !== 'undefined') AudioSys.playClick();
          };
          if (this.game && this.game.procurement && typeof this.game.procurement.showConfirmModal === 'function') {
            this.game.procurement.showConfirmModal(
              'IMPORT GAME DATA',
              `Replace current settings, presets, leaderboard, and saved sortie with ${keys.length} section(s) from "${picked.name}"?`,
              applyRestore,
              { confirmText: 'IMPORT', isAlert: true }
            );
          } else {
            applyRestore();
          }
        } catch (err) {
          setStatus(err.message || String(err), true);
          showAlert('IMPORT FAILED', err.message || String(err));
        }
      };
    }
  }
}

window.formatKeyLabel = (code) => SettingsManager.prototype.formatKeyLabel(code);
window.SettingsManager = SettingsManager;