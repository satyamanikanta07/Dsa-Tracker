(() => {
  const KEY = 'dsa-tracker-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DN = { E: 'Easy', M: 'Medium', H: 'Hard' };
  const ico = (p, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    chev: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    mark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    note: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8M10 9H8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    up: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  };

  /* ---------- State ---------- */
  const def = () => ({ done: {}, notes: {}, rev: {}, act: {}, goal: 3, theme: null });
  let S;
  try { S = Object.assign(def(), JSON.parse(localStorage.getItem(KEY))); } catch { S = def(); }
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch { toast('Could not save: browser storage is unavailable'); }
  };

  const P = new Map(); // unique problems by LeetCode slug
  DSA.forEach(t => t.g.forEach(g => g.i.forEach(p => P.has(p.id) || P.set(p.id, p))));

  const pad = n => String(n).padStart(2, '0');
  const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayNum = k => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };

  function setDone(id, v) {
    if (v && !S.done[id]) { const k = dkey(); S.done[id] = k; S.act[k] = (S.act[k] || 0) + 1; }
    else if (!v && S.done[id]) {
      const k = S.done[id]; delete S.done[id];
      S.act[k] = (S.act[k] || 1) - 1; if (!S.act[k]) delete S.act[k];
    }
    save(); sync();
  }

  function streaks() {
    const days = Object.keys(S.act).filter(k => S.act[k] > 0).sort();
    let longest = 0, run = 0, prev = null;
    for (const k of days) {
      const n = dayNum(k);
      run = prev !== null && n - prev === 1 ? run + 1 : 1; prev = n;
      longest = Math.max(longest, run);
    }
    const set = new Set(days.map(dayNum));
    let n = dayNum(dkey()), cur = 0;
    if (!set.has(n)) n--; // today not done yet: streak is still alive until the day ends
    while (set.has(n)) { cur++; n--; }
    return { cur, longest };
  }

  /* ---------- Theme ---------- */
  function applyTheme() {
    const t = S.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = t;
    const b = $('#theme');
    b.innerHTML = ico(t === 'dark' ? IC.sun : IC.moon, 18);
    b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  $('#theme').addEventListener('click', () => {
    S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    save(); applyTheme();
  });

  /* ---------- Routing ---------- */
  function route() {
    const v = location.hash === '#topics' ? 'topics' : 'dashboard';
    $('#view-dashboard').hidden = v !== 'dashboard';
    $('#view-topics').hidden = v !== 'topics';
    document.querySelectorAll('nav a').forEach(a =>
      a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (v === 'dashboard') renderDash(); else sync();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ---------- Topics ---------- */
  function row(p) {
    const n = esc(p.name);
    return `<div class="row" data-id="${p.id}">
      <input type="checkbox" class="chk" aria-label="Mark ${n} complete">
      <span class="main"><a class="nm" href="https://leetcode.com/problems/${p.id}/" target="_blank" rel="noopener noreferrer" title="Open on LeetCode">${n}</a>${p.prem ? '<span class="tag">Premium</span>' : ''}</span>
      <span class="d ${p.d}">${DN[p.d]}</span>
      <span class="acts">
        <button class="ib" data-act="rev" aria-label="Mark ${n} for revision" title="Mark for revision">${ico(IC.mark)}</button>
        <button class="ib" data-act="note" aria-label="Notes for ${n}" title="Notes">${ico(IC.note)}</button>
      </span></div>`;
  }

  $('#topics-list').innerHTML = DSA.map(t => `<section class="topic">
    <button class="th" aria-expanded="false">${ico(IC.chev)}<span class="tt">${esc(t.t)}</span><span class="tc"></span><span class="bar"><i></i></span></button>
    <div class="tb">${t.g.map(g => (g.n ? `<h3 class="grp">${esc(g.n)}</h3>` : '') + g.i.map(row).join('')).join('')}</div>
  </section>`).join('');

  function sync() {
    document.querySelectorAll('.row').forEach(r => {
      const id = r.dataset.id, dn = !!S.done[id];
      r.classList.toggle('done', dn);
      r.querySelector('.chk').checked = dn;
      const rv = r.querySelector('[data-act="rev"]');
      rv.classList.toggle('on', !!S.rev[id]);
      rv.setAttribute('aria-pressed', !!S.rev[id]);
      r.querySelector('[data-act="note"]').classList.toggle('on', !!S.notes[id]);
    });
    document.querySelectorAll('.topic').forEach(el => {
      const ids = new Set([...el.querySelectorAll('.row')].map(r => r.dataset.id));
      let n = 0; ids.forEach(i => S.done[i] && n++);
      el.querySelector('.tc').textContent = `${n} / ${ids.size}`;
      el.querySelector('.bar i').style.width = (ids.size ? n / ids.size * 100 : 0) + '%';
    });
  }

  $('#topics-list').addEventListener('click', e => {
    const th = e.target.closest('.th');
    if (th) { th.setAttribute('aria-expanded', th.parentElement.classList.toggle('open')); return; }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const id = b.closest('.row').dataset.id;
    if (b.dataset.act === 'note') return openNote(id);
    if (S.rev[id]) delete S.rev[id]; else S.rev[id] = 'pending';
    save(); sync();
  });
  $('#topics-list').addEventListener('change', e => {
    if (e.target.classList.contains('chk')) setDone(e.target.closest('.row').dataset.id, e.target.checked);
  });

  /* ---------- Notes ---------- */
  const dlg = $('#notes'), FIELDS = ['approach', 'obs', 'cx', 'mistakes'];
  let curNote = null, noteTimer;
  function openNote(id) {
    const p = P.get(id), n = S.notes[id] || {};
    curNote = id;
    $('#n-title').textContent = p.name;
    $('#n-diff').textContent = DN[p.d]; $('#n-diff').className = `d ${p.d}`;
    FIELDS.forEach(f => $('#f-' + f).value = n[f] || '');
    $('#n-status').textContent = 'Notes save as you type';
    dlg.showModal();
  }
  function persistNote() {
    clearTimeout(noteTimer);
    if (!curNote) return;
    const v = {};
    FIELDS.forEach(f => v[f] = $('#f-' + f).value.trim());
    if (Object.values(v).some(Boolean)) S.notes[curNote] = v; else delete S.notes[curNote];
    save(); sync();
    $('#n-status').textContent = 'Saved';
  }
  FIELDS.forEach(f => $('#f-' + f).addEventListener('input', () => {
    $('#n-status').textContent = 'Saving…';
    clearTimeout(noteTimer); noteTimer = setTimeout(persistNote, 300);
  }));
  dlg.addEventListener('close', () => { persistNote(); curNote = null; });
  $('#n-done').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  /* ---------- Dashboard ---------- */
  let calMonth = new Date(); calMonth.setDate(1);

  function calHTML() {
    const y = calMonth.getFullYear(), m = calMonth.getMonth(), today = dkey();
    const lead = (new Date(y, m, 1).getDay() + 6) % 7; // Monday first
    let h = [...'MTWTFSS'].map(c => `<span class="wd">${c}</span>`).join('') + '<i></i>'.repeat(lead);
    for (let d = 1, n = new Date(y, m + 1, 0).getDate(); d <= n; d++) {
      const k = `${y}-${pad(m + 1)}-${pad(d)}`, c = S.act[k] || 0;
      h += `<span class="cd${c ? ' l' + Math.min(c, 4) : ''}${k === today ? ' today' : ''}" title="${c} solved on ${k}">${d}</span>`;
    }
    return h;
  }

  function renderDash() {
    const all = [...P.values()], total = all.length;
    const done = all.filter(p => S.done[p.id]).length;
    const pct = total ? Math.round(done / total * 100) : 0;
    const by = d => { const a = all.filter(p => p.d === d); return [a.filter(p => S.done[p.id]).length, a.length]; };
    const { cur, longest } = streaks();
    const today = S.act[dkey()] || 0;
    const rv = Object.keys(S.rev).filter(id => P.has(id)).sort((a, b) => (S.rev[a] === 'done') - (S.rev[b] === 'done'));
    const plural = n => n === 1 ? '' : 's';

    $('#view-dashboard').innerHTML = `
    <div class="page-h"><h1>Dashboard</h1></div>
    <div class="stack">
      <div class="panel">
        <div class="stats">
          <div class="stat"><b>${total}</b><span>Total problems</span></div>
          <div class="stat"><b>${done}</b><span>Completed</span></div>
          <div class="stat"><b>${total - done}</b><span>Pending</span></div>
          <div class="stat"><b>${pct}%</b><span>Complete</span></div>
        </div>
        <div class="meter" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      </div>

      <div class="panel">
        <div class="ph"><h2>By difficulty</h2></div>
        ${['E', 'M', 'H'].map(d => { const [a, b] = by(d); return `<div class="dr ${d}"><span class="d ${d}">${DN[d]}</span><div class="meter"><i style="width:${b ? a / b * 100 : 0}%"></i></div><span class="cnt">${a} / ${b}</span></div>`; }).join('')}
      </div>

      <div class="g2">
        <div class="panel">
          <div class="ph"><h2>Today</h2>
            <div class="step"><span class="muted">Daily goal</span>
              <button class="btn sm sq" data-a="g-" aria-label="Decrease daily goal">−</button><b>${S.goal}</b>
              <button class="btn sm sq" data-a="g+" aria-label="Increase daily goal">+</button></div></div>
          <div class="stat"><b>${today}<span> / ${S.goal}</span></b><span>solved today${today >= S.goal ? ' · goal reached' : ''}</span></div>
          <div class="meter" style="margin-top:12px"><i style="width:${Math.min(100, today / S.goal * 100)}%"></i></div>
          <div class="streaks">
            <div class="stat"><b>${cur}</b><span>Current streak (day${plural(cur)})</span></div>
            <div class="stat"><b>${longest}</b><span>Longest streak (day${plural(longest)})</span></div>
          </div>
        </div>
        <div class="panel">
          <div class="ph"><h2>Activity</h2>
            <div class="step">
              <button class="ib" data-a="c-" aria-label="Previous month">${ico(IC.left)}</button>
              <span style="min-width:104px;text-align:center">${calMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
              <button class="ib" data-a="c+" aria-label="Next month">${ico(IC.chev)}</button></div></div>
          <div class="cal">${calHTML()}</div>
        </div>
      </div>

      <div class="panel">
        <div class="ph"><h2>Revision</h2><span class="muted">${rv.filter(id => S.rev[id] !== 'done').length} to revise</span></div>
        ${rv.length ? `<ul class="rl">${rv.map(id => { const p = P.get(id), f = S.rev[id] === 'done'; return `<li class="rv${f ? ' fin' : ''}">
          <a class="nm" href="https://leetcode.com/problems/${id}/" target="_blank" rel="noopener noreferrer">${esc(p.name)}</a>
          <span class="d ${p.d}">${DN[p.d]}</span>
          ${f ? '<span class="muted">Revised</span>' : `<button class="btn sm" data-a="rv-done" data-id="${id}">Mark revised</button>`}
          <button class="btn sm ghost" data-a="rv-del" data-id="${id}">Remove</button></li>`; }).join('')}</ul>`
          : '<p class="muted">Nothing marked for revision. Use the bookmark icon on any problem in Topics.</p>'}
      </div>

      <div class="panel">
        <div class="ph"><h2>Backup</h2></div>
        <p class="muted">Progress is saved in this browser. Export a copy to keep it safe or move it to another device. Importing merges a backup into what is here; nothing is deleted.</p>
        <div class="btns">
          <button class="btn" data-a="exp">${ico(IC.down)} Export JSON</button>
          <button class="btn" data-a="imp">${ico(IC.up)} Import JSON</button>
        </div>
      </div>
    </div>`;
  }

  $('#view-dashboard').addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a, id = b.dataset.id;
    if (a === 'exp') return exportData();
    if (a === 'imp') return $('#imp').click();
    if (a === 'g-') S.goal = Math.max(1, S.goal - 1);
    else if (a === 'g+') S.goal = Math.min(50, S.goal + 1);
    else if (a === 'c-') calMonth.setMonth(calMonth.getMonth() - 1);
    else if (a === 'c+') calMonth.setMonth(calMonth.getMonth() + 1);
    else if (a === 'rv-done') S.rev[id] = 'done';
    else if (a === 'rv-del') delete S.rev[id];
    save(); renderDash();
    const again = $(`#view-dashboard [data-a="${a}"]` + (id ? `[data-id="${id}"]` : ''));
    if (again) again.focus();
  });

  /* ---------- Backup ---------- */
  function exportData() {
    const blob = new Blob([JSON.stringify({ app: 'dsa-tracker', version: 1, exportedAt: new Date().toISOString(), data: S }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `dsa-progress-${dkey()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Backup exported');
  }

  function importData(file) {
    const r = new FileReader();
    r.onload = () => {
      let d;
      try { const j = JSON.parse(r.result); d = j && j.app === 'dsa-tracker' && j.data; } catch { d = null; }
      if (!d || typeof d !== 'object') return toast('That file is not a DSA Tracker backup');
      const obj = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
      const dateOk = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
      const done = Object.entries(obj(d.done)).filter(([k, v]) => P.has(k) && dateOk(v));
      const notes = Object.entries(obj(d.notes)).filter(([k, v]) => P.has(k) && v && typeof v === 'object');
      const rev = Object.entries(obj(d.rev)).filter(([k, v]) => P.has(k) && (v === 'pending' || v === 'done'));
      const act = Object.entries(obj(d.act)).filter(([k, v]) => dateOk(k) && Number.isFinite(v) && v > 0);
      const fresh = done.filter(([k]) => !S.done[k]).length;
      if (!confirm(`Merge this backup into your current progress?\n\nIt adds ${fresh} newly completed problem${fresh === 1 ? '' : 's'} and ${notes.length} note set${notes.length === 1 ? '' : 's'}. Existing data is kept; the backup only wins where both have an entry for the same problem.`)) return;
      done.forEach(([k, v]) => S.done[k] = v);
      notes.forEach(([k, v]) => { const n = {}; FIELDS.forEach(f => n[f] = typeof v[f] === 'string' ? v[f] : ''); S.notes[k] = n; });
      rev.forEach(([k, v]) => S.rev[k] = v);
      act.forEach(([k, v]) => S.act[k] = Math.max(S.act[k] || 0, Math.floor(v)));
      save(); sync(); renderDash(); toast('Backup imported');
    };
    r.readAsText(file);
  }
  $('#imp').addEventListener('change', e => { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ''; });

  /* ---------- Toast ---------- */
  let tt;
  function toast(m) {
    const t = $('#toast'); t.textContent = m; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400);
  }

  applyTheme(); sync(); route();
})();
