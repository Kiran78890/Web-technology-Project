
document.addEventListener('DOMContentLoaded', () => {
  const qs = s => document.querySelector(s);
  const qsa = s => document.querySelectorAll(s);
  const navLinks = qsa('[data-view]');
  const viewSwitchers = qsa('[data-view-switch]');
  const views = qsa('.view');
  const loginBtnTop = qs('#loginBtnTop');
  const signupBtnTop = qs('#signupBtnTop');
  const profileWrap = qs('#profileWrap');
  const profileBtn = qs('#profileBtn');
  const profileCard = qs('#profileCard');
  const pcName = qs('#pcName');
  const pcEmail = qs('#pcEmail');
  const pcDetails = qs('#pcDetails');
  const logoutTop = qs('#logoutTop');
  const authModalEl = qs('#authModal');
  const authModal = new bootstrap.Modal(authModalEl);
  const authTitle = qs('#authTitle');
  const authSubmit = qs('#authSubmit');

  const addHabitBtn = qs('#addHabit');
  const newHabitInput = qs('#newHabit');
  const monthSelect = qs('#monthSelect');
  const datesHeader = qs('#datesHeader');
  const habitsGrid = qs('#habitsGrid');
  const analysisMonth = qs('#analysisMonth');
  const overallPerc = qs('#overallPerc');
  const bestHabit = qs('#bestHabit');
  const longestStreak = qs('#longestStreak');
  const analysisHeat = qs('#analysisHeat');
  const habitStats = qs('#habitStats');
  const previewHeat = qs('#previewHeat');

  const API = 'http://localhost:4000/api'; 
  let token = localStorage.getItem('hf_token');
  let currentUser = JSON.parse(localStorage.getItem('hf_user') || 'null');


  function authHeaders() {
    return token ? { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
  }
  async function safeFetch(url, opts) {
    try {
      const r = await fetch(url, opts);
      const json = await r.json().catch(() => ({}));
      if (!r.ok) return { error: json.error || `Request failed (${r.status})` };
      return json;
    } catch (err) {
      return { error: 'Network error (backend unreachable).' };
    }
  }
  async function apiPost(path, body) {
    return safeFetch(API + path, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(body)
    });
  }
  async function apiGet(path) {
    return safeFetch(API + path, { headers: authHeaders() });
  }
  async function apiPut(path, body) {
    return safeFetch(API + path, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(body)
    });
  }
  async function apiDelete(path) {
    return safeFetch(API + path, { method: 'DELETE', headers: authHeaders() });
  }
  navLinks.forEach(n => n.addEventListener('click', (e) => {
    e.preventDefault();
    const view = n.dataset.view;
    switchView(view);
    navLinks.forEach(x => x.classList.remove('active'));
    n.classList.add('active');
  }));
  viewSwitchers.forEach(b => b.addEventListener('click', (e) => {
    const v = e.currentTarget.dataset.viewSwitch;
    switchView(v);
  }));
  function switchView(id) {
    views.forEach(v => v.classList.remove('active'));
    const el = qs('#' + id);
    if (el) el.classList.add('active');
    if (id === 'track') renderTrack();
    if (id === 'analysis') renderAnalysis();
  }
  function monthKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function buildMonthOptions(sel) {
    sel.innerHTML = '';
    const now = new Date();
    for (let i = 5; i >= -1; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const opt = document.createElement('option');
      opt.value = monthKey(d);
      opt.textContent = d.toLocaleString(undefined, { month: 'short', year: 'numeric' });
      sel.appendChild(opt);
    }
    sel.value = monthKey(new Date());
  }
  function refreshTop() {
    if (currentUser && token) {
      loginBtnTop.style.display = 'none';
      signupBtnTop.style.display = 'none';
      profileWrap.style.display = 'block';
      profileBtn.textContent = currentUser.name.split(' ').map(s => s[0]).slice(0, 2).join('');
      pcName.textContent = currentUser.name;
      pcEmail.textContent = currentUser.email;
      pcDetails.textContent = 'Logged in';
    } else {
      loginBtnTop.style.display = 'inline-block';
      signupBtnTop.style.display = 'inline-block';
      profileWrap.style.display = 'none';
    }
  }

  profileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    profileCard.style.display = profileCard.style.display === 'block' ? 'none' : 'block';
  });

  logoutTop.addEventListener('click', () => {
    token = null; currentUser = null;
    localStorage.removeItem('hf_token'); localStorage.removeItem('hf_user');
    refreshTop(); switchView('home'); renderPreviewHeat();
  });
  signupBtnTop.addEventListener('click', () => {
    authTitle.textContent = 'Sign up';
    authSubmit.textContent = 'Sign up';
    authModal.show();
    qs('#inName').value = '';
    qs('#inEmail').value = '';
    qs('#inPass').value = '';
  });
  loginBtnTop.addEventListener('click', () => {
    authTitle.textContent = 'Log in';
    authSubmit.textContent = 'Log in';
    authModal.show();
    qs('#inName').value = '';
    qs('#inEmail').value = '';
    qs('#inPass').value = '';
  });

  authSubmit.addEventListener('click', async () => {
    const name = qs('#inName').value.trim();
    const email = qs('#inEmail').value.trim().toLowerCase();
    const pass = qs('#inPass').value;
    if (!email || !pass) { alert('Provide email & password'); return; }

    if (authTitle.textContent.includes('Sign')) {
      const body = { name, email, password: pass };
      const data = await apiPost('/auth/signup', body);
      if (data.error) return alert(data.error);
      token = data.token; currentUser = data.user;
      localStorage.setItem('hf_token', token); localStorage.setItem('hf_user', JSON.stringify(currentUser));
      authModal.hide();
      refreshTop();
      switchView('track'); renderTrack(); renderAnalysis(); renderPreviewHeat();
      alert('Signup successful — welcome, ' + currentUser.name + '!');
    } else {
      const data = await apiPost('/auth/login', { email, password: pass });
      if (data.error) return alert(data.error);
      token = data.token; currentUser = data.user;
      localStorage.setItem('hf_token', token); localStorage.setItem('hf_user', JSON.stringify(currentUser));
      authModal.hide();
      refreshTop();
      switchView('track'); renderTrack(); renderAnalysis(); renderPreviewHeat();
      alert('Login successful — welcome back, ' + currentUser.name + '!');
    }
  });

  // Track logic
  buildMonthOptions(monthSelect);
  buildMonthOptions(analysisMonth);

  addHabitBtn.addEventListener('click', async () => {
    const name = newHabitInput.value.trim();
    if (!name) return alert('Enter habit name');
    if (!token) return alert('Sign up / login to create habits');
    const mk = monthSelect.value;
    const parts = mk.split('-').map(Number);
    const days = new Date(parts[0], parts[1], 0).getDate();
    const created = await apiPost('/habits', { monthKey: mk, name, daysCount: days });
    if (created.error) return alert(created.error);
    newHabitInput.value = '';
    renderTrack(); renderAnalysis(); renderPreviewHeat();
  });

  monthSelect.addEventListener('change', renderTrack);
  analysisMonth.addEventListener('change', renderAnalysis);

  async function renderTrack() {
    if (!token) {
      habitsGrid.innerHTML = '<div class="p-3 text-muted">Please sign up or login to start tracking.</div>';
      return;
    }
    const mk = monthSelect.value;
    const parts = mk.split('-').map(Number);
    const days = new Date(parts[0], parts[1], 0).getDate();

    // header
    datesHeader.innerHTML = '';
    for (let d = 1; d <= days; d++) {
      const div = document.createElement('div');
      div.className = 'date-cell small text-muted';
      div.textContent = d;
      datesHeader.appendChild(div);
    }

    const list = await apiGet('/habits/' + mk);
    if (list.error) { habitsGrid.innerHTML = `<div class="p-3 text-danger">${list.error}</div>`; return; }
    habitsGrid.innerHTML = '';
    if (!list.length) {
      habitsGrid.innerHTML = '<div class="p-3 text-muted">No habits yet. Add one above.</div>';
      return;
    }
    list.forEach((h, hi) => {
      const row = document.createElement('div');
      row.className = 'd-flex align-items-center border-bottom bg-white';
      const left = document.createElement('div');
      left.className = 'date-cell habit-name';
      left.innerHTML = `<div class="d-flex align-items-center justify-content-between"><div>${h.name}</div><div><button class="btn btn-sm btn-outline-danger rm">Delete</button></div></div>`;
      row.appendChild(left);
      for (let i = 0; i < days; i++) {
        const cell = document.createElement('div');
        cell.className = 'date-cell';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!h.progress[i];
        cb.addEventListener('change', async () => {
          const r = await apiPut(`/habits/${h._id}/progress`, { dayIndex: i, value: cb.checked });
          if (r.error) { alert(r.error); return; }
          renderAnalysis(); renderPreviewHeat();
        });
        cell.appendChild(cb);
        row.appendChild(cell);
      }
      habitsGrid.appendChild(row);
      const rmBtn = row.querySelector('.rm');
      rmBtn.addEventListener('click', async () => {
        if (!confirm('Delete habit?')) return;
        const r = await apiDelete(`/habits/${h._id}`);
        if (r.error) return alert(r.error);
        renderTrack(); renderAnalysis(); renderPreviewHeat();
      });
    });
  }
  async function renderAnalysis() {
    if (!token) {
      analysisHeat.innerHTML = '<div class="p-3 text-muted">Please sign up to view analysis.</div>';
      habitStats.innerHTML = '<div class="text-muted">No habit data yet.</div>';
      overallPerc.textContent = '-';
      bestHabit.textContent = '-';
      longestStreak.textContent = '-';
      return;
    }
    const mk = analysisMonth.value;
    const parts = mk.split('-').map(Number);
    const days = new Date(parts[0], parts[1], 0).getDate();
    const result = await apiGet(`/habits/analysis/${mk}`);
    if (result.error) {
      analysisHeat.innerHTML = `<div class="p-3 text-danger">${result.error}</div>`; return;
    }
    const { daily, overall, bestName, longest } = result;
    overallPerc.textContent = overall + '%';
    bestHabit.textContent = bestName || '-';
    longestStreak.textContent = `${longest} day${longest === 1 ? '' : 's'}`;

    // heat view
    analysisHeat.innerHTML = '';
    const dArr = daily || new Array(days).fill(0);
    const maxDaily = Math.max(...dArr, 1);
    dArr.forEach((c, i) => {
      const sq = document.createElement('div');
      sq.className = 'heat';
      const rel = c / maxDaily;
      if (c === 0) sq.style.background = '#f0f4f8';
      else if (rel < 0.25) sq.style.background = '#dbefff';
      else if (rel < 0.6) sq.style.background = '#9fd0ff';
      else sq.style.background = '#2f9cff';
      sq.title = `Day ${i + 1}: ${c} completion${c === 1 ? '' : 's'}`;
      analysisHeat.appendChild(sq);
    });

    // per-habit stats
    const list = await apiGet('/habits/' + mk);
    habitStats.innerHTML = '';
    if (!list.length) {
      habitStats.innerHTML = '<div class="text-muted">No habit data yet.</div>';
      return;
    }
    list.forEach(h => {
      const cnt = h.progress.reduce((a,b) => a + (b ? 1 : 0), 0);
      const perc = Math.round((cnt / days) * 100);
      const div = document.createElement('div');
      div.className = 'mb-2';
      div.innerHTML = `<div class="d-flex justify-content-between"><div>${h.name}</div><div><strong>${perc}%</strong></div></div>
        <div class="progress mt-1" style="height:8px"><div class="progress-bar" role="progressbar" style="width:${perc}%"></div></div>`;
      habitStats.appendChild(div);
    });
  }
  refreshTop();
  buildMonthOptions(monthSelect);
  buildMonthOptions(analysisMonth);
});














