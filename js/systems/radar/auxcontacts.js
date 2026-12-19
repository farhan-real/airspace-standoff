/**
 * AIRSPACE STANDOFF: Radar Auxiliary Contacts, Ghost Echoes & Inspection Controls
 */

class RadarContactsAuxRenderer {
  static drawEnemyControlArrow(ctx, px, py) {
    ctx.save();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(px - 5, py - 18);
    ctx.lineTo(px, py - 12);
    ctx.lineTo(px + 5, py - 18);
    ctx.stroke();
    ctx.restore();
  }

  static drawGhostContacts(ctx, cam, ghosts, detectedSet, selectedTarget, activeUnit, zoom, declutterMode, labelPlacer) {
    if (!ghosts || ghosts.length === 0) return;
    ctx.save();
    for (let i = 0; i < ghosts.length; i++) {
      const ghost = ghosts[i];
      if (!ghost || ghost.isDissolved) continue;
      const px = cam.toScreenX(ghost.x);
      const py = cam.toScreenY(ghost.y);
      const isSelectedTarget = selectedTarget && selectedTarget.id === ghost.id;
      const alpha = (typeof ghost.dissolveAlpha === 'number') ? ghost.dissolveAlpha : 1.0;

      if (labelPlacer) labelPlacer.addIcon(px, py, 9);

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      const vLen = Math.min(declutterMode ? 22 : 30, (ghost.speed || 0.8) * 18 * Math.min(zoom, 1.35));
      ctx.strokeStyle = ghost.isDissolving ? 'rgba(249, 115, 22, 0.4)' : '#f97316';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(ghost.heading || 0) * vLen, py + Math.sin(ghost.heading || 0) * vLen);
      ctx.stroke();

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ghost.heading || 0);

