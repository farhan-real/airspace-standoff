/* AIRSPACE STANDOFF: Custom Liquid Glass Dropdown Engine */

class CustomDropdown {
  static registry = {};
  static _globalDismissInitialized = false;

  static initGlobalDismiss() {
    if (this._globalDismissInitialized) return;
    this._globalDismissInitialized = true;

    const handleDismiss = (e) => {
      const activeDropdown = e.target.closest('.custom-dropdown');
      CustomDropdown.closeAll(activeDropdown);
    };

    window.addEventListener('pointerdown', handleDismiss, { passive: true, capture: true });
    window.addEventListener('click', handleDismiss, { capture: true });
  }

  static closeAll(exceptWrapper = null) {
    Object.values(this.registry).forEach(instance => {
      if (instance && instance.wrapper !== exceptWrapper && instance.isOpen()) {
        instance.close();
      }
    });
    document.querySelectorAll('.custom-dropdown.open').forEach(dd => {
      if (dd !== exceptWrapper && (!exceptWrapper || !exceptWrapper.contains(dd))) {
        dd.classList.remove('open');
      }
    });
  }

  static setup(containerId, config) {
    this.initGlobalDismiss();

    const container = (typeof containerId === 'string') ? document.getElementById(containerId) : containerId;
    if (!container) return null;

    const id = (typeof containerId === 'string') ? containerId : (container.id || `cdd-${Math.random().toString(36).substr(2, 6)}`);
    const label = config.label || '';
    const options = config.options || [];
    const initialValue = config.value !== undefined ? config.value : (options[0] ? options[0].value : '');
    const onChange = config.onChange || null;

    container.replaceChildren();
    const wrapper = document.createElement('div');
    wrapper.className = 'custom-dropdown';
    wrapper.id = `dropdown-wrap-${id}`;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'custom-dropdown-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const labelHtml = label ? `<span class="cdd-label">${label}:</span>` : '';
    const initialOpt = options.find(o => String(o.value) === String(initialValue)) || options[0] || { text: initialValue };
    const valText = initialOpt.text || initialValue;

    trigger.innerHTML = `
      ${labelHtml}
      <span class="cdd-val">${valText}</span>
      <span class="cdd-arrow"><img src="icons/chevron.svg" width="9" height="9" alt="v" style="pointer-events:none;"></span>
    `;

    const menu = document.createElement('div');
    menu.className = 'custom-dropdown-menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('tabindex', '-1');

    const instance = {
      id: id,
      container: container,
      wrapper: wrapper,
      trigger: trigger,
      menu: menu,
      options: [],
      currentValue: initialValue,
      disabled: false,
      _pendingOptions: null,

      isOpen() {
        return this.wrapper.classList.contains('open');
      },

      updateParentOpenClasses(isOpen) {
        let el = this.wrapper.parentElement;
        while (el && el !== document.body && el !== document.documentElement) {
          if (el.classList.contains('procurement-top-scroll') ||
              el.classList.contains('procurement-header') ||
              el.classList.contains('mode-and-ai-controls') ||
              el.classList.contains('ai-config-group') ||
              el.classList.contains('mission-editor-section') ||
              el.classList.contains('mission-editor-field')) {
            el.classList.toggle('has-open-dropdown', isOpen);
          }
          el = el.parentElement;
        }
      },

      close() {
        if (!this.isOpen()) return;
        this.wrapper.classList.remove('open');
        this.trigger.setAttribute('aria-expanded', 'false');
        this.updateParentOpenClasses(false);
        if (this._pendingOptions) {
          const { newOptions, selectedVal } = this._pendingOptions;
          this._pendingOptions = null;
          this.setOptions(newOptions, selectedVal);
        }
      },

      open() {
        if (this.disabled || this.trigger.disabled) return;
        CustomDropdown.closeAll(this.wrapper);
        this.wrapper.classList.add('open');
        this.trigger.setAttribute('aria-expanded', 'true');
        this.updateParentOpenClasses(true);
        this.positionMenu();
      },

      toggle() {
        if (this.isOpen()) {
          this.close();
        } else {
          this.open();
        }
      },

      positionMenu() {
        this.menu.style.top = '';
        this.menu.style.bottom = '';
        this.menu.style.left = '';
        this.menu.style.right = '';
        this.menu.style.maxHeight = '';

        const rect = this.trigger.getBoundingClientRect();
        const screenW = window.innerWidth || document.documentElement.clientWidth || 360;
        const screenH = window.innerHeight || document.documentElement.clientHeight || 600;
        const menuW = this.menu.offsetWidth || 180;

        if (rect.left + menuW > screenW - 12) {
          this.menu.style.left = 'auto';
          this.menu.style.right = '0';
        } else {
          this.menu.style.left = '0';
          this.menu.style.right = 'auto';
        }

        let scrollParent = this.wrapper.parentElement;
        let boundaryBottom = screenH - 10;
        let boundaryTop = 10;

        while (scrollParent && scrollParent !== document.body && scrollParent !== document.documentElement) {
          const style = window.getComputedStyle(scrollParent);
          if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
            const pRect = scrollParent.getBoundingClientRect();
            boundaryBottom = Math.min(boundaryBottom, pRect.bottom - 8);
            boundaryTop = Math.max(boundaryTop, pRect.top + 8);
            break;
          }
          scrollParent = scrollParent.parentElement;
        }

        const spaceBelow = boundaryBottom - rect.bottom;
        const spaceAbove = rect.top - boundaryTop;
        const menuContentHeight = this.menu.scrollHeight || 200;

        if (spaceBelow < menuContentHeight && spaceAbove > spaceBelow) {
          this.menu.dataset.placement = 'top';
          this.menu.style.top = 'auto';
          this.menu.style.bottom = 'calc(100% + 5px)';
          const maxAllowed = Math.max(120, spaceAbove - 10);
          this.menu.style.maxHeight = `${Math.min(menuContentHeight, maxAllowed)}px`;
        } else {
          this.menu.dataset.placement = 'bottom';
          this.menu.style.top = 'calc(100% + 5px)';
          this.menu.style.bottom = 'auto';
          const maxAllowed = Math.max(120, spaceBelow - 10);
          this.menu.style.maxHeight = `${Math.min(menuContentHeight, maxAllowed)}px`;
        }
      },

      getValue() {
        return this.currentValue;
      },

      setValue(newVal, triggerChange = false) {
        this.currentValue = newVal;
        const opt = this.options.find(o => String(o.value) === String(newVal));
        if (opt) {
          const valSpan = this.trigger.querySelector('.cdd-val');
          if (valSpan && valSpan.textContent !== opt.text) {
            valSpan.textContent = opt.text;
          }

          this.menu.querySelectorAll('.custom-dropdown-opt').forEach(b => {
            const selected = String(b.dataset.val) === String(newVal);
            b.classList.toggle('active', selected);
            b.setAttribute('aria-selected', selected ? 'true' : 'false');
          });

          if (triggerChange && onChange) onChange(newVal);
        }
      },

      setDisabled(isDisabled) {
        this.disabled = Boolean(isDisabled);
        this.trigger.disabled = this.disabled;
        this.wrapper.classList.toggle('disabled', this.disabled);
        if (this.disabled) this.close();
      },

      setOptions(newOptions, selectedVal = null) {
        const nextOpts = newOptions || [];
        const curVal = selectedVal !== null ? selectedVal : this.currentValue;

        const isIdentical = this.options.length === nextOpts.length &&
          nextOpts.every((opt, i) => opt.value === this.options[i].value && opt.text === this.options[i].text);

        if (isIdentical && this.menu.children.length > 0) {
          if (curVal !== this.currentValue) {
            this.setValue(curVal, false);
          }
          return;
        }

        if (this.isOpen()) {
          this._pendingOptions = { newOptions: nextOpts, selectedVal: curVal };
          return;
        }

        this.options = nextOpts;
        this.currentValue = curVal;
        this.menu.replaceChildren();

        const optData = this.options.find(o => String(o.value) === String(curVal)) || this.options[0] || { text: curVal };
        const valSpan = this.trigger.querySelector('.cdd-val');
        if (valSpan) valSpan.textContent = optData.text || curVal;

        this.options.forEach(opt => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('role', 'option');
          const isSelected = String(opt.value) === String(curVal);
          btn.className = `custom-dropdown-opt ${isSelected ? 'active' : ''}`;
          btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
          btn.textContent = opt.text;
          btn.dataset.val = opt.value;
          if (opt.disabled) btn.disabled = true;

          btn.onclick = (e) => {
            e.stopPropagation();
            if (btn.disabled) return;

            this.menu.querySelectorAll('.custom-dropdown-opt').forEach(b => {
              b.classList.remove('active');
              b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            const vSpan = this.trigger.querySelector('.cdd-val');
            if (vSpan) vSpan.textContent = opt.text;

            this.currentValue = opt.value;
            this.close();

            if (typeof AudioSys !== 'undefined') AudioSys.playClick();
            if (onChange) onChange(opt.value);
          };

          this.menu.appendChild(btn);
        });
      }
    };

    trigger.onclick = (e) => {
      e.stopPropagation();
      instance.toggle();
      if (typeof AudioSys !== 'undefined') AudioSys.playClick();
    };

    const getEnabledOptions = () => Array.from(menu.querySelectorAll('.custom-dropdown-opt:not(:disabled)'));

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!instance.isOpen()) instance.open();
        const opts = getEnabledOptions();
        if (!opts.length) return;
        const active = opts.find(b => b.classList.contains('active'));
        const targetOpt = active || (e.key === 'ArrowUp' ? opts[opts.length - 1] : opts[0]);
        targetOpt.focus();
      } else if (e.key === 'Escape' && instance.isOpen()) {
        e.preventDefault();
        e.stopPropagation();
        instance.close();
      }
    });

    menu.addEventListener('keydown', (e) => {
      const opts = getEnabledOptions();
      if (!opts.length) return;
      const idx = opts.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        opts[(idx + 1) % opts.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        opts[(idx - 1 + opts.length) % opts.length].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        opts[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        opts[opts.length - 1].focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        instance.close();
        trigger.focus();
      } else if (e.key === 'Tab') {
        instance.close();
      }
    });

    instance.setOptions(options, initialValue);

    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);
    container.appendChild(wrapper);

    this.registry[id] = instance;
    return instance;
  }

  static get(id) {
    return this.registry[id] || null;
  }
}

window.CustomDropdown = CustomDropdown;