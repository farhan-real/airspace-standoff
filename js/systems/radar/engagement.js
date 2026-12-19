/**
 * AIRSPACE STANDOFF: Radar Tactical Sub-Renderer: Locks, Trajectories & Volleys
 */

class RadarCombatRenderer {
  static _salvoGroupMap = new Map();
  static _salvoGroupPool = [];
  static _salvoActiveGroups = [];
  static _visibleMissilesPool = [];
  static _clusterPool = [];

  static drawSurface(...args) {
    RadarSurfaceRenderer.drawSurface(...args);
  }

  static drawCivilianTraffic(...args) {
    RadarSurfaceRenderer.drawCivilianTraffic(...args);
  }

  static formatDistKm(distKm) {
    const d = (typeof distKm === 'number' && Number.isFinite(distKm)) ? Math.max(0, distKm) : 0;
    return d < 10 ? `${d.toFixed(1)}km` : `${Math.round(d)}km`;
  }

  static hasLockForContact(list, contact, team, detectedSet) {
    if (!list || !contact) return false;
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (!s || s.hp <= 0.05 || !s.radarLockedTarget) continue;
      if (s.radarLockedTarget.hp <= 0.05) continue;
      if (s.team !== team && detectedSet && !detectedSet.has(s.id)) continue;
      if (s === contact || s.radarLockedTarget === contact) return true;
    }
    return false;
  }

  static drawRadarLocks(ctx, cam, craftA, craftB, activeUnit, team, detectedSet, declutterMode, selectedTarget, hoveredContact) {
    let listA = craftA, listB = null, active = activeUnit, commanderTeam = team, detSet = detectedSet;
    let declutter = Boolean(declutterMode), selTgt = selectedTarget || null, hovered = hoveredContact || null;
    if (Array.isArray(craftB)) listB = craftB;
    else { active = craftB; commanderTeam = activeUnit; detSet = team; declutter = false; selTgt = null; hovered = null; }

    const hasHoverFocus = Boolean(hovered) && (
      this.hasLockForContact(listA, hovered, commanderTeam, detSet) ||
      this.hasLockForContact(listB, hovered, commanderTeam, detSet)
    );

    ctx.save();
    ctx.setLineDash([]);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    this.renderLocksForList(ctx, cam, listA, active, commanderTeam, detSet, declutter, selTgt, hovered, hasHoverFocus);
    if (listB) this.renderLocksForList(ctx, cam, listB, active, commanderTeam, detSet, declutter, selTgt, hovered, hasHoverFocus);

    ctx.restore();
  }

  static renderLocksForList(ctx, cam, list, activeUnit, team, detectedSet, declutterMode, selectedTarget, hoveredContact, hasHoverFocus) {
    if (!list || list.length === 0) return;
    const tightZoom = (cam.zoom >= 1.8);
    for (let i = 0; i < list.length; i++) {
      const source = list[i];
      if (!source || source.hp <= 0.05 || !source.radarLockedTarget || typeof source.x !== 'number') continue;
      const tgt = source.radarLockedTarget;
      if (!tgt || tgt.hp <= 0.05 || typeof tgt.x !== 'number') continue;
      if (source.team !== team && detectedSet && !detectedSet.has(source.id)) continue;

      const isActive = Boolean(activeUnit && activeUnit.id === source.id);
      const isThreat = (source.team !== team && tgt.team === team);
      const isDirectThreat = isThreat && Boolean((activeUnit && tgt.id === activeUnit.id) || (selectedTarget && tgt.id === selectedTarget.id));
      const isHoverLinked = Boolean(hoveredContact && (source === hoveredContact || tgt === hoveredContact));

      if (declutterMode && !isActive && !isThreat && !isHoverLinked) continue;

      const p1x = cam.toScreenX(source.x);
      const p1y = cam.toScreenY(source.y);
      const p2x = cam.toScreenX(tgt.x);
      const p2y = cam.toScreenY(tgt.y);

      const dx = p2x - p1x;
      const dy = p2y - p1y;
      const len = Math.hypot(dx, dy);
      if (len <= 24) continue;

      const ux = dx / len;
      const uy = dy / len;
      const sx = p1x + ux * 11;
      const sy = p1y + uy * 11;
      const ex = p2x - ux * 13;
      const ey = p2y - uy * 13;

      ctx.globalAlpha = (hasHoverFocus && !isHoverLinked) ? 0.22 : 1.0;
      ctx.lineWidth = (isActive || isHoverLinked) ? 1.35 : (isDirectThreat ? 1.2 : (isThreat ? (declutterMode ? 0.9 : 1.15) : 0.9));
      if (isActive || (isHoverLinked && source.team === team)) {
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.48)';
      } else if (isThreat) {
        ctx.strokeStyle = (isDirectThreat || isHoverLinked || !declutterMode)
          ? 'rgba(239, 68, 68, 0.44)'
          : 'rgba(239, 68, 68, 0.22)';
      } else {
        ctx.strokeStyle = tightZoom ? 'rgba(0, 240, 255, 0.12)' : 'rgba(0, 240, 255, 0.18)';
      }

      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      if (len > 34) {
        const back = 5.0;
        const wing = 3.2;
        ctx.beginPath();
        ctx.moveTo(ex - ux * back - uy * wing, ey - uy * back + ux * wing);
        ctx.lineTo(ex, ey);
        ctx.lineTo(ex - ux * back + uy * wing, ey - uy * back - ux * wing);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1.0;
  }

  static drawMissileTrails(ctx, cam, missiles, team, detectedSet, declutterMode, hoveredContact) {
    if (!missiles || missiles.length === 0) return;
    const softTrail = Boolean(declutterMode || cam.zoom >= 1.8);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < missiles.length; i++) {
      const m = missiles[i];
      if (!m || m.isDead || !m.trail || m.trail.length < 2) continue;
      const isOwn = (m.team === team);
      if (!isOwn && m.isPassiveRadar && m.age < (m.launchStealthDuration || 3.2) && m.distanceToTarget > (m.pathRevealDistance || 20.0)) continue;
      if (!isOwn && detectedSet && !detectedSet.has(m.id)) continue;

      const isLostTrack = (m.state === 'LOST_TRACK');
      const isInertialCoast = (!isLostTrack && m.guidanceMode === 'COAST_INERTIAL');
      const isFocused = Boolean(hoveredContact && (m === hoveredContact || m.target === hoveredContact));
      const baseAlpha = isFocused ? 0.55 : (softTrail ? 0.22 : 0.36);

      ctx.lineWidth = isFocused ? 1.3 : (softTrail ? 0.95 : 1.15);
      ctx.strokeStyle = isLostTrack
        ? `rgba(148, 163, 184, ${(baseAlpha * 0.65).toFixed(2)})`
        : (isInertialCoast
          ? `rgba(245, 158, 11, ${baseAlpha.toFixed(2)})`
          : (m.team === 'friendly' ? `rgba(56, 189, 248, ${baseAlpha.toFixed(2)})` : `rgba(251, 113, 133, ${baseAlpha.toFixed(2)})`));

      ctx.beginPath();
      for (let t = 0; t < m.trail.length; t++) {
        const pt = m.trail[t];
        const tpx = cam.toScreenX(pt.x);
        const tpy = cam.toScreenY(pt.y);
        if (t === 0) ctx.moveTo(tpx, tpy);
        else ctx.lineTo(tpx, tpy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  static drawSalvoCoordinations(ctx, cam, missiles, commanderTeam, declutterMode, activeUnit, selectedTarget, hoveredContact, labelPlacer) {
    if (!missiles || missiles.length === 0) return;
    const team = commanderTeam || (window.Game && window.Game.currentPvpCommander) || 'friendly';
    const detectedSet = (window.Game && team === 'friendly') ? window.Game.detectedByBlue : (window.Game ? window.Game.detectedByRed : null);
    const groupMap = this._salvoGroupMap;
    const groupPool = this._salvoGroupPool;
    const activeGroups = this._salvoActiveGroups;
    groupMap.clear();
    activeGroups.length = 0;

    let hasHoverFocus = false;
    for (let i = 0; i < missiles.length; i++) {
      const m = missiles[i];
      if (!m || !m.active || !m.target || m.target.hp <= 0.05 || typeof m.target.x !== 'number') continue;
      const isOwn = (m.team === team);
      if (!isOwn && m.isPassiveRadar && m.distanceToTarget > (m.pathRevealDistance || 20.0)) continue;
      if (!isOwn && detectedSet && !detectedSet.has(m.id)) continue;

      if (hoveredContact && (m === hoveredContact || m.target === hoveredContact || m.source === hoveredContact)) {
        hasHoverFocus = true;
      }

      let group = groupMap.get(m.target.id);
      if (!group) {
        const poolIdx = activeGroups.length;
        group = groupPool[poolIdx];
        if (!group) {
          group = { target: null, missiles: [] };
          groupPool[poolIdx] = group;
        }
        group.target = m.target;
        group.missiles.length = 0;
        groupMap.set(m.target.id, group);
        activeGroups.push(group);
      }
      group.missiles.push(m);
    }

    if (activeGroups.length === 0) return;

    ctx.save();
    ctx.lineJoin = 'round';

    for (let g = 0; g < activeGroups.length; g++) {
      const group = activeGroups[g];
      const tgt = group.target;
      const tx = cam.toScreenX(tgt.x);
      const ty = cam.toScreenY(tgt.y);
      let friendlyCount = 0, enemyCount = 0;
      let friendlyLostGuid = 0, enemyLostGuid = 0;
      let farthestOwnMsl = null, farthestOwnDist = -1;
      let minFriendlyDist = Infinity, minEnemyDist = Infinity;

      for (let mIdx = 0; mIdx < group.missiles.length; mIdx++) {
        const m = group.missiles[mIdx];
        const isOwn = (m.team === team);
        const pMx = cam.toScreenX(m.x);
        const pMy = cam.toScreenY(m.y);

        const distKm = (typeof m.distanceToTarget === 'number' && Number.isFinite(m.distanceToTarget))
          ? m.distanceToTarget
          : Math.hypot(tgt.x - m.x, tgt.y - m.y);
        const isTerminal = (distKm <= 5.0);
        const isClose = (distKm <= 10.0);
        const isFocused = !hasHoverFocus || m === hoveredContact || tgt === hoveredContact || m.source === hoveredContact;

        const dx = tx - pMx;
        const dy = ty - pMy;
        const scrLen = Math.hypot(dx, dy);

        if (scrLen > 9) {
          const ux = dx / scrLen;
          const uy = dy / scrLen;
          const startOff = Math.min(7.5, scrLen * 0.24);
          const endOff = Math.min(12.5, scrLen * 0.34);
          const sx = pMx + ux * startOff;
          const sy = pMy + uy * startOff;
          const ex = tx - ux * endOff;
          const ey = ty - uy * endOff;

          ctx.globalAlpha = isFocused ? 1.0 : 0.20;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);

          if (m.guidanceMode === 'COAST_INERTIAL') {
            ctx.lineCap = 'round';
            ctx.lineWidth = isTerminal ? 1.5 : 1.3;
            ctx.strokeStyle = isOwn ? 'rgba(245, 158, 11, 0.72)' : 'rgba(251, 146, 60, 0.65)';
            ctx.setLineDash(isClose ? [3, 3.5] : [1.5, 6.5]);
          } else if (isTerminal) {
            ctx.lineCap = 'round';
            ctx.lineWidth = isFocused ? 1.55 : 1.15;
            ctx.strokeStyle = isOwn
              ? (m.guidanceMode === 'ACTIVE_SEEKER' ? 'rgba(0, 245, 160, 0.92)' : 'rgba(56, 189, 248, 0.92)')
              : 'rgba(251, 113, 133, 0.92)';
            ctx.setLineDash([]);
          } else if (isClose || m.guidanceMode === 'ACTIVE_SEEKER') {
            ctx.lineCap = 'butt';
            ctx.lineWidth = 1.35;
            ctx.strokeStyle = isOwn
              ? (m.guidanceMode === 'ACTIVE_SEEKER' ? 'rgba(0, 245, 160, 0.80)' : 'rgba(56, 189, 248, 0.78)')
              : 'rgba(251, 113, 133, 0.80)';
            ctx.setLineDash([6, 3]);
          } else {
            ctx.lineCap = 'round';
            ctx.lineWidth = declutterMode ? 1.2 : 1.45;
            const farAlpha = declutterMode ? 0.56 : 0.76;
            ctx.strokeStyle = isOwn
              ? `rgba(56, 189, 248, ${farAlpha})`
              : `rgba(251, 113, 133, ${farAlpha})`;
            ctx.setLineDash(isOwn ? [1, 6] : [1, 7]);
          }
          ctx.stroke();

          // Directional terminal chevron at target edge so target ownership is unambiguous in dense merges
          if (scrLen > 15) {
            const back = isTerminal ? 5.2 : 4.4;
            const wing = isTerminal ? 3.4 : 2.8;
            ctx.setLineDash([]);
            ctx.lineCap = 'round';
            ctx.lineWidth = isTerminal ? 1.5 : 1.25;
            ctx.beginPath();
            ctx.moveTo(ex - ux * back - uy * wing, ey - uy * back + ux * wing);
            ctx.lineTo(ex, ey);
            ctx.lineTo(ex - ux * back + uy * wing, ey - uy * back - ux * wing);
            ctx.stroke();
          }
        }

        if (isOwn) {
          friendlyCount++;
          if (distKm < minFriendlyDist) minFriendlyDist = distKm;
          if (m.guidanceMode === 'COAST_INERTIAL') friendlyLostGuid++;
          const w = m.weapon || {};
          const seekerKm = m.effectiveSeekerRangeKm || m.seekerRangeKm || 0;
          if (seekerKm > 0 && w.seeker !== 'GPS_INS' && w.seeker !== 'UNGUIDED') {
            if (distKm > farthestOwnDist) {
              farthestOwnDist = distKm;
              farthestOwnMsl = m;
            }
          }
        } else {
          enemyCount++;
          if (distKm < minEnemyDist) minEnemyDist = distKm;
          if (m.guidanceMode === 'COAST_INERTIAL') enemyLostGuid++;
        }
      }

      // Close-range inbound warning ring around actively targeted aircraft
      const closeEnemy = (minEnemyDist <= 10.0);
      const closeFriendly = (minFriendlyDist <= 10.0);
      if (closeEnemy || closeFriendly) {
        const urgentDist = closeEnemy ? minEnemyDist : minFriendlyDist;
        const ringFocus = !hasHoverFocus || tgt === hoveredContact;
        ctx.save();
        ctx.globalAlpha = ringFocus ? (urgentDist <= 5.0 ? 0.88 : 0.62) : 0.22;
        ctx.strokeStyle = closeEnemy ? '#fb7185' : '#00f5a0';
        ctx.lineWidth = urgentDist <= 5.0 ? 1.55 : 1.2;
        ctx.setLineDash(urgentDist <= 5.0 ? [] : [4, 3]);
        ctx.beginPath();
        ctx.arc(tx, ty, 12.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Seeker handoff cue only when farthest missile is still outside its own seeker range
      if (farthestOwnMsl && farthestOwnDist > 0.2) {
        const seekerKm = farthestOwnMsl.effectiveSeekerRangeKm || farthestOwnMsl.seekerRangeKm || 0;
        if (seekerKm > 0 && farthestOwnDist > seekerKm + 0.3 && !(declutterMode && farthestOwnDist <= 12.0)) {
          const ux = (tgt.x - farthestOwnMsl.x) / farthestOwnDist;
          const uy = (tgt.y - farthestOwnMsl.y) / farthestOwnDist;
          const sxKm = farthestOwnMsl.x + ux * seekerKm;
          const syKm = farthestOwnMsl.y + uy * seekerKm;
          const pMx = cam.toScreenX(farthestOwnMsl.x);
          const pMy = cam.toScreenY(farthestOwnMsl.y);
          const pSx = cam.toScreenX(sxKm);
          const pSy = cam.toScreenY(syKm);

          ctx.save();
          ctx.globalAlpha = (!hasHoverFocus || farthestOwnMsl === hoveredContact || tgt === hoveredContact) ? 1.0 : 0.20;
          ctx.setLineDash([]);
          ctx.lineCap = 'butt';
          ctx.lineWidth = 1.15;
          ctx.strokeStyle = farthestOwnMsl.guidanceMode === 'COAST_INERTIAL'
            ? 'rgba(245, 158, 11, 0.42)'
            : 'rgba(0, 240, 255, 0.34)';
          ctx.beginPath();
          ctx.moveTo(pMx, pMy);
          ctx.lineTo(pSx, pSy);
          ctx.stroke();

          const scrLen = Math.hypot(pSx - pMx, pSy - pMy);
          if (scrLen > 4.0) {
            const nx = -(pSy - pMy) / scrLen;
            const ny = (pSx - pMx) / scrLen;
            ctx.beginPath();
            ctx.moveTo(pSx - nx * 3.5, pSy - ny * 3.5);
            ctx.lineTo(pSx + nx * 3.5, pSy + ny * 3.5);
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      if (friendlyCount > 1 || enemyCount > 1 || friendlyLostGuid > 0 || enemyLostGuid > 0) {
        const fontSalvo = '700 10px "JetBrains Mono", ui-monospace, monospace';
        let fFull = '', fCompact = '', fCol = '#38bdf8';
        if (friendlyCount > 1) {
          if (friendlyLostGuid === friendlyCount) {
            fCol = '#f59e0b';
            fFull = `SALVO x${friendlyCount} [NO GUIDANCE]`;
            fCompact = `x${friendlyCount} [NO GUID]`;
          } else if (friendlyLostGuid > 0) {
            fCol = '#fbbf24';
            fFull = `SALVO x${friendlyCount} [${friendlyLostGuid} NO GUID]`;
            fCompact = `x${friendlyCount} [${friendlyLostGuid}!]`;
          } else {
            fCol = '#38bdf8';
            fFull = `SALVO x${friendlyCount}`;
            fCompact = `x${friendlyCount}`;
          }
        } else if (friendlyCount === 1 && friendlyLostGuid === 1) {
          fCol = '#f59e0b';
          fFull = 'NO GUIDANCE';
          fCompact = 'NO GUID';
        }

        let eFull = '', eCompact = '', eCol = '#fb7185';
        if (enemyCount > 1) {
          if (enemyLostGuid === enemyCount) {
            eCol = '#fb923c';
            eFull = `INBOUND x${enemyCount} [NO GUIDANCE]`;
            eCompact = `IN x${enemyCount} !`;
          } else if (enemyLostGuid > 0) {
            eCol = '#fb923c';
            eFull = `INBOUND x${enemyCount} [${enemyLostGuid} NO GUID]`;
            eCompact = `IN x${enemyCount} [${enemyLostGuid}!]`;
          } else {
            eCol = '#fb7185';
            eFull = `INBOUND x${enemyCount}`;
            eCompact = `IN x${enemyCount}`;
          }
        } else if (enemyCount === 1 && enemyLostGuid === 1) {
          eCol = '#fb923c';
          eFull = 'INBOUND [NO GUID]';
          eCompact = 'IN [NO GUID]';
        }

        if (labelPlacer) {
          if (fFull) {
            labelPlacer.enqueue(
              tx, ty, 38, 'top', 'rgba(56, 189, 248, 0.35)', true,
              declutterMode ? fCompact : fFull, fontSalvo, fCol,
              '', '', '', '', '', '',
              fCompact, '', true
            );
          }
          if (eFull) {
            labelPlacer.enqueue(
              tx, ty, 52, 'top', 'rgba(251, 113, 133, 0.40)', true,
              declutterMode ? eCompact : eFull, fontSalvo, eCol,
              '', '', '', '', '', '',
              eCompact, '', true
            );
          }
        } else {
          ctx.globalAlpha = 1.0;
          ctx.font = fontSalvo;
          if (fFull) { ctx.fillStyle = fCol; ctx.fillText(declutterMode ? fCompact : fFull, tx - 24, ty - 15); }
          if (eFull) { ctx.fillStyle = eCol; ctx.fillText(declutterMode ? eCompact : eFull, tx - 24, ty + (fFull ? 24 : -15)); }
        }
      }
      group.missiles.length = 0;
    }
    ctx.globalAlpha = 1.0;
    ctx.restore();
  }

  static drawMissiles(ctx, cam, missiles, team, detectedSet, declutterMode, hoveredContact, selectedTarget, labelPlacer) {
    if (!missiles || missiles.length === 0) return;
    const visPool = this._visibleMissilesPool;
    const dpr = (window.Game && window.Game.radar && window.Game.radar.dpr) ? window.Game.radar.dpr : 1;
    let visibleCount = 0;

    for (let i = 0; i < missiles.length; i++) {
      const m = missiles[i];
      if (!m || m.isDead || typeof m.x !== 'number') continue;
      const isOwn = (m.team === team);
      if (!isOwn && m.isPassiveRadar && m.age < (m.launchStealthDuration || 3.2) && m.distanceToTarget > (m.pathRevealDistance || 20.0)) continue;
      if (!isOwn && detectedSet && !detectedSet.has(m.id)) continue;

      const px = Math.round(cam.toScreenX(m.x));
      const py = Math.round(cam.toScreenY(m.y));

      let visItem = visPool[visibleCount];
      if (!visItem) {
        visItem = { m: null, px: 0, py: 0 };
        visPool[visibleCount] = visItem;
      }
      visItem.m = m;
      visItem.px = px;
      visItem.py = py;
      visibleCount++;

      if (labelPlacer) labelPlacer.addIcon(px, py, 7);

      const isLostTrack = (m.state === 'LOST_TRACK');
      const isInertialCoast = (!isLostTrack && m.guidanceMode === 'COAST_INERTIAL');
      const isPowered = !isLostTrack && (m.stage === 'BOOST' || m.stage === 'PULSE 2' || m.stage === 'RAMJET' || m.stage === 'SUSTAIN' || m.stage === 'DIVE');
      const hdg = m.heading || 0;
      const cos = Math.cos(hdg) * dpr;
      const sin = Math.sin(hdg) * dpr;

      ctx.setTransform(cos, sin, -sin, cos, px * dpr, py * dpr);
      if (isLostTrack) ctx.globalAlpha = 0.62;

      if (isPowered) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(-5.6, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-5.2, 0, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      const mColor = isLostTrack ? '#64748b' : (isInertialCoast ? '#f59e0b' : (m.team === 'friendly' ? '#38bdf8' : '#fb7185'));
      ctx.beginPath();
      ctx.moveTo(7.2, 0);
      ctx.lineTo(1.6, -2.4);
      ctx.lineTo(-4.8, -2.4);
      ctx.lineTo(-5.6, 0);
      ctx.lineTo(-4.8, 2.4);
      ctx.lineTo(1.6, 2.4);
      ctx.closePath();

      // Dark halo backing keeps close-in missiles readable even right next to aircraft icons
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.fillStyle = mColor;
      ctx.fill();
      ctx.strokeStyle = isLostTrack ? '#f97316' : '#ffffff';
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (isLostTrack) ctx.globalAlpha = 1.0;

      if (isInertialCoast) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
        ctx.lineWidth = 1.15;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (isLostTrack) {
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px - 4.5, py - 4.5); ctx.lineTo(px + 4.5, py + 4.5);
        ctx.moveTo(px + 4.5, py - 4.5); ctx.lineTo(px - 4.5, py + 4.5);
        ctx.stroke();
      }
    }

    if (visibleCount > 0) {
      const clPool = this._clusterPool;
      let clusterCount = 0;
      const clusterR2 = declutterMode ? (28 * 28) : (34 * 34);

      for (let i = 0; i < visibleCount; i++) {
        const item = visPool[i], m = item.m, px = item.px, py = item.py;
        const isBlue = (m.team === 'friendly');
        const isIdentified = isBlue || (typeof m.isIdentifiedBy === 'function' ? m.isIdentifiedBy(team) : m.isIdentified);
        const sourceId = (m.source && m.source.id) ? m.source.id : 'src';
        const targetId = (m.target && m.target.id) ? m.target.id : 'none';
        const weaponId = (m.weapon && m.weapon.id) ? m.weapon.id : 'MSL';
        const distVal = (typeof m.distanceToTarget === 'number' && Number.isFinite(m.distanceToTarget)) ? m.distanceToTarget : 0;
        const mSpeed = m.speed || 2.4;
        const mStage = m.stage || 'BOOST';
        const guidStatus = (m.state === 'LOST_TRACK') ? 'LOST' : (m.guidanceMode === 'COAST_INERTIAL' ? 'INERTIAL' : 'GUIDED');
        const isFocus = Boolean(
          (hoveredContact && (m === hoveredContact || m.target === hoveredContact)) ||
          (selectedTarget && m === selectedTarget)
        );

        let cluster = null;
        for (let c = 0; c < clusterCount; c++) {
          const cand = clPool[c];
          const sameGroup = declutterMode
            ? (cand.targetId === targetId && cand.isBlue === isBlue && cand.guidStatus === guidStatus)
            : (cand.sourceId === sourceId && cand.targetId === targetId && cand.weaponId === weaponId && cand.isBlue === isBlue && cand.isIdentified === isIdentified && cand.guidStatus === guidStatus);
          if (sameGroup) {
            const dx = cand.px - px, dy = cand.py - py;
            if (dx * dx + dy * dy < clusterR2) { cluster = cand; break; }
          }
        }

        if (cluster) {
          cluster.count++;
          if (distVal < cluster.minDist) {
            cluster.minDist = distVal;
            cluster.px = px;
            cluster.py = py;
          }
          if (mSpeed > cluster.speed) { cluster.speed = mSpeed; cluster.stage = mStage; }
          if (isFocus) cluster.hasFocus = true;
          if (!isIdentified) cluster.isIdentified = false;
        } else {
          let cl = clPool[clusterCount];
          if (!cl) {
            cl = { sourceId: '', targetId: '', weaponId: '', weaponName: '', isBlue: false, isIdentified: false, guidStatus: 'GUIDED', count: 0, minDist: 0, speed: 0, stage: '', px: 0, py: 0, hasFocus: false };
            clPool[clusterCount] = cl;
          }
          cl.sourceId = sourceId; cl.targetId = targetId; cl.weaponId = weaponId;
          cl.weaponName = (m.weapon && (m.weapon.id || m.weapon.name)) ? (m.weapon.id || m.weapon.name) : 'MSL';
          cl.isBlue = isBlue; cl.isIdentified = isIdentified; cl.guidStatus = guidStatus;
          cl.count = 1; cl.minDist = distVal; cl.speed = mSpeed; cl.stage = mStage; cl.px = px; cl.py = py; cl.hasFocus = isFocus;
          clusterCount++;
        }
      }

      const font1 = '700 10px "JetBrains Mono", ui-monospace, monospace';
      const font2 = '600 9px "JetBrains Mono", ui-monospace, monospace';

      for (let c = 0; c < clusterCount; c++) {
        const cl = clPool[c];
        if (declutterMode && cl.guidStatus === 'LOST' && !cl.hasFocus) continue;

        const countTag = cl.count > 1 ? ` x${cl.count}` : '';
        const countPrefix = cl.count > 1 ? `x${cl.count} ` : '';
        const baseName = cl.isIdentified ? RadarRenderer.cleanText(cl.weaponName) : 'RADAR TRACK [?]';
        const shortName = cl.isIdentified ? RadarRenderer.cleanText(cl.weaponName) : 'TRACK';
        const statusSuffix = cl.guidStatus === 'LOST' ? ' [LOST]' : (cl.guidStatus === 'INERTIAL' ? ' [NO GUID]' : '');
        const statusShort = cl.guidStatus === 'LOST' ? ' LOST' : (cl.guidStatus === 'INERTIAL' ? ' !' : '');
        const distStr = this.formatDistKm(cl.minDist);
        const speedTag = cl.guidStatus === 'LOST'
          ? 'NO GUIDANCE'
          : (cl.guidStatus === 'INERTIAL' ? `M ${cl.speed.toFixed(1)} [INERTIAL]` : `M ${cl.speed.toFixed(1)} [${cl.stage}]`);

        const col1 = cl.guidStatus === 'LOST'
          ? '#94a3b8'
          : (cl.guidStatus === 'INERTIAL' ? '#fbbf24' : (cl.isBlue ? '#38bdf8' : (cl.isIdentified ? '#fb7185' : '#f97316')));
        const col2 = cl.guidStatus === 'LOST'
          ? '#f97316'
          : (cl.guidStatus === 'INERTIAL' ? '#fde68a' : (cl.isBlue ? '#7dd3fc' : (cl.isIdentified ? '#fca5a5' : '#fed7aa')));
        const leaderCol = cl.isBlue ? 'rgba(56, 189, 248, 0.45)' : 'rgba(251, 113, 133, 0.45)';
        const prio = cl.hasFocus ? 92 : (cl.minDist <= 8.0 ? 78 : (cl.guidStatus === 'LOST' ? 28 : 46));

        if (labelPlacer) {
          if (declutterMode) {
            const fullLine = RadarRenderer.cleanText(
              cl.guidStatus === 'LOST'
                ? `${shortName}${countTag} LOST`
                : `${shortName}${countTag} ${distStr}${statusShort}`
            );
            const tightLine = cl.hasFocus
              ? fullLine
              : RadarRenderer.cleanText(
                  cl.guidStatus === 'LOST'
                    ? 'LOST'
                    : `${countPrefix}${distStr}${statusShort}`
                );
            labelPlacer.enqueue(
              cl.px, cl.py, prio, 'side', leaderCol, cl.guidStatus === 'LOST',
              fullLine, font1, col1,
              '', '', '', '', '', '',
              tightLine, '', cl.minDist > 12.0 && !cl.hasFocus
            );
          } else {
            const line1 = RadarRenderer.cleanText(`${baseName}${countTag}${statusSuffix}`);
            const line2 = RadarRenderer.cleanText(`${speedTag}${cl.guidStatus === 'LOST' ? '' : ' [' + distStr + ']'}`);
            const tightLine = RadarRenderer.cleanText(
              cl.guidStatus === 'LOST'
                ? `${shortName}${countTag} LOST`
                : `${shortName}${countTag} ${distStr}${statusShort}`
            );
            labelPlacer.enqueue(
              cl.px, cl.py, prio, 'side', leaderCol, cl.guidStatus === 'LOST',
              line1, font1, col1,
              line2, font2, col2,
              '', '', '',
              tightLine, '', cl.guidStatus === 'LOST'
            );
          }
        } else {
          ctx.save();
          ctx.font = font1;
          ctx.fillStyle = col1;
          ctx.fillText(RadarRenderer.cleanText(`${baseName}${countTag}${statusSuffix}`), cl.px + 9, cl.py - 5);
          if (!declutterMode) {
            ctx.font = font2;
            ctx.fillStyle = col2;
            ctx.fillText(RadarRenderer.cleanText(`${speedTag}${cl.guidStatus === 'LOST' ? '' : ' [' + distStr + ']'}`), cl.px + 9, cl.py + 7);
          }
          ctx.restore();
        }
      }

      for (let i = 0; i < visibleCount; i++) visPool[i].m = null;
    }
  }

  static drawHoverReticle(ctx, cam, contact) {
    if (!contact || typeof contact.x !== 'number') return;
    const px = cam.toScreenX(contact.x);
    const py = cam.toScreenY(contact.y);
    ctx.save();
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  static drawTargetReticle(ctx, cam, target) {
    if (!target || typeof target.x !== 'number') return;
    const px = cam.toScreenX(target.x);
    const py = cam.toScreenY(target.y);
    const commanderTeam = (window.Game && window.Game.currentPvpCommander) || 'friendly';
    const trackState = (target.team === commanderTeam) ? 'TRACKED' : (typeof target.getTrackState === 'function' ? target.getTrackState(commanderTeam) : ((typeof target.isIdentifiedBy === 'function' ? target.isIdentifiedBy(commanderTeam) : target.isIdentified) ? 'TRACKED' : 'BOGEY'));
    const isKnown = (trackState === 'TRACKED' || trackState === 'DECAYING');
    const isStale = (trackState === 'STALE');
    const isHostile = target.team === 'hostile';
    const isAce = Boolean(target.isAce);

    ctx.save();
    let reticleColor = isStale ? '#fb7185' : '#f97316';
    if (isKnown) {
      if (isAce) reticleColor = '#ffd700';
      else if (isHostile) reticleColor = '#ef4444';
      else if (target.isCivilian) reticleColor = '#38bdf8';
      else reticleColor = '#00f0ff';
    }
    ctx.strokeStyle = reticleColor;
    ctx.lineWidth = 2.0;
    const s = 13;
    ctx.beginPath();
    ctx.moveTo(px - s, py - s + 4); ctx.lineTo(px - s, py - s); ctx.lineTo(px - s + 4, py - s);
    ctx.moveTo(px + s - 4, py - s); ctx.lineTo(px + s, py - s); ctx.lineTo(px + s, py - s + 4);
    ctx.moveTo(px + s, py + s - 4); ctx.lineTo(px + s, py + s); ctx.lineTo(px - s + 4, py + s);
    ctx.moveTo(px - s + 4, py + s); ctx.lineTo(px - s, py + s); ctx.lineTo(px - s, py + s - 4);
    ctx.stroke();
    ctx.restore();
  }
}

window.RadarCombatRenderer = RadarCombatRenderer;