      if (!ghost.isDissolving) {
        ctx.strokeStyle = '#f97316';
        ctx.fillStyle = 'rgba(20, 25, 35, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -8); ctx.lineTo(8, 0); ctx.lineTo(0, 8); ctx.lineTo(-8, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
        ctx.fillStyle = 'rgba(20, 25, 35, 0.3)';
        ctx.lineWidth = 1.3;
        ctx.setLineDash([3, 2]);
        ctx.beginPath();
        ctx.moveTo(0, -8); ctx.lineTo(8, 0); ctx.lineTo(0, 8); ctx.lineTo(-8, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      const distKm = (activeUnit && activeUnit.hp > 0) ? Math.round(Math.hypot(ghost.x - activeUnit.x, ghost.y - activeUnit.y)) : null;
      const distTag = distKm !== null ? (' R:' + distKm + 'km') : '';
      const mch = 'M ' + (ghost.speed || 0.8).toFixed(2);
      const fl = 'FL' + Math.round((ghost.altFt || 28000) / 100);

      if (labelPlacer) {
        if (!ghost.isDissolving) {
          const l1 = RadarRenderer.cleanText('BOGEY' + distTag);
          labelPlacer.enqueue(
            px, py, isSelectedTarget ? 85 : 30, 'side', 'rgba(249, 115, 22, 0.40)', !isSelectedTarget,
            l1, '700 10.5px "JetBrains Mono", ui-monospace, monospace', isSelectedTarget ? '#ffffff' : '#f97316',
            declutterMode ? '' : RadarRenderer.cleanText(mch + ' ' + fl), '600 9.5px "JetBrains Mono", ui-monospace, monospace', '#94a3b8',
            '', '', '',
            'BOGEY', '', !isSelectedTarget
          );
        } else if (!declutterMode) {
          labelPlacer.enqueue(
            px, py, 20, 'side', 'rgba(148, 163, 184, 0.35)', true,
            RadarRenderer.cleanText('FALSE ECHO' + distTag), '700 10px "JetBrains Mono", ui-monospace, monospace', '#94a3b8',
            RadarRenderer.cleanText(ghost.ghostType || 'CLUTTER'), '600 9px "JetBrains Mono", ui-monospace, monospace', '#64748b',
            '', '', '',
            'ECHO', '', true
          );
        }
      } else if (!ghost.isDissolving) {
        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = isSelectedTarget ? '#ffffff' : '#f97316';
        ctx.fillText(RadarRenderer.cleanText('BOGEY' + distTag), px + 13, py - 8);
        ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(RadarRenderer.cleanText(mch + ' ' + fl), px + 13, py + 11);
      } else {
        ctx.font = '700 10.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(RadarRenderer.cleanText('FALSE ECHO' + distTag), px + 13, py - 4);
        ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#64748b';
        ctx.fillText(RadarRenderer.cleanText(ghost.ghostType || 'CLUTTER'), px + 13, py + 8);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  static drawDecoyDrones(ctx, cam, decoys, detectedSet, commanderTeam, activeUnit, declutterMode, labelPlacer) {
    if (!decoys || decoys.length === 0) return;
    const is2P = Boolean(window.Game && window.Game.playerMode === '2P');
    ctx.save();
    for (let i = 0; i < decoys.length; i++) {
      const decoy = decoys[i];
      if (!decoy || decoy.hp <= 0) continue;
      const isFriendly = decoy.team === commanderTeam;
      const px = cam.toScreenX(decoy.x);
      const py = cam.toScreenY(decoy.y);
      const isIdentified = is2P || decoy.isIdentifiedBy(commanderTeam);

      if (labelPlacer) labelPlacer.addIcon(px, py, 9);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(decoy.heading || 0);

      if (isFriendly) {
        ctx.strokeStyle = '#c084fc';
        ctx.fillStyle = 'rgba(192, 132, 252, 0.25)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([3, 2]);
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(-5, -6); ctx.lineTo(-2, 0); ctx.lineTo(-5, 6);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.strokeStyle = isIdentified ? '#f43f5e' : '#f97316';
        ctx.fillStyle = isIdentified ? 'rgba(244, 63, 94, 0.25)' : 'rgba(20, 25, 35, 0.85)';
        ctx.lineWidth = 1.6;
        if (isIdentified) ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(0, -8); ctx.lineTo(8, 0); ctx.lineTo(0, 8); ctx.lineTo(-8, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      const distKm = (activeUnit && activeUnit.hp > 0) ? Math.round(Math.hypot(decoy.x - activeUnit.x, decoy.y - activeUnit.y)) : null;
      const distTag = distKm !== null ? (' R:' + distKm + 'km') : '';
      const mch = 'M ' + (decoy.speed || 0.8).toFixed(2);
      const fl = 'FL' + Math.round((decoy.altFt || 30000) / 100);

      if (labelPlacer) {
        const f1 = '700 10.5px "JetBrains Mono", ui-monospace, monospace';
        const f2 = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
        if (isFriendly) {
          labelPlacer.enqueue(
            px, py, 30, 'side', 'rgba(192, 132, 252, 0.40)', true,
            RadarRenderer.cleanText(declutterMode ? 'DECOY' : ('DECOY ' + decoy.mirroredModel + distTag)), f1, '#c084fc',
            '', '', '', '', '', '',
            'DECOY', '', true
          );
        } else if (!isIdentified) {
          labelPlacer.enqueue(
            px, py, 32, 'side', 'rgba(249, 115, 22, 0.40)', true,
            RadarRenderer.cleanText('BOGEY' + distTag), f1, '#f97316',
            declutterMode ? '' : RadarRenderer.cleanText(mch + ' ' + fl), f2, '#94a3b8',
            '', '', '',
            'BOGEY', '', true
          );
        } else {
          labelPlacer.enqueue(
            px, py, 30, 'side', 'rgba(244, 63, 94, 0.40)', true,
            RadarRenderer.cleanText(declutterMode ? 'DECOY' : ('DECOY ' + decoy.mirroredModel + distTag)), f1, '#f43f5e',
            '', '', '', '', '', '',
            'DECOY', '', true
          );
        }
      } else if (isFriendly) {
        ctx.font = '700 10.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#c084fc';
        ctx.fillText(RadarRenderer.cleanText('DECOY ' + decoy.mirroredModel + distTag), px + 13, py - 3);
      } else if (!isIdentified) {
        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#f97316';
        ctx.fillText(RadarRenderer.cleanText('BOGEY' + distTag), px + 13, py - 8);
        ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(RadarRenderer.cleanText(mch + ' ' + fl), px + 13, py + 11);
      } else {
        ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#f43f5e';
        ctx.fillText(RadarRenderer.cleanText('DECOY ' + decoy.mirroredModel + distTag), px + 13, py - 3);
      }
    }
    ctx.restore();
  }

  static drawOffscreenIndicator(ctx, pos, clampedX, clampedY, cssWidth, cssHeight, isIdentified, isAce, isBlue, safeModel, relDistKm, trackState = null) {
    const isStale = (trackState === 'STALE');
    const edgeAngle = Math.atan2(pos.y - clampedY, pos.x - clampedX);
    ctx.save();
    ctx.translate(clampedX, clampedY);
    ctx.rotate(edgeAngle);
    ctx.fillStyle = isStale ? '#fb7185' : (!isIdentified ? '#f97316' : ((isAce && isIdentified) ? '#ffd700' : (isBlue ? '#00f0ff' : '#ef4444')));
    ctx.beginPath();
    ctx.moveTo(10, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.font = '700 9.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = isStale ? '#fda4af' : (!isIdentified ? '#f97316' : ((isAce && isIdentified) ? '#ffd700' : (isBlue ? '#7dd3fc' : '#fca5a5')));
    const distPart = relDistKm !== null ? relDistKm + 'km' : '';
    const offscreenLabel = isStale
      ? `NO TRACK [${distPart}]`
      : (isIdentified ? `${safeModel} [${distPart}]` : `BOGEY [${distPart}]`);
    ctx.fillText(offscreenLabel, clampedX + (clampedX > cssWidth / 2 ? -95 : 12), clampedY + (clampedY > cssHeight / 2 ? -7 : 14));
    ctx.restore();
  }
}

window.RadarContactsAuxRenderer = RadarContactsAuxRenderer;
