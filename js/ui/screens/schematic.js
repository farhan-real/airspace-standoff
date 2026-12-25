/**
 * js/ui/screens/schematic.js - Flat parametric SVG aircraft planform and interactive hardpoint map.
 */

class AirframeSchematic {
  static SILHOUETTES = {
    STEALTH: 'M160 18 L174 52 L252 104 L244 118 L184 112 L198 148 L178 154 L160 132 L142 154 L122 148 L136 112 L76 118 L68 104 L146 52 Z',
    SUPERIORITY: 'M160 16 L172 56 L246 106 L240 120 L182 110 L198 152 L176 156 L160 140 L144 156 L122 152 L138 110 L80 120 L74 106 L148 56 Z',
    MULTIROLE: 'M160 20 L171 58 L236 100 L232 114 L180 108 L192 146 L172 152 L160 136 L148 152 L128 146 L140 108 L88 114 L84 100 L149 58 Z',
    STRIKE: 'M160 26 L174 62 L262 88 L260 104 L180 100 L192 144 L170 150 L160 134 L150 150 L128 144 L140 100 L60 104 L58 88 L146 62 Z',
    EW: 'M160 22 L173 60 L246 96 L242 112 L180 106 L192 146 L172 152 L160 136 L148 152 L128 146 L140 106 L78 112 L74 96 L147 60 Z',
    DRONES: 'M160 32 L182 68 L266 122 L252 132 L184 114 L160 128 L136 114 L68 132 L54 122 L138 68 Z',
    EXPERIMENTAL: 'M160 14 L174 52 L192 66 L176 74 L250 112 L242 126 L180 112 L194 150 L170 156 L160 138 L150 156 L126 150 L140 112 L78 126 L70 112 L144 74 L128 66 L146 52 Z'
  };

  static buildSvg(spec, metrics) {
    const hull = this.SILHOUETTES[spec.category] || this.SILHOUETTES.MULTIROLE;
    const coneDeg = Math.min(160, Math.max(40, Number(spec.radarConeDeg || 120)));
    const halfRad = (coneDeg / 2) * (Math.PI / 180);
    const r = 115;
    const cx = 160, cy = 22;
    const x1 = cx - Math.sin(halfRad) * r;
    const y1 = cy + Math.cos(halfRad) * -r * 0.22;
    const x2 = cx + Math.sin(halfRad) * r;
    const y2 = y1;

    const intFill = metrics && metrics.internalUsed > 0 ? 'var(--md-primary)' : 'var(--md-surface-container-highest)';
    const extFill = metrics && metrics.externalUsed > 0 ? 'var(--md-secondary)' : 'var(--md-surface-container-highest)';
    const ctrFill = metrics && metrics.centerlineUsed > 0 ? 'var(--md-tertiary)' : 'var(--md-surface-container-highest)';

    const intBay = spec.internalSlots > 0
      ? `<rect x="148" y="76" width="24" height="32" rx="4" fill="${intFill}" opacity="0.88"/>` : '';
    const extPylons = spec.externalSlots > 0
      ? `<rect x="96" y="96" width="10" height="20" rx="3" fill="${extFill}" opacity="0.88"/>
         <rect x="116" y="92" width="10" height="22" rx="3" fill="${extFill}" opacity="0.88"/>
         <rect x="194" y="92" width="10" height="22" rx="3" fill="${extFill}" opacity="0.88"/>
         <rect x="214" y="96" width="10" height="20" rx="3" fill="${extFill}" opacity="0.88"/>` : '';
    const ctrPylon = spec.hasCenterline
      ? `<rect x="155" y="112" width="10" height="22" rx="3" fill="${ctrFill}" opacity="0.92"/>` : '';

    return `
      <svg viewBox="0 0 320 170" aria-label="${spec.name} planform schematic">
        <circle cx="160" cy="96" r="72" class="schematic-ring"/>
        <circle cx="160" cy="96" r="44" class="schematic-ring"/>
        <path d="M${cx} ${cy} L${x1.toFixed(1)} ${y1.toFixed(1)} Q160 -20 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" class="schematic-radar-cone"/>
        <path d="${hull}" class="schematic-hull"/>
        ${intBay}${extPylons}${ctrPylon}
        <circle cx="160" cy="40" r="2.5" fill="var(--md-tertiary)"/>
        <text x="16" y="160" fill="var(--md-on-surface-variant)" font-family="JetBrains Mono, monospace" font-size="9">RADAR ${spec.R_0}km / ${coneDeg}deg</text>
        <text x="304" y="160" text-anchor="end" fill="var(--md-on-surface-variant)" font-family="JetBrains Mono, monospace" font-size="9">RCS ${spec.sigma_0}m2</text>
      </svg>`;
  }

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

    return `
      <div class="schematic-box">
        <div class="schematic-svg-wrap">${this.buildSvg(spec, metrics)}</div>
        <div class="schematic-station-btn-row">${intBtn}${extBtn}${ctrBtn}</div>
      </div>`;
  }
}

window.AirframeSchematic = AirframeSchematic;
