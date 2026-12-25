/**
 * js/ui/screens/schematic.js - Interactive hardpoint bay selector buttons for Configure screen.
 */

class AirframeSchematic {
  static renderPips(used, cap) {
    const safeCap = Math.min(18, Math.max(0, Number(cap || 0)));
    const safeUsed = Math.min(safeCap, Math.max(0, Number(used || 0)));
    let html = '';
    for (let i = 0; i < safeCap; i++) {
      html += `<span class="schematic-pip ${i < safeUsed ? 'filled' : ''}"></span>`;
    }
    return html;
  }

  static renderLoadoutWidget(spec, metrics, targetStation) {
    const intCap = metrics.internalCapacity || 0;
    const extCap = metrics.externalCapacity || 0;
    const ctrCap = metrics.hasCenterline ? (metrics.centerlineCapacity || 0) : 0;

    const intBtn = intCap > 0 ? `
      <button type="button" class="schematic-bay-btn int ${targetStation === 'INTERNAL' ? 'targeted' : ''}" data-target-station="INTERNAL">
        <div class="schematic-bay-head"><span>INTERNAL BAY</span><span>${metrics.internalUsed}/${intCap}</span></div>
        <div class="schematic-pips">${this.renderPips(metrics.internalUsed, intCap)}</div>
      </button>` : '';
    const extBtn = extCap > 0 ? `
      <button type="button" class="schematic-bay-btn ext ${targetStation === 'EXTERNAL' ? 'targeted' : ''}" data-target-station="EXTERNAL">
        <div class="schematic-bay-head"><span>EXTERNAL PYLONS</span><span>${metrics.externalUsed}/${extCap}</span></div>
        <div class="schematic-pips">${this.renderPips(metrics.externalUsed, extCap)}</div>
      </button>` : '';
    const ctrBtn = ctrCap > 0 ? `
      <button type="button" class="schematic-bay-btn ctr ${targetStation === 'CENTERLINE' ? 'targeted' : ''}" data-target-station="CENTERLINE">
        <div class="schematic-bay-head"><span>CENTERLINE</span><span>${metrics.centerlineUsed}/${ctrCap}</span></div>
        <div class="schematic-pips">${this.renderPips(metrics.centerlineUsed, ctrCap)}</div>
      </button>` : '';

    if (!intBtn && !extBtn && !ctrBtn) return '';

    return `
      <div class="schematic-box">
        <div class="schematic-station-btn-row">${intBtn}${extBtn}${ctrBtn}</div>
      </div>`;
  }
}

window.AirframeSchematic = AirframeSchematic;
