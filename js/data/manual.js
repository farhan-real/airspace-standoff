/**
 * js/data/manual.js - Master Flight Manual Orchestrator.
 */

const requiredManualModules = [
  ['MANUAL_MILITARY_BASICS', window.MANUAL_MILITARY_BASICS],
  ['MANUAL_BASICS', window.MANUAL_BASICS],
  ['MANUAL_SENSORS', window.MANUAL_SENSORS],
  ['MANUAL_COMBAT', window.MANUAL_COMBAT],
  ['MANUAL_SYSTEMS', window.MANUAL_SYSTEMS],
  ['MANUAL_DOCTRINES', window.MANUAL_DOCTRINES],
  ['MANUAL_THEATER', window.MANUAL_THEATER],
  ['MANUAL_ATTACK', window.MANUAL_ATTACK],
  ['MANUAL_GROUND', window.MANUAL_GROUND],
  ['MANUAL_GROUND_TACTICS', window.MANUAL_GROUND_TACTICS],
  ['MANUAL_OPERATIONS', window.MANUAL_OPERATIONS],
  ['MANUAL_CONTROLS', window.MANUAL_CONTROLS]
];

for (const [name, moduleData] of requiredManualModules) {
  if (!moduleData || !Array.isArray(moduleData)) {
    throw new Error(`Flight manual module "${name}" is missing or failed to load.`);
  }
}

window.FLIGHT_MANUAL = [
  ...window.MANUAL_MILITARY_BASICS,
  ...window.MANUAL_BASICS,
  ...window.MANUAL_SENSORS,
  ...window.MANUAL_COMBAT,
  ...window.MANUAL_SYSTEMS,
  ...window.MANUAL_DOCTRINES,
  ...window.MANUAL_THEATER,
  ...window.MANUAL_ATTACK,
  ...window.MANUAL_GROUND,
  ...window.MANUAL_GROUND_TACTICS,
  ...window.MANUAL_OPERATIONS,
  ...window.MANUAL_CONTROLS
];

