'use strict';

const workbenchComboboxes = new WeakMap();
let comboboxSequence = 0;
const comboboxArrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="icons/sprite.svg#chevron-down"/></svg>';

function enhanceCombobox(source) {
  if (workbenchComboboxes.has(source) || source.multiple) return;
  const isSelect = source.tagName === 'SELECT';
  const datalist = isSelect ? null : source.list;
  if (!isSelect && !datalist) return;
  const label = source.getAttribute('aria-label') || source.labels?.[0]?.firstChild?.textContent.trim() || '选择选项';
  const id = 'combo-options-' + ++comboboxSequence;
  const wrapper = document.createElement('div');
  wrapper.className = 'ui-combobox';
  source.before(wrapper);
  wrapper.append(source);
  const input = isSelect ? document.createElement('input') : source;
  if (isSelect) {
    source.hidden = true;
    source.style.display = 'none';
    input.placeholder = '请选择';
    wrapper.append(input);
  } else {
    source.removeAttribute('list');
  }
  input.classList.add('ui-combobox-input');
  input.setAttribute('aria-label', label);
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', id);
  input.autocomplete = 'off';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.tabIndex = -1;
  toggle.className = 'ui-combobox-toggle';
  toggle.setAttribute('aria-label', '展开' + label);
  toggle.innerHTML = comboboxArrow;
  const popup = document.createElement('div');
  popup.id = id;
  popup.className = 'ui-combobox-popup';
  popup.popover = 'manual';
  popup.setAttribute('role', 'listbox');
  popup.setAttribute('aria-label', label);
  wrapper.append(toggle, popup);

  let options = [];
  let active = -1;
  let opened = false;
  let committing = false;
  const sync = () => {
    if (!isSelect) return;
    input.value = source.selectedOptions[0]?.textContent || '';
    input.disabled = source.disabled;
    toggle.disabled = source.disabled;
  };
  const position = () => {
    const bounds = wrapper.getBoundingClientRect();
    const below = window.innerHeight - bounds.bottom;
    const above = bounds.top;
    const flip = below < 160 && above > below;
    popup.style.width = bounds.width + 'px';
    popup.style.left = bounds.left + 'px';
    popup.style.maxHeight = Math.max(56, Math.min(240, (flip ? above : below) - 12)) + 'px';
    popup.style.top = flip ? 'auto' : (bounds.bottom + 4) + 'px';
    popup.style.bottom = flip ? (window.innerHeight - bounds.top + 4) + 'px' : 'auto';
  };
  const highlight = index => {
    active = index;
    [...popup.children].forEach((row, rowIndex) => row.toggleAttribute('data-active', rowIndex === active));
    const row = active >= 0 ? popup.children[active] : null;
    if (row) {
      input.setAttribute('aria-activedescendant', row.id);
      row.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  };
  const close = () => {
    if (!opened) return;
    opened = false;
    if (popup.matches(':popover-open')) popup.hidePopover();
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    sync();
  };
  const choose = option => {
    source.value = option.value;
    close();
    committing = true;
    source.dispatchEvent(new Event(isSelect ? 'change' : 'input', { bubbles: true }));
    committing = false;
  };
  const show = (query = '', focusFirst = false) => {
    if (input.disabled) return;
    options = [...(isSelect ? source.options : datalist.options)].filter(option =>
      !option.disabled && (option.label || option.value).toLowerCase().includes(query.trim().toLowerCase()));
    popup.replaceChildren();
    for (const [index, option] of options.entries()) {
      const row = document.createElement('div');
      row.id = id + '-' + index;
      row.className = 'ui-combobox-option';
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(source.value === option.value));
      row.textContent = option.label || option.value;
      row.addEventListener('pointerdown', event => event.preventDefault());
      row.onclick = () => choose(option);
      popup.append(row);
    }
    if (!options.length) {
      const empty = document.createElement('div');
      empty.className = 'ui-combobox-empty';
      empty.textContent = '没有匹配的选项';
      popup.append(empty);
    }
    if (!opened) popup.showPopover();
    opened = true;
    input.setAttribute('aria-expanded', 'true');
    position();
    highlight(focusFirst && options.length ? 0 : -1);
  };
  input.addEventListener('input', event => {
    if (!committing && !event.isComposing) show(input.value, true);
  });
  input.addEventListener('click', () => {
    if (opened) return;
    show(isSelect ? '' : input.value);
    if (isSelect) input.select();
  });
  input.addEventListener('blur', close);
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && opened) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!opened) show(isSelect ? '' : input.value);
      if (!options.length) return;
      const index = active < 0 ? (event.key === 'ArrowUp' ? options.length - 1 : 0)
        : (active + (event.key === 'ArrowUp' ? -1 : 1) + options.length) % options.length;
      highlight(index);
    } else if (event.key === 'Enter' && opened && active >= 0) {
      event.preventDefault();
      choose(options[active]);
    }
  });
  toggle.addEventListener('pointerdown', event => event.preventDefault());
  toggle.onclick = () => {
    if (opened) { close(); return; }
    input.focus();
    show();
    if (isSelect) input.select();
  };
  if (isSelect) source.addEventListener('change', sync);
  workbenchComboboxes.set(source, { input, sync });
  sync();
}

function enhanceComboboxes() {
  document.querySelectorAll('select, input[list]').forEach(enhanceCombobox);
}

new MutationObserver(records => {
  if (records.some(record => [...record.addedNodes].some(node =>
    node.nodeType === Node.ELEMENT_NODE && (node.matches('select, input[list]') || node.querySelector('select, input[list]'))))) enhanceComboboxes();
}).observe(document.body, { childList: true, subtree: true });
enhanceComboboxes();
