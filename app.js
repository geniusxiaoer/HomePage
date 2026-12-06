(() => {
  'use strict';
  const C = HomeCore, KEY = 'myhomepage.config.v1', $ = s => document.querySelector(s);
  const paths = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon: '<path d="M20.8 13.2A9 9 0 0 1 10.8 3.1 9 9 0 1 0 20.8 13.2Z"/>',
    settings: '<path d="m9 3-1 3-3 1v4l-2 1 2 2v3l3 1 1 3h5l1-3 3-1v-3l2-2-2-1V7l-3-1-1-3Z"/><circle cx="11.5" cy="12" r="3"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    edit: '<path d="m14 5 5 5M4 20l5-1L20 8a2 2 0 0 0-5-5L4 14Z"/>',
    folderPlus: '<path d="M3 7V5h6l2 2h10v13H3Z M12 11v6m-3-3h6"/>',
    folder: '<path d="M3 7V5h6l2 2h10v13H3Z"/>',
    sparkles: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5ZM20 2v4m-2-2h4"/>',
    book: '<path d="M12 6C9 4 5 4 3 5v15c3-1 6-1 9 1 3-2 6-2 9-1V5c-2-1-6-1-9 1Zm0 0v15"/>',
    code: '<path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18"/>',
    headphones: '<path d="M4 14v-3a8 8 0 0 1 16 0v3M4 12H2v8h5v-8Zm16 0h2v8h-5v-8Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', close: '<path d="m6 6 12 12M6 18 18 6"/>',
    monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>', upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
    grip: '<path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" stroke-width="3"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.folder}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  let state = C.defaults(), loadError = '', storageBlocked = false, lastSaved = null;
  try { const saved = localStorage.getItem(KEY); lastSaved = saved; if (saved) state = C.validate(JSON.parse(saved)); }
  catch { storageBlocked = true; loadError = '无法读取已保存配置；本次暂用默认内容。可导入备份恢复，原数据不会被覆盖。'; }
  let editing = false, editor = null, toastTimer;
  function toast(message) { $('#toast').textContent = message; $('#toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 4500); }
  function commit(next, recover = false) {
    try {
      next = C.validate(next);
      if (storageBlocked && !recover) throw new Error('存储尚未恢复，请先导出备份，再通过导入恢复。');
      if (!recover && localStorage.getItem(KEY) !== lastSaved) throw new Error('其他标签页更新了配置，请刷新后重试，避免覆盖新内容。');
      const serialized = JSON.stringify(next);
      localStorage.setItem(KEY, serialized); lastSaved = serialized;
    } catch (error) { toast(error.name === 'QuotaExceededError' ? '浏览器存储空间不足，未保存。请换用较小背景图片。' : '未保存：' + error.message); return false; }
    state = next; storageBlocked = false; render(); return true;
  }
  const copy = () => JSON.parse(JSON.stringify(state));
  function applySettings() {
    const s = state.settings;
    const dark = s.theme === 'dark' || (s.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('#theme-toggle').innerHTML = icon(dark ? 'sun' : 'moon');
    $('#theme-toggle').setAttribute('aria-label', dark ? '切换浅色模式' : '切换深色模式');
    $('#theme-toggle').title = dark ? '切换浅色模式' : '切换深色模式';
    $('#engine').value = s.engine; $('#engine-mark').textContent = { google: 'G', baidu: '百', bing: 'b' }[s.engine];
    $('#engine-mark').style.color = { google: '#4285f4', baidu: '#4169e1', bing: '#248c9a' }[s.engine];
    const wall = $('.wallpaper'); wall.className = 'wallpaper'; wall.style.backgroundImage = '';
    if (s.background === 'custom') wall.style.backgroundImage = `url("${s.backgroundImage}")`;
    else if (s.background !== 'plain') wall.classList.add(s.background);
    document.body.classList.toggle('has-background', s.background !== 'plain');
    document.querySelectorAll('[data-theme]').forEach(b => { if (b.tagName === 'BUTTON') { b.classList.toggle('selected', b.dataset.theme === s.theme); b.setAttribute('aria-pressed', b.dataset.theme === s.theme); } });
    document.querySelectorAll('[data-background]').forEach(b => { b.classList.toggle('selected', b.dataset.background === s.background); b.setAttribute('aria-pressed', b.dataset.background === s.background); });
    $('#new-tab').checked = s.newTab; $('#remove-background').hidden = !s.backgroundImage;
  }
  function dragHandle(kind, id) { const b = el('button', 'drag-handle'); b.innerHTML = icon('grip'); b.setAttribute('aria-label', '拖动排序，或按 Alt 加方向键'); b.dataset.dragKind = kind; b.dataset.dragId = id; b.title = '拖动排序 · Alt + 方向键'; return b; }
  function render() {
    applySettings();
    $('#site-count').textContent = state.sites.length + ' 个常用网站';
    $('#sites').replaceChildren();
    state.sites.forEach(site => {
      const card = el('article', 'site-card'); card.dataset.siteId = site.id;
      const a = el('a', 'site-link'); a.href = site.url; a.title = site.name + '\n' + site.url;
      if (state.settings.newTab) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      const wrap = el('span', 'site-icon'); wrap.append(el('span', 'initial', site.name[0].toUpperCase()));
      const img = el('img'); img.alt = ''; img.referrerPolicy = 'no-referrer'; img.loading = 'lazy';
      img.onload = () => wrap.classList.add('loaded');
      img.onerror = () => { wrap.classList.remove('loaded'); img.remove(); };
      img.src = 'https://icons.duckduckgo.com/ip3/' + new URL(site.url).hostname + '.ico';
      wrap.append(img); const text = el('span', 'site-text'); text.append(el('span', 'site-name', site.name), el('span', 'site-description', site.description || new URL(site.url).hostname)); a.append(wrap, text);
      const b = el('button', 'icon-button card-edit'); b.innerHTML = icon('edit'); b.setAttribute('aria-label', '编辑 ' + site.name); b.onclick = () => openSite(site);
      card.append(a, b); if (editing) card.append(dragHandle('site', site.id)); $('#sites').append(card);
    });
    const add = el('button', 'add-card'); add.innerHTML = icon('plus'); add.append(el('span', '', '添加网站')); add.onclick = () => openSite(); $('#sites').append(add);
    document.body.classList.toggle('editing', editing); $('#edit-toggle').setAttribute('aria-pressed', editing); $('#edit-toggle span:last-child').textContent = editing ? '完成' : '编辑'; $('#edit-hint').hidden = false;
  }
  function setting(key, value) { const next = copy(); next.settings[key] = value; return commit(next); }
  function updateClock() { const now = new Date(); $('#clock').textContent = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }); $('#date').textContent = now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }); const h = now.getHours(); $('#greeting').textContent = h < 6 ? '夜深了，别忘了好好休息' : h < 12 ? '早上好，开启充满可能的一天' : h < 18 ? '下午好，今天想探索什么？' : '晚上好，留一点时间给自己'; }
  function field(label, name, value, max, required = true) { const wrap = el('label', 'form-field'); wrap.append(el('span', '', label)); const input = el('input'); input.name = name; input.value = value || ''; input.required = required; input.maxLength = max; wrap.append(input); return wrap; }
  function openSite(site) {
    editor = { id: site?.id }; $('#editor-title').textContent = site ? '编辑网站' : '添加网站';
    const fields = $('#editor-fields'); fields.replaceChildren(field('网站名称', 'name', site?.name, 40), field('网址', 'url', site?.url, 2048), field('一句话描述（选填）', 'description', site?.description, 80, false));
    fields.querySelector('[name=url]').placeholder = 'https://example.com'; fields.querySelector('[name=url]').inputMode = 'url';
    showEditor(!!site);
  }
  function showEditor(deletable) { $('#editor-error').textContent = ''; $('#delete-item').hidden = !deletable; $('#editor-dialog').showModal(); }
  function confirmAction(title, message, label = '确认') { return new Promise(resolve => { const d = $('#confirm-dialog'); $('#confirm-title').textContent = title; $('#confirm-message').textContent = message; $('#confirm-ok').textContent = label; const done = result => { d.close(); d.oncancel = null; resolve(result); }; $('#confirm-ok').onclick = () => done(true); $('#confirm-cancel').onclick = () => done(false); d.oncancel = e => { e.preventDefault(); done(false); }; d.showModal(); }); }
  $('#editor-form').onsubmit = event => {
    event.preventDefault(); const data = new FormData(event.currentTarget), next = copy();
    try {
      const name = data.get('name').trim(); if (!name) throw new Error('名称不能为空。');
      const updated = { id: editor.id || C.uid(), name, url: C.normalizeUrl(data.get('url')), description: data.get('description').trim() };
      if (editor.id) next.sites[next.sites.findIndex(site => site.id === editor.id)] = updated;
      else next.sites.push(updated);
      if (commit(next)) { $('#editor-dialog').close(); toast('已保存'); }
    } catch (error) { $('#editor-error').textContent = error.message; }
  };
  $('#delete-item').onclick = async () => {
    const next = copy();
    if (!await confirmAction('删除网站？', '此操作无法撤销，你也可以随时重新添加。', '删除网站')) return;
    next.sites = next.sites.filter(site => site.id !== editor.id);
    if (commit(next)) { $('#editor-dialog').close(); toast('已删除'); }
  };
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
  const openSettings = () => $('#settings-dialog').showModal();
  $('#settings-open').onclick = openSettings; $('#footer-settings').onclick = openSettings;
  $('#theme-toggle').onclick = () => setting('theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  document.querySelectorAll('button[data-theme]').forEach(b => b.onclick = () => setting('theme', b.dataset.theme));
  document.querySelectorAll('[data-background]').forEach(b => b.onclick = () => setting('background', b.dataset.background));
  $('#new-tab').onchange = e => { if (!setting('newTab', e.target.checked)) e.target.checked = state.settings.newTab; };
  $('#engine').onchange = e => { if (!setting('engine', e.target.value)) e.target.value = state.settings.engine; };
  $('#edit-toggle').onclick = () => { editing = !editing; render(); };
  $('#site-add').onclick = () => openSite();
  $('#search-form').onsubmit = e => { e.preventDefault(); const query = $('#search-input').value.trim(); if (!query) { $('#search-input').focus(); return; } const url = C.engines[state.settings.engine] + encodeURIComponent(query); if (state.settings.newTab) { const link = el('a'); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; document.body.append(link); link.click(); link.remove(); } else location.assign(url); };
  document.addEventListener('keydown', e => { if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); $('#search-input').focus(); } });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applySettings);
  $('#export-config').onclick = () => { const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = el('a'); a.href = url; a.download = 'MyHomepage-' + new Date().toLocaleDateString('sv-SE') + '.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000); toast('配置已导出，请保管好备份'); };
  $('#import-file').onchange = async e => { const file = e.target.files[0]; e.target.value = ''; if (!file) return; try { if (file.size > 5 * 1024 * 1024) throw new Error('配置文件超过 5 MB。'); const next = C.validate(JSON.parse(await file.text())); if (await confirmAction('导入配置？', `将用 ${next.sites.length} 个网站替换当前配置和外观。建议先导出当前配置。`, '导入并替换')) { if (commit(next, true)) toast('配置已导入'); } } catch (error) { toast('导入失败：' + (error instanceof SyntaxError ? 'JSON 格式不正确。' : error.message)); } };
  $('#background-file').onchange = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) { toast('请选择不超过 10 MB 的 JPG、PNG 或 WebP 图片'); return; }
    const url = URL.createObjectURL(file);
    try { const image = new Image(); image.src = url; await image.decode(); const scale = Math.min(1, 1920 / image.width, 1080 / image.height); const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale)); canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); const next = copy(); next.settings.background = 'custom'; next.settings.backgroundImage = canvas.toDataURL('image/jpeg', .8); if (commit(next)) toast('背景已更新'); } catch { toast('无法读取这张图片，请尝试其他图片'); } finally { URL.revokeObjectURL(url); }
  };
  $('#remove-background').onclick = () => { const next = copy(); next.settings.backgroundImage = ''; next.settings.background = 'plain'; commit(next); };
  // Pointer Events cover mouse, pen and touch; handles leave normal scrolling intact.
  let drag = null, suppressClickUntil = 0;
  document.addEventListener('dragstart', e => { if (e.target.closest('.site-card')) e.preventDefault(); });
  document.addEventListener('click', e => { if (Date.now() < suppressClickUntil && e.target.closest('.site-card')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('pointerdown', e => {
    const card = e.target.closest('.site-card'), handle = e.target.closest('.drag-handle');
    if (!card || e.button !== 0 || drag || (e.target.closest('button') && !handle) || (e.pointerType === 'touch' && !editing)) return;
    if (handle) e.preventDefault();
    drag = { handle: card, id: card.dataset.siteId, x: e.clientX, y: e.clientY, pointerId: e.pointerId, moved: false };
  });
  document.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    e.preventDefault();
    if (!drag.moved) { drag.moved = true; drag.handle.setPointerCapture(e.pointerId); drag.source = drag.handle; drag.source.classList.add('drag-source'); drag.ghost = el('div', 'drag-ghost', state.sites.find(s => s.id === drag.id).name); document.body.append(drag.ghost); }
    drag.ghost.style.left = e.clientX + 14 + 'px'; drag.ghost.style.top = e.clientY + 14 + 'px';
    document.querySelectorAll('.drop-target').forEach(n => n.classList.remove('drop-target'));
    drag.target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-site-id]');
    if (drag.target && drag.target !== drag.source) drag.target.classList.add('drop-target');
    if (e.clientY > innerHeight - 55) window.scrollBy(0, 12); else if (e.clientY < 55) window.scrollBy(0, -12);
  }, { passive: false });
  function endDrag(cancel = false) {
    if (!drag) return; const d = drag; drag = null; d.ghost?.remove(); d.source?.classList.remove('drag-source'); document.querySelectorAll('.drop-target').forEach(n => n.classList.remove('drop-target'));
    if (d.moved) suppressClickUntil = Date.now() + 400;
    if (cancel || !d.moved || !d.target) return;
    const next = copy(); const changed = C.swap(next.sites, d.id, d.target.dataset.siteId);
    if (changed && commit(next)) toast('已交换位置');
  }
  document.addEventListener('pointerup', () => endDrag()); document.addEventListener('pointercancel', () => endDrag(true));
  window.addEventListener('blur', () => endDrag(true));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') endDrag(true);
    const h = e.target.closest('.drag-handle'); if (!h || !e.altKey || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault(); const next = copy(); const list = next.sites; const index = list.findIndex(x => x.id === h.dataset.dragId), to = index + (['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1);
    if (to < 0 || to >= list.length) return; C.reorder(list, list[index].id, list[to].id); const id = h.dataset.dragId; if (commit(next)) { document.querySelector(`[data-drag-id="${id}"]`)?.focus(); toast('排列已保存'); }
  });
  // Keep multiple open home tabs in sync without overwriting an in-progress edit.
  window.addEventListener('storage', e => { if (e.key === KEY && e.newValue) { if (document.querySelector('dialog[open]') || drag) { toast('其他标签页更新了配置，请刷新后继续编辑'); return; } try { state = C.validate(JSON.parse(e.newValue)); lastSaved = e.newValue; render(); } catch { toast('其他标签页的配置无效，保留当前内容'); } } });
  updateClock(); setInterval(updateClock, 1000); render(); if (loadError) toast(loadError);
})();