window.initFlightManual = function() {
  const chapters = [
    { id: 'ch0_military_basics', label: '00: MILITARY BASICS & GLOSSARY' },
    { id: 'ch1_quickstart', label: '01: BASICS & FLIGHT LEAD' },
    { id: 'ch2_kinematics', label: '02: KINEMATICS & POWER' },
    { id: 'ch3_stress_coffin', label: '03: G-STRESS & COFFIN' },
    { id: 'ch4_radar_physics', label: '04: RADAR & STEALTH RCS' },
    { id: 'ch5_classification_uplink', label: '05: SENSORS & UPLINK' },
    { id: 'ch6_weapons_salvos', label: '06: MISSILES & SALVOS' },
    { id: 'ch7_defense_ew', label: '07: DEFENSES & EW' },
    { id: 'ch8_pods_systems', label: '08: PODS & SYSTEMS' },
    { id: 'ch9_doctrines', label: '09: AIR & ATTACK DOCTRINES' },
    { id: 'ch10_aces_difficulties', label: '10: ACES & AIR TIERS' },
    { id: 'ch11_ground_objectives', label: '11: GROUND ARMOR & ORDNANCE' },
    { id: 'ch12_ground_iads', label: '12: RUNWAYS & IADS UNITS' },
    { id: 'ch13_ground_tactics', label: '13: SEAD & GROUND TACTICS' },
    { id: 'ch14_mission_editor', label: '14: MISSION EDITOR' },
    { id: 'ch15_inspection', label: '15: INSPECTION MODE' },
    { id: 'ch16_debrief_replay', label: '16: DEBRIEF & REPLAY' },
    { id: 'ref_controls', label: 'CONTROLS & KEYBINDS', isSpecial: true }
  ];

  let currentMatches = [];
  let currentMatchIndex = 0;
  let lastQuery = null;

  const ensureModal = () => {
    if (document.getElementById('glossary-modal')) return;
    if (window.ModalPanelsTemplates && typeof window.ModalPanelsTemplates.ensure === 'function') {
      window.ModalPanelsTemplates.ensure('glossary-modal');
    }
    bindModalElements();
  };

  const scrollToTarget = (targetEl) => {
    const c = document.getElementById('glossary-modal-content');
    if (!targetEl || !c) return;
    const cRect = c.getBoundingClientRect();
    const tRect = targetEl.getBoundingClientRect();
    const topOffset = tRect.top - cRect.top + c.scrollTop - 10;
    c.scrollTo({ top: Math.max(0, topOffset), behavior: 'smooth' });
  };

  const syncActiveNavLink = (activeId) => {
    const nav = document.getElementById('manual-quick-nav-bar');
    if (!nav) return;
    nav.querySelectorAll('.manual-nav-btn').forEach(link => {
      const targetId = link.getAttribute('data-target');
      const isActive = Boolean(activeId && targetId === activeId);
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  let tocObserver = null;
  const setupTocScrollspy = () => {
    const contentEl = document.getElementById('glossary-modal-content');
    const nav = document.getElementById('manual-quick-nav-bar');
    if (!contentEl || !nav) return;

    const supportsScrollTargetGroup = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('scroll-target-group: auto');
    if (supportsScrollTargetGroup) {
      if (!contentEl._scrollspyAriaBound) {
        contentEl._scrollspyAriaBound = true;
        const syncNativeTargetCurrent = () => {
          const currentLink = nav.querySelector('.manual-nav-btn:target-current');
          if (currentLink) {
            syncActiveNavLink(currentLink.getAttribute('data-target'));
          }
        };
        contentEl.addEventListener('scrollend', syncNativeTargetCurrent, { passive: true });
      }
      const firstEntry = contentEl.querySelector('.glossary-entry');
      const currentLink = nav.querySelector('.manual-nav-btn:target-current');
      if (currentLink) syncActiveNavLink(currentLink.getAttribute('data-target'));
      else if (firstEntry) syncActiveNavLink(firstEntry.id);
      return;
    }

    if (tocObserver) {
      tocObserver.disconnect();
      tocObserver = null;
    }
    const entries = contentEl.querySelectorAll('.glossary-entry');
    if (!entries.length || typeof IntersectionObserver === 'undefined') return;
    tocObserver = new IntersectionObserver((obsEntries) => {
      for (const entry of obsEntries) {
        if (entry.isIntersecting && entry.target && entry.target.id) {
          syncActiveNavLink(entry.target.id);
        }
      }
    }, { root: contentEl, rootMargin: '-15% 0px -75% 0px', threshold: 0 });
    entries.forEach(entry => tocObserver.observe(entry));
    syncActiveNavLink(entries[0].id);
  };

  const renderNavButtons = (matchingChapterIds = null) => {
    const nav = document.getElementById('manual-quick-nav-bar');
    if (!nav) return;
    nav.innerHTML = chapters.map(ch => {
      const isMatch = matchingChapterIds ? matchingChapterIds.has(ch.id) : true;
      const matchClass = matchingChapterIds ? (isMatch ? 'has-match' : 'no-match') : '';
      return `<a href="#${ch.id}" class="manual-nav-btn ${ch.isSpecial ? 'special' : ''} ${matchClass}" data-target="${ch.id}">${ch.label}</a>`;
    }).join('');

    nav.querySelectorAll('.manual-nav-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const targetId = btn.getAttribute('data-target');
        const el = document.getElementById(targetId);
        if (el) {
          scrollToTarget(el);
          syncActiveNavLink(targetId);
          if (typeof btn.scrollIntoView === 'function') {
            btn.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
          }
        }
      };
    });
  };

  const jumpToMatch = (index) => {
    if (!currentMatches.length) return;
    currentMatches.forEach(m => m.classList.remove('current'));
    currentMatchIndex = ((index % currentMatches.length) + currentMatches.length) % currentMatches.length;
    const targetMatch = currentMatches[currentMatchIndex];
    if (targetMatch) {
      targetMatch.classList.add('current');
      scrollToTarget(targetMatch);
    }
    const cnt = document.getElementById('manual-search-count');
    if (cnt) cnt.textContent = `${currentMatchIndex + 1} of ${currentMatches.length}`;
  };

  const highlightMatches = (query, shouldScroll = false) => {
    const c = document.getElementById('glossary-modal-content');
    const act = document.getElementById('manual-search-actions');
    const cnt = document.getElementById('manual-search-count');
    currentMatches = [];
    currentMatchIndex = 0;
    if (!query || query.length < 2 || !c) return;

    const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, null, false);
    const textNodes = [];
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentNode;
      if (parent && (parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE' || parent.classList.contains('manual-search-hl'))) continue;
      textNodes.push(walker.currentNode);
    }

    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');

    for (let i = 0; i < textNodes.length; i++) {
      const node = textNodes[i];
      const text = node.nodeValue;
      if (regex.test(text)) {
        const span = document.createElement('span');
        span.innerHTML = text.replace(regex, '<mark class="manual-search-hl">$1</mark>');
        span.querySelectorAll('mark.manual-search-hl').forEach(m => currentMatches.push(m));
        if (node.parentNode) node.parentNode.replaceChild(span, node);
      }
    }

    if (currentMatches.length > 0) {
      if (act) act.classList.add('active');
      if (shouldScroll) jumpToMatch(0);
      else {
        currentMatches[0].classList.add('current');
        if (cnt) cnt.textContent = `1 of ${currentMatches.length}`;
      }
    } else if (act) {
      act.classList.add('active');
      if (cnt) cnt.textContent = '0 matches';
    }
  };

  const renderChapters = (filterQuery = '', shouldScrollToMatch = false) => {
    ensureModal();
    const c = document.getElementById('glossary-modal-content');
    const act = document.getElementById('manual-search-actions');
    const cnt = document.getElementById('manual-search-count');
    if (!c) return;
    const q = filterQuery.trim().toLowerCase();
    if (lastQuery === q && c.children.length > 0) return;
    lastQuery = q;

    const sourceData = window.FLIGHT_MANUAL;
    const matchingIds = new Set();
    const filtered = sourceData.filter(ch => {
      const descContent = typeof ch.getDesc === 'function' ? ch.getDesc() : ch.desc;
      if (!q) return true;
      const haystack = (ch.title + ' ' + descContent).replace(/<[^>]*>/g, '').toLowerCase();
      const isMatch = haystack.includes(q);
      if (isMatch) matchingIds.add(ch.id);
      return isMatch;
    });

    if (filtered.length === 0) {
      renderNavButtons(matchingIds);
      if (act) act.classList.add('active');
      if (cnt) cnt.textContent = '0 matches';
      c.innerHTML = `
        <div style="text-align:center;padding:40px;color:#9aa0ad;font-family:var(--font-mono);font-size:0.80rem;">
          <b style="color:var(--theme-accent);">NO PROCEDURES MATCH "${filterQuery.toUpperCase()}"</b>
          <p style="margin-top:6px;font-size:0.72rem;">Try "EMCON", "Clutter", "Doctrine", "Pods", "Runways", "Tunguska", "Targeting Pod", or "Controls".</p>
        </div>`;
      return;
    }

    renderNavButtons(q ? matchingIds : null);

    c.innerHTML = filtered.map(ch => {
      const descContent = typeof ch.getDesc === 'function' ? ch.getDesc() : ch.desc;
      const badgeHtml = ch.isSpecial
        ? '<span class="manual-ref-badge"><img src="icons/settings.svg" width="10" height="10" alt="Ref" class="manual-inline-ico"> FLIGHT SYSTEMS REFERENCE</span>'
        : '<span class="manual-classified-badge">CLASSIFIED</span>';

      const secMatch = /^(SECTION\s+\d+):\s*(.+)$/i.exec(ch.title || '');
      const titleHtml = secMatch
        ? `<div class="ge-title-main"><span class="ge-sec-pill">${secMatch[1]}</span><span class="ge-title-text">${secMatch[2]}</span></div>`
        : `<div class="ge-title-main"><span class="ge-title-text">${ch.title}</span></div>`;
      return `
        <div class="glossary-entry" id="${ch.id}" tabindex="-1">
          <div class="ge-title">
            ${titleHtml}
            ${badgeHtml}
          </div>
          <div class="ge-content">${descContent}</div>
        </div>`;
    }).join('');

    setupTocScrollspy();

    if (q.length >= 2) highlightMatches(q, shouldScrollToMatch);
    else {
      if (act) act.classList.remove('active');
      if (cnt) cnt.textContent = '';
      currentMatches = [];
    }
  };

  const bindModalElements = () => {
    const closeBtn = document.getElementById('btn-close-glossary');
    const mEl = document.getElementById('glossary-modal');
    const searchInput = document.getElementById('manual-search-filter');
    const prevBtn = document.getElementById('btn-manual-search-prev');
    const nextBtn = document.getElementById('btn-manual-search-next');
    const clearBtn = document.getElementById('btn-manual-search-clear');
    const navPrevBtn = document.getElementById('btn-manual-nav-prev');
    const navNextBtn = document.getElementById('btn-manual-nav-next');

    if (closeBtn) closeBtn.onclick = closeModal;
    if (mEl) mEl.onclick = (e) => { if (e.target === mEl) closeModal(e); };

    if (searchInput) {
      let debounceTimer = null;
      searchInput.oninput = (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => renderChapters(e.target.value || '', false), 150);
      };
      searchInput.onkeydown = (e) => {
        if (e.key === 'Enter') {
          if (e.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          if (e.shiftKey) jumpToMatch(currentMatchIndex - 1);
          else jumpToMatch(currentMatchIndex + 1);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          searchInput.value = '';
          renderChapters('', false);
        }
      };
    }

    if (prevBtn) prevBtn.onclick = () => jumpToMatch(currentMatchIndex - 1);
    if (nextBtn) nextBtn.onclick = () => jumpToMatch(currentMatchIndex + 1);
    if (clearBtn) {
      clearBtn.onclick = () => {
        if (searchInput) { searchInput.value = ''; renderChapters('', false); searchInput.focus(); }
      };
    }
    if (navPrevBtn) {
      const nav = document.getElementById('manual-quick-nav-bar');
      if (nav) navPrevBtn.onclick = () => nav.scrollBy({ left: -180, behavior: 'smooth' });
    }
    if (navNextBtn) {
      const nav = document.getElementById('manual-quick-nav-bar');
      if (nav) navNextBtn.onclick = () => nav.scrollBy({ left: 180, behavior: 'smooth' });
    }
  };

  const openModal = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const router = window.Game && window.Game.procurement && window.Game.procurement.router;
    if (router && document.getElementById('screen-manual')) {
      router.openFromAnywhere('manual');
      return;
    }
    ensureModal();
    const m = document.getElementById('glossary-modal');
    const c = document.getElementById('glossary-modal-content');
    const sInput = document.getElementById('manual-search-filter');
    if (!c || c.children.length === 0) renderChapters((sInput && sInput.value) || '', false);
    if (m) m.classList.add('active');
    if (window.Game && window.Game.controls) window.Game.controls.autoPauseOnDialogOpen();
  };

  let screenBound = false;
  const openInScreen = () => {
    if (!screenBound) {
      screenBound = true;
      bindModalElements();
    }
    const c = document.getElementById('glossary-modal-content');
    const sInput = document.getElementById('manual-search-filter');
    if (!c || c.children.length === 0) renderChapters((sInput && sInput.value) || '', false);
  };

  const closeModal = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const router = window.Game && window.Game.procurement && window.Game.procurement.router;
    if (router && router.current === 'manual') {
      router.back('home');
      return;
    }
    const m = document.getElementById('glossary-modal');
    if (m) m.classList.remove('active');
    if (window.Game && window.Game.controls) window.Game.controls.autoUnpauseOnDialogClose();
  };

  window.openFlightManual = openModal;
  window.openFlightManualInScreen = openInScreen;
  window.closeFlightManual = closeModal;

  const openHangarBtn = document.getElementById('btn-open-glossary');
  const openHudBtn = document.getElementById('btn-hud-glossary');
  if (openHangarBtn) openHangarBtn.onclick = openModal;
  if (openHudBtn) openHudBtn.onclick = openModal;
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.initFlightManual);
else window.initFlightManual();
