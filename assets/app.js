/* 方寸 · 军训内务检查 —— 前端交互（无构建依赖，数据保存在本机 localStorage） */
(function () {
  'use strict';

  /* ================= 常量与工具 ================= */
  const STORAGE_KEY = 'jnwj-v1';
  const PREF_SESSION = 'jnwj-session';
  const PREF_INSPECTOR = 'jnwj-inspector';
  const DEMO_PASS = '123456';
  const DEMO_PASS_HASH = '9995b6aa';

  /* 本地存储安全封装：file:// 或隐私模式下 localStorage 可能不可用 */
  function storeGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function storeSet(key, value) { try { localStorage.setItem(key, value); return true; } catch (e) { return false; } }
  function storeRemove(key) { try { localStorage.removeItem(key); } catch (e) { /* 忽略 */ } }
  /* FNV-1a 32 位哈希：仅用于前端演示，避免在本地存储中保存明文密码 */
  function hashPw(s) {
    let h = 2166136261;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }
  function replaceHash(route) {
    try { if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route); }
    catch (e) { try { location.hash = route; } catch (err) { /* 忽略 */ } }
  }

  const ROOM_LIST = [
    'Z5-107', 'Z5-113', 'Z5-115', 'Z5-117', 'Z5-121', 'Z5-123', 'Z5-201', 'Z5-223', 'Z5-304', 'Z5-307',
    'B5-520', 'B5-523', 'B5-610', 'B5-613', 'B5-617', 'B5-618', 'B5-621', 'B5-622',
    'Z3-104', 'Z3-106'
  ];
  const TYPES = ['团部抽查', '师部抽查', '晚间抽查', '日常检查', '其他'];
  const TIMES = ['上午', '下午', '晚'];

  /* 军训师：4 个团 × 每团 8 个连队 = 32 个连队账号 */
  const CN_NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八'];
  const COMPANIES = (function () {
    const out = [];
    for (let r = 1; r <= 4; r++) {
      for (let c = 1; c <= 8; c++) {
        out.push({ id: `${r}-${c}`, regiment: r, company: c, name: `${CN_NUM[r]}团${CN_NUM[c]}连` });
      }
    }
    return out;
  })();
  const companyById = (id) => COMPANIES.find((c) => c.id === id) || null;
  const companyName = (id) => { const c = companyById(id); return c ? c.name : '未分配连队'; };

  const TITLES = {
    student: '我的寝室', standards: '内务标准', dashboard: '检查总览',
    inspect: '新建检查', records: '检查记录', students: '学生账号', excellent: '优秀寝室'
  };
  const NAV = {
    student: [
      { route: 'student', label: '我的寝室', icon: 'bed' },
      { route: 'excellent', label: '优秀寝室', icon: 'award' },
      { route: 'standards', label: '内务标准', icon: 'book' }
    ],
    admin: [
      { route: 'dashboard', label: '检查总览', icon: 'grid' },
      { route: 'inspect', label: '新建检查', icon: 'plus' },
      { route: 'records', label: '检查记录', icon: 'list' },
      { route: 'students', label: '学生账号', icon: 'users' },
      { route: 'excellent', label: '优秀寝室', icon: 'award' },
      { route: 'standards', label: '内务标准', icon: 'book' }
    ]
  };
  const ICONS = {
    bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v11M3 12h18v6M21 18v-5a2 2 0 0 0-2-2H9v4"/><circle cx="7" cy="10" r="1.4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7h8M8 11h6"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const clampPct = (v) => Math.min(96, Math.max(4, Number(v) || 50));
  const pad2 = (n) => String(n).padStart(2, '0');

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function fmtDate(date) {
    const p = String(date || '').split('-');
    if (p.length < 3) return date || '';
    return `${Number(p[1])}.${Number(p[2])}`;
  }
  function fmtFullDate(date) {
    const p = String(date || '').split('-');
    if (p.length < 3) return date || '';
    return `${Number(p[1])}月${Number(p[2])}日`;
  }
  function roomName(room) {
    const p = String(room || '').split('-');
    const b = BUILDINGS[p[0]];
    return b ? `${b.name} · ${room}` : room;
  }
  function levelLabel(rule, level) {
    const lv = rule && rule.levels.find((l) => l.score === Number(level));
    return lv ? lv.label : '一般';
  }
  function levelDesc(rule, level) {
    const lv = rule && rule.levels.find((l) => l.score === Number(level));
    return lv ? lv.desc : '';
  }

  /* ================= 数据与状态 ================= */
  let records = [];
  let students = [];
  const state = {
    role: null,
    session: null,
    route: '',
    studentRoom: '',
    inspect: null,
    lb: null,
    modal: null,
    samplePicked: [],
    stdQuery: '',
    faqOpen: new Set(),
    filters: { q: '', room: '', type: '' },
    studentsQuery: '',
    excellent: { q: '', regiment: '', company: '' },
    login: { tab: 'admin', company: '2-1', studentId: '', error: '' }
  };

  const SAMPLE_PHOTOS = (function () {
    const out = [];
    const seen = new Set();
    (typeof SEED_RECORDS !== 'undefined' ? SEED_RECORDS : []).forEach((r) => {
      (r.photos || []).forEach((p) => {
        if (seen.has(p.src)) return;
        seen.add(p.src);
        out.push({ src: p.src, caption: p.caption || '检查照片', room: r.room });
      });
    });
    return out;
  })();

  function loadData() {
    let saved = null;
    try { saved = JSON.parse(storeGet(STORAGE_KEY) || 'null'); } catch (e) { saved = null; }
    if (saved && saved.records && saved.version === SEED_VERSION && Array.isArray(saved.students)) {
      records = saved.records;
      students = saved.students;
    } else {
      records = clone(typeof SEED_RECORDS !== 'undefined' ? SEED_RECORDS : []);
      students = clone(typeof SEED_STUDENTS !== 'undefined' ? SEED_STUDENTS : []);
    }
    records.forEach((r) => {
      if (r.company) return;
      const st = students.find((s) => s.room === r.room);
      r.company = st ? st.company : '';
    });
  }
  function saveData() {
    const ok = storeSet(STORAGE_KEY, JSON.stringify({ version: SEED_VERSION, records, students }));
    if (!ok) toast('本地存储不可用或空间不足，本次新增记录仅在当前页面有效');
    return ok;
  }

  const allRooms = () => Array.from(new Set(ROOM_LIST.concat(records.map((r) => r.room), students.map((s) => s.room)))).sort();
  const sortDesc = (a, b) => (String(b.date) + ':' + (b.createdAt || 0)).localeCompare(String(a.date) + ':' + (a.createdAt || 0));
  const sortAsc = (a, b) => -sortDesc(a, b);
  const recordsOfRoom = (room, company) => records.filter((r) => r.room === room && (!company || r.company === company)).sort(sortDesc);
  const companyRecords = (company) => records.filter((r) => r.company === company);
  const adminRecords = () => (state.session && state.session.type === 'admin') ? companyRecords(state.session.company) : [];
  const companyStudents = (company) => students.filter((s) => s.company === company);
  const activeStudents = (company) => companyStudents(company).filter((s) => s.active !== false);
  const companyRooms = (company) => Array.from(new Set(
    companyStudents(company).map((s) => s.room)
      .concat(companyRecords(company).map((r) => r.room))
  )).filter(Boolean).sort();
  function roomOwner(room, excludeStudentId) {
    const st = students.find((s) => s.room === room && s.id !== excludeStudentId);
    if (st) return st.company;
    const rec = records.find((r) => r.room === room);
    return rec ? rec.company : '';
  }
  const studentSession = () => (state.session && state.session.type === 'student')
    ? students.find((s) => s.id === state.session.studentId) || null : null;
  const sumDed = (record) => (record.deductions || []).reduce((s, d) => s + Number(d.level || 0), 0);
  const scoreOf = (record) => Math.max(0, 100 - sumDed(record));
  function gradeOf(score) {
    if (score >= 90) return { label: '优秀', cls: 'badge-gold' };
    if (score >= 80) return { label: '良好', cls: 'badge-sage' };
    if (score >= 70) return { label: '合格', cls: 'badge-amber' };
    return { label: '需整改', cls: 'badge-red' };
  }

  function groupDeductions(deds) {
    const byCat = {};
    (deds || []).forEach((d, i) => {
      const rule = RULE_INDEX[d.itemId];
      if (!rule) return;
      if (!byCat[rule.categoryId]) byCat[rule.categoryId] = [];
      byCat[rule.categoryId].push(Object.assign({}, d, { _i: i, rule }));
    });
    return RULES.map((cat) => ({ cat, rows: byCat[cat.id] || [] })).filter((g) => g.rows.length);
  }

  function catSums(deds) {
    const out = {};
    (deds || []).forEach((d) => {
      const rule = RULE_INDEX[d.itemId];
      if (!rule) return;
      out[rule.categoryId] = (out[rule.categoryId] || 0) + Number(d.level || 0);
    });
    return out;
  }

  /* ================= 渲染：登录、外壳与导航 ================= */
  const NAV_DEFAULT = { student: 'student', admin: 'dashboard' };
  const ROLE_ROUTES = {
    student: ['student', 'excellent', 'standards'],
    admin: ['dashboard', 'inspect', 'records', 'students', 'excellent', 'standards']
  };
  const routeAllowed = (role, route) => (ROLE_ROUTES[role] || []).indexOf(route) !== -1;
  const routeFromHash = () => {
    const r = (location.hash || '').replace(/^#\/?/, '');
    return TITLES[r] ? r : '';
  };

  function readSession() {
    let s = null;
    try { s = JSON.parse(storeGet(PREF_SESSION) || 'null'); } catch (e) { s = null; }
    if (!s || !companyById(s.company)) return null;
    if (s.type === 'admin') return { type: 'admin', company: s.company };
    if (s.type === 'student') {
      const st = students.find((x) => x.id === s.studentId && x.company === s.company && x.active !== false);
      return st ? { type: 'student', company: st.company, studentId: st.id } : null;
    }
    return null;
  }
  function applySession(sess) {
    state.session = sess;
    state.role = sess ? sess.type : null;
    state.studentRoom = '';
    if (sess && sess.type === 'student') {
      const st = students.find((x) => x.id === sess.studentId);
      if (st) state.studentRoom = st.room;
    }
  }
  function enterApp(sess) {
    storeSet(PREF_SESSION, JSON.stringify(sess));
    applySession(sess);
    state.inspect = null;
    state.lb = null;
    state.modal = null;
    state.samplePicked = [];
    state.filters = { q: '', room: '', type: '' };
    state.studentsQuery = '';
    state.excellent = { q: '', regiment: '', company: '' };
    const route = NAV_DEFAULT[state.role];
    state.route = route;
    replaceHash(route);
    window.scrollTo(0, 0);
    render();
  }
  function logout() {
    const prev = state.session;
    if (prev) {
      state.login.tab = prev.type === 'student' ? 'student' : 'admin';
      state.login.company = prev.company;
      state.login.studentId = prev.type === 'student' ? prev.studentId : '';
    }
    state.login.error = '';
    storeRemove(PREF_SESSION);
    applySession(null);
    state.inspect = null;
    state.lb = null;
    state.modal = null;
    state.samplePicked = [];
    state.filters = { q: '', room: '', type: '' };
    state.studentsQuery = '';
    state.excellent = { q: '', regiment: '', company: '' };
    state.route = '';
    renderOverlay();
    render();
  }

  function loginCompanyOptions(selected) {
    return COMPANIES.map((c) => `<option value="${esc(c.id)}" ${c.id === selected ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  }
  function renderLogin() {
    const root = $('#loginRoot');
    if (!root) return;
    const shell = $('#appShell');
    if (shell) shell.hidden = true;
    root.hidden = false;
    const L = state.login;
    const sts = activeStudents(L.company);
    if (L.tab === 'student' && !sts.some((s) => s.id === L.studentId)) L.studentId = sts[0] ? sts[0].id : '';
    const tab = (key, label) => `<button type="button" class="login-tab ${L.tab === key ? 'active' : ''}" data-action="login-tab" data-tab="${key}">${label}</button>`;
    let form = '';
    if (L.tab === 'admin') {
      form = `<form class="login-form" data-login="admin">
        <label class="login-label"><span>连队账号</span><select id="loginCompany" aria-label="选择连队账号">${loginCompanyOptions(L.company)}</select></label>
        <label class="login-label"><span>密码</span><input id="loginPassword" type="password" value="${DEMO_PASS}" autocomplete="current-password" placeholder="默认密码 123456"></label>
        <button type="submit" class="btn btn-primary login-btn">进入连队工作台</button>
      </form>
      <p class="login-hint">每个连队一个独立账号。登录后只能管理本连队的寝室与学生账号，默认密码 <strong>${DEMO_PASS}</strong>。</p>`;
    } else {
      form = `<form class="login-form" data-login="student">
        <label class="login-label"><span>所在连队</span><select id="loginCompany" aria-label="选择所在连队">${loginCompanyOptions(L.company)}</select></label>
        <label class="login-label"><span>学生账号</span><select id="loginStudent" aria-label="选择学生账号" ${sts.length ? '' : 'disabled'}>
          ${sts.length ? sts.map((s) => `<option value="${esc(s.id)}" ${s.id === L.studentId ? 'selected' : ''}>${esc(s.name)}（${esc(s.room)} · ${esc(s.username)}）</option>`).join('') : '<option value="">该连队暂无学生账号</option>'}
        </select></label>
        <label class="login-label"><span>密码</span><input id="loginPassword" type="password" value="${DEMO_PASS}" autocomplete="current-password" placeholder="初始密码 123456" ${sts.length ? '' : 'disabled'}></label>
        <button type="submit" class="btn btn-primary login-btn" ${sts.length ? '' : 'disabled'}>查看我的寝室</button>
      </form>
      <p class="login-hint">学生账号由所在连队干部创建，每位学生绑定一个寝室，登录后只能查看自己的寝室。初始密码 <strong>${DEMO_PASS}</strong>。</p>`;
    }
    root.innerHTML = `<div class="login-page">
      <div class="login-wrap">
        <div class="login-brand">
          <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><rect x="2" y="2" width="36" height="36" rx="11" stroke="currentColor" stroke-width="2"/><path d="M9 14h22M9 20h22M9 26h22" stroke="currentColor" stroke-width="1.4" opacity=".45"/><path d="M20 7l3.2 8.6 8.8.2-7 5.4 2.6 8.6L20 24.9 12.4 29.8l2.6-8.6-7-5.4 8.8-.2L20 7z" fill="currentColor" opacity=".92"/></svg></span>
          <span class="brand-text"><strong>方寸</strong><small>军训内务检查 · 连队版</small></span>
        </div>
        <div class="login-grid">
          <section class="login-hero">
            <span class="eyebrow" style="color:#d8c08d">2026 军训 · 内务检查</span>
            <h1>一屋不扫，<br>何以扫天下。</h1>
            <p>每个连队一个独立账号，管好自己连队的学生与寝室；全师的优秀寝室，可以跨连队、跨团搜索查看。</p>
            <div class="login-stats">
              <div><strong>4</strong><span>个团</span></div>
              <div><strong>32</strong><span>个连队账号</span></div>
              <div><strong>全师</strong><span>优秀寝室共享</span></div>
            </div>
          </section>
          <section class="login-card">
            <div class="login-tabs" role="tablist" aria-label="选择登录身份">${tab('admin', '连队干部')}${tab('student', '学生')}</div>
            <span class="eyebrow">${L.tab === 'admin' ? 'INSPECTOR LOGIN' : 'STUDENT LOGIN'}</span>
            <h2>${L.tab === 'admin' ? '连队干部登录' : '学生登录'}</h2>
            ${L.error ? `<div class="login-error" role="alert">${esc(L.error)}</div>` : ''}
            ${form}
          </section>
        </div>
        <p class="login-foot">前端演示版 · 账号与检查数据保存在本机浏览器中，仅用于课程展示</p>
      </div>
    </div>`;
  }

  function submitLogin(kind) {
    const cidEl = $('#loginCompany');
    const cid = cidEl ? cidEl.value : '';
    const passEl = $('#loginPassword');
    const pass = passEl ? passEl.value : '';
    const fail = (msg) => { state.login.error = msg; renderLogin(); };
    if (!companyById(cid)) { fail('请选择连队账号'); return; }
    if (kind === 'admin') {
      if (hashPw(pass) !== DEMO_PASS_HASH) { fail(`密码错误，演示默认密码为 ${DEMO_PASS}`); return; }
      state.login.company = cid;
      state.login.error = '';
      enterApp({ type: 'admin', company: cid });
      return;
    }
    const sidEl = $('#loginStudent');
    const sid = sidEl ? sidEl.value : '';
    const st = students.find((s) => s.id === sid && s.company === cid && s.active !== false);
    if (!st) { fail('该连队暂无可用学生账号，请先由连队干部创建'); return; }
    if (hashPw(pass) !== st.passHash) { fail(`密码错误，初始密码为 ${DEMO_PASS}`); return; }
    state.login.company = cid;
    state.login.studentId = st.id;
    state.login.error = '';
    enterApp({ type: 'student', company: st.company, studentId: st.id });
  }

  function renderShell() {
    if (!state.session) return;
    const items = NAV[state.role] || NAV.student;
    const link = (it) => {
      const gold = it.route === 'excellent';
      return `<a href="#${it.route}" class="${state.route === it.route ? 'active' : ''}${gold ? ' nav-excellent' : ''}">${ICONS[it.icon] || ''}<span class="${gold ? 'gold-foil' : ''}">${it.label}</span></a>`;
    };
    const label = state.role === 'student' ? '学生视角 · STUDENT' : `${companyName(state.session.company)} · INSPECTOR`;
    $('#sideNav').innerHTML = `<span class="nav-label">${esc(label)}</span>` + items.map(link).join('');
    $('#bottomNav').innerHTML = items.map(link).join('');
    const crumb = $('#crumb');
    if (crumb) {
      crumb.textContent = TITLES[state.route] || '';
      crumb.classList.toggle('gold-foil', state.route === 'excellent');
    }
    const st = studentSession();
    const acctName = state.role === 'student' ? (st ? st.name : '学生') : companyName(state.session.company);
    const acctSub = state.role === 'student' ? `${companyName(state.session.company)} · ${state.studentRoom}` : '连队干部';
    const chip = $('#accountChip');
    if (chip) {
      chip.innerHTML = `<span class="acct-avatar" aria-hidden="true">${esc(acctName.slice(0, 1))}</span>
        <span class="acct-text"><strong>${esc(acctName)}</strong><small>${esc(acctSub)}</small></span>
        <button type="button" class="acct-logout" data-action="logout">切换账号</button>`;
    }
    $('#resetBtn').textContent = '恢复示例数据';
  }

  function navigate(route) {
    const target = '#' + route;
    if (location.hash === target) { state.route = route; render(); }
    else location.hash = target;
  }

  function render() {
    if (!state.session) { renderLogin(); return; }
    const shell = $('#appShell');
    const loginRoot = $('#loginRoot');
    if (shell) shell.hidden = false;
    if (loginRoot) loginRoot.hidden = true;
    if (!routeAllowed(state.role, state.route)) state.route = NAV_DEFAULT[state.role];
    renderShell();
    const main = $('#main');
    if (!main) return;
    let html = '';
    if (state.route === 'student') html = studentPageHTML();
    else if (state.route === 'standards') html = standardsPageHTML();
    else if (state.route === 'dashboard') html = dashboardPageHTML();
    else if (state.route === 'inspect') html = inspectPageHTML();
    else if (state.route === 'records') html = recordsPageHTML();
    else if (state.route === 'students') html = studentsPageHTML();
    else if (state.route === 'excellent') html = excellentPageHTML();
    main.innerHTML = html;
    renderOverlay();
  }

  /* ================= 学生端 ================= */
  function studentHeroHTML(room, recs) {
    const latest = recs[0];
    const score = latest ? scoreOf(latest) : null;
    const C = 326.73;
    const off = score == null ? C : C * (1 - Math.max(0, Math.min(100, score)) / 100);
    const grade = latest ? gradeOf(score) : null;
    let cmp = '';
    if (latest && recs[1]) {
      const delta = score - scoreOf(recs[1]);
      cmp = `<span>较上次 <strong style="color:#ecd8ad">${delta > 0 ? '+' : ''}${delta}</strong> 分</span>`;
    }
    const st = studentSession();
    const dedInfo = latest ? (latest.deductions.length ? `扣分 ${latest.deductions.length} 项 · 合计 -${sumDed(latest)} 分` : '本次未发现扣分') : '';
    const who = st ? `${st.name} · ` : '';
    return `<section class="hero">
      <div class="hero-main">
        <div class="hero-left">
          <div class="hero-eyebrow">MY DORM · ${esc(who)}${latest ? fmtFullDate(latest.date) + ' ' + latest.time : '等待第一次检查'}</div>
          <div class="hero-room">
            <span class="hero-room-name">${esc(room)}</span>
            <span class="hero-room-full">${esc(roomName(room))}</span>
          </div>
          <div class="hero-meta">
            ${latest ? `<span><i></i>${esc(latest.type)}</span><span><i></i>${esc(latest.inspector)}</span><span><i></i>${latest.photos.length} 张现场照片</span>` : '<span><i></i>还没有检查记录</span>'}
          </div>
        </div>
        <div class="hero-score" aria-label="${score == null ? '暂无分数' : score + '分'}">
          <svg viewBox="0 0 120 120"><circle class="ring-bg" cx="60" cy="60" r="52" fill="none" stroke-width="7"/><circle class="ring-val" cx="60" cy="60" r="52" fill="none" stroke-width="7" stroke-dasharray="${C}" stroke-dashoffset="${off}"/></svg>
          <div class="hero-score-num">${score == null ? '—' : score}<small>${score == null ? '未检查' : '满分 100'}</small></div>
        </div>
      </div>
      <div class="hero-foot">
        ${latest ? `<span class="hero-badge">${grade.label}</span><span>${dedInfo}</span>${cmp}` : '<span>本寝室还没有检查记录，请等待连队干部检查</span>'}
        <a class="hero-link" href="#standards">评分依据 · 查看内务标准 →</a>
      </div>
    </section>`;
  }

  function pinsHTML(record, photoIndex, mode) {
    const out = [];
    (record.deductions || []).forEach((d, i) => {
      if (Number(d.photo) !== Number(photoIndex)) return;
      const rule = RULE_INDEX[d.itemId];
      if (!rule) return;
      const active = (state.lb && state.lb.recordId === record.id && state.lb.ded === i) ||
        (mode === 'select' && state.inspect && state.inspect.selectedDed === i);
      const cls = ['pin', d.level === 5 ? 'lv5' : '', d.x > 62 ? 'pin-left' : '', d.y < 22 ? 'pin-up' : '', active ? 'active' : ''].join(' ').trim();
      let attrs;
      if (mode === 'open') attrs = `data-action="open-lb" data-record="${esc(record.id)}" data-photo="${photoIndex}" data-ded="${i}"`;
      else if (mode === 'lb') attrs = `data-action="lb-pin" data-ded="${i}"`;
      else attrs = `data-action="select-ded" data-ded="${i}"`;
      out.push(`<button type="button" class="${cls}" style="left:${clampPct(d.x)}%;top:${clampPct(d.y)}%" ${attrs} title="${esc(rule.name)} ${levelLabel(rule, d.level)} -${d.level}">
        <span class="pin-dot">${i + 1}</span>
        <span class="pin-label">${esc(rule.name)}<em>-${d.level}</em></span>
      </button>`);
    });
    return out.join('');
  }

  function photoCardHTML(record, i, mode) {
    const p = record.photos[i];
    if (!p) return '';
    const count = (record.deductions || []).filter((d) => Number(d.photo) === i).length;
    return `<figure class="photo-card" tabindex="0" role="button" data-action="open-lb" data-record="${esc(record.id)}" data-photo="${i}">
      <div class="photo-frame">
        <img src="${esc(p.src)}" alt="${esc(p.caption || '检查照片')}" loading="lazy">
        ${pinsHTML(record, i, mode || 'open')}
      </div>
      <figcaption><span>${esc(p.caption || `照片 ${i + 1}`)}</span><span class="pc-count">${count ? count + ' 处标注' : ''}</span></figcaption>
    </figure>`;
  }

  function dedListHTML(record, withLoc) {
    const groups = groupDeductions(record.deductions);
    if (!groups.length) {
      return '<div class="empty"><strong>本次没有扣分项</strong>继续保持，细节也别放过。</div>';
    }
    return groups.map(({ cat, rows }) => {
      const sum = rows.reduce((s, r) => s + Number(r.level || 0), 0);
      return `<div class="cat-group">
        <div class="cat-head">
          <span class="cat-mark" style="background:${cat.tone}">${cat.mark}</span>
          <span class="cat-name">${cat.name}</span>
          <span class="cat-full">满分 ${cat.full}</span>
          <span class="cat-sum">-${sum} 分</span>
        </div>
        ${rows.map((row) => {
          const d = row;
          const rule = row.rule;
          return `<div class="ded-item">
            <div class="ded-top">
              <span class="ded-name">${esc(rule.name)}</span>
              <span class="chip-score ${d.level === 5 ? 'lv5' : ''}">${levelLabel(rule, d.level)} -${d.level}</span>
            </div>
            <p class="ded-desc">${esc(levelDesc(rule, d.level))}</p>
            <div class="ded-remark">
              ${d.remark ? `<span>备注：${esc(d.remark)}</span><span class="dot">·</span>` : ''}
              <span>第 ${Number(d.photo) + 1} 张照片</span>
              ${withLoc ? `<span class="dot">·</span><button type="button" class="loc-link" data-action="open-lb" data-record="${esc(record.id || 'draft')}" data-photo="${Number(d.photo)}" data-ded="${d._i}">查看标注位置</button>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>`;
    }).join('');
  }

  function sparkline(recs) {
    const scores = recs.map(scoreOf);
    if (scores.length === 1) {
      return `<div class="trend-single">
        <span class="trend-single-score">${scores[0]}<small>分</small></span>
        <span class="trend-single-label">首次检查得分<br><small>再有一次检查，这里会显示走势</small></span>
      </div>`;
    }
    const w = 520, h = 74, padX = 14, padY = 12;
    const min = Math.min.apply(null, scores) - 3;
    const max = Math.max.apply(null, scores) + 3;
    const span = (max - min) || 1;
    const pts = scores.map((s, i) => {
      const x = recs.length === 1 ? w / 2 : padX + (i * (w - 2 * padX)) / (recs.length - 1);
      const y = h - padY - ((s - min) / span) * (h - 2 * padY);
      return [x, y];
    });
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${h} L${pts[0][0].toFixed(1)} ${h} Z`;
    return `<svg class="trend-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7d8f63" stop-opacity=".35"/><stop offset="100%" stop-color="#7d8f63" stop-opacity="0"/></linearGradient></defs>
      <path d="${area}" fill="url(#trendFill)"/>
      <path d="${line}" fill="none" stroke="#55653f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      ${pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.2" fill="#fffdf8" stroke="#55653f" stroke-width="2"><title>${fmtDate(recs[i].date)} · ${scores[i]}分</title></circle>`).join('')}
    </svg>`;
  }

  function studentPageHTML() {
    const st = studentSession();
    if (!st) return '<div class="card"><div class="empty"><strong>学生账号不可用</strong>请切换账号重新登录。</div></div>';
    const room = st.room;
    const recs = recordsOfRoom(room, st.company);
    const latest = recs[0];
    const hero = studentHeroHTML(room, recs);
    if (!latest) {
      return hero + `<div class="card" style="margin-top:22px"><div class="empty"><strong>${esc(room)} 还没有检查记录</strong>${esc(companyName(st.company))}的检查结果会显示在这里；也可以先去「优秀寝室」看看其他连队的样板寝室。</div></div>`;
    }
    const asc = recs.slice(0, 6).slice().reverse();
    const dedGroups = groupDeductions(latest.deductions);
    const seenTip = new Set();
    const tips = [];
    latest.deductions.forEach((d) => {
      if (seenTip.has(d.itemId)) return;
      seenTip.add(d.itemId);
      const rule = RULE_INDEX[d.itemId];
      if (rule && TIPS[d.itemId]) tips.push({ name: rule.name, tip: TIPS[d.itemId] });
    });
    let tipsHTML;
    if (!tips.length) {
      tipsHTML = `<div class="card"><div class="section-head"><h2>保持现状</h2></div><p class="quote-text" style="font-size:13.5px;margin-top:0">本次没有扣分项。保持现在的整理节奏，顺手把床底、窗轨、水槽边缘这些细节也照顾到。</p></div>`;
    } else {
      tipsHTML = `<div class="card"><div class="section-head"><h2>先改这几项</h2><span class="hint">按本次扣分整理</span></div>
        ${tips.slice(0, 4).map((t, i) => `<div class="history-row" style="cursor:default;align-items:flex-start">
          <span class="cat-mark" style="background:#b18c4f;width:24px;height:24px;border-radius:50%;font-size:12px">${i + 1}</span>
          <div class="h-main"><div class="h-type" style="white-space:normal">${esc(t.name)}</div><div class="h-sub" style="line-height:1.65;margin-top:4px">${esc(t.tip)}</div></div>
        </div>`).join('')}
      </div>`;
    }
    const quoteCard = `<div class="card quote-card">
      <span class="eyebrow">检查记录</span>
      <div class="quote-mark">“</div>
      <p class="quote-text">${esc(latest.note || '（本次未填写检查记录）')}</p>
      <div class="quote-meta"><span class="badge badge-dark">${esc(latest.inspector)}</span><span>${fmtFullDate(latest.date)} ${esc(latest.time)}</span><span>·</span><span>${latest.deductions.length} 项扣分</span></div>
    </div>`;
    const trendCard = `<div class="card">
      <div class="section-head"><h2>得分走势</h2><span class="hint">近 ${asc.length} 次检查</span></div>
      ${sparkline(asc)}
      <div class="trend-axis"><span>${fmtDate(asc[0].date)}</span><span>${fmtDate(asc[asc.length - 1].date)}</span></div>
      <div class="history-list">
        ${recs.slice(0, 5).map((r) => {
          const s = scoreOf(r);
          return `<div class="history-row" data-action="open-record" data-id="${esc(r.id)}" role="button" tabindex="0">
            <span class="h-date">${fmtDate(r.date)} ${esc(r.time || '')}</span>
            <span class="h-main"><span class="h-type">${esc(r.type)}</span><span class="h-sub">${r.photos.length} 张照片 · ${r.deductions.length} 项扣分</span></span>
            <span class="h-score" style="${s < 80 ? 'color:var(--red)' : ''}">${s}</span>
          </div>`;
        }).join('')}
      </div>
    </div>`;
    return hero + `<div class="student-grid">
      <div class="stack">
        <div class="card">
          <div class="section-head"><h2>检查照片</h2><span class="hint">点击任意照片查看标注</span></div>
          <div class="photo-grid">${latest.photos.map((p, i) => photoCardHTML(latest, i, 'open')).join('')}</div>
        </div>
        <div class="card">
          <div class="section-head"><h2>本次扣分</h2><span class="hint">${dedGroups.length ? '合计 -' + sumDed(latest) + ' 分' : '无扣分'}</span></div>
          ${dedListHTML(latest, true)}
        </div>
      </div>
      <div class="stack">
        ${tipsHTML}
        ${quoteCard}
        ${trendCard}
      </div>
    </div>`;
  }

  /* ================= 内务标准 ================= */
  function standardsFiltered() {
    const q = state.stdQuery.trim().toLowerCase();
    const out = [];
    RULES.forEach((cat) => {
      const items = cat.items.filter((item) => {
        if (!q) return true;
        const hay = [cat.name, item.name, ...item.levels.map((l) => l.desc), ...(item.notes || [])].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      if (items.length) out.push({ cat, items });
    });
    return out;
  }

  function stdBodyHTML() {
    const cats = standardsFiltered();
    if (!cats.length) return '<div class="empty"><strong>没有找到相关条目</strong>换个关键词试试，比如“水槽”“头发”“被子”。</div>';
    return cats.map(({ cat, items }) => `<section class="std-cat">
      <div class="std-cat-head"><span class="cat-mark" style="background:${cat.tone}">${cat.mark}</span><h2>${cat.name}</h2><span class="std-cat-full">满分 ${cat.full}</span></div>
      ${items.map((item) => `<div class="std-item">
        <div class="std-item-name">${esc(item.name)}</div>
        <div class="std-levels">
          ${item.levels.map((lv) => `<div class="std-level"><span class="chip-score ${lv.score === 5 ? 'lv5' : ''}">${lv.label} -${lv.score}</span><span>${esc(lv.desc)}</span></div>`).join('')}
        </div>
        ${(item.notes || []).length ? `<ul class="std-notes">${item.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      </div>`).join('')}
    </section>`).join('');
  }

  function standardsPageHTML() {
    const itemCount = RULES.reduce((s, c) => s + c.items.length, 0);
    const cats = standardsFiltered();
    const hitCount = cats.reduce((s, c) => s + c.items.length, 0);
    const summary = RULES.map((c) => `<div><strong>${c.full}</strong><span>${c.name}</span></div>`).join('');
    const faq = FAQ.map((f, i) => `<div class="faq-item ${state.faqOpen.has(i) ? 'open' : ''}">
      <div class="faq-q" data-action="faq" data-i="${i}" role="button" tabindex="0"><span>${esc(f.q)}</span><span>+</span></div>
      <div class="faq-a">${esc(f.a)}</div>
    </div>`).join('');
    return `<div class="page-head">
      <div><span class="eyebrow">STANDARD</span><h1>内务标准</h1><p>${itemCount} 个检查项、五大模块。每项按“差 / 一般”两档扣分，同一检查项只扣一次。</p></div>
    </div>
    <div class="standard-layout">
      <div class="card">
        <div class="search-box">${ICONS.search}<input id="stdSearch" type="search" placeholder="搜索：水槽、头发、垃圾桶、被子……" value="${esc(state.stdQuery)}" autocomplete="off"></div>
        <div class="hint" id="stdCount" style="margin:0 0 12px;font-size:11.5px;color:var(--muted)">${state.stdQuery.trim() ? `找到 ${hitCount} 项` : `共 ${itemCount} 项`}</div>
        <div id="stdBody">${stdBodyHTML()}</div>
      </div>
      <div class="stack" style="display:flex;flex-direction:column;gap:22px">
        <div class="card score-rule-card">
          <span class="eyebrow">SCORE</span>
          <h2 style="font-size:20px;margin-top:6px">计分方式</h2>
          <div class="rule-summary">${summary}</div>
          <p class="score-explain">检查从 <strong>100 分</strong>起算，按五大模块逐项核对；每项在“差 / 一般”中选一档扣分，同一项只扣一次。<br>最终得分 = 100 − 各项扣分之和（最低 0 分）。</p>
          <p class="score-explain" style="color:var(--muted);margin-top:8px">依据《二团内务标准细化版》整理，具体增减分以检查现场认定为准。</p>
        </div>
        <div class="card">
          <span class="eyebrow">FAQ</span>
          <h2 style="font-size:20px;margin:6px 0 10px">标准答疑</h2>
          ${faq}
        </div>
      </div>
    </div>`;
  }

  /* ================= 干部端 · 总览 ================= */
  function recRowHTML(r) {
    const s = scoreOf(r);
    return `<div class="rec-row" data-action="open-record" data-id="${esc(r.id)}" role="button" tabindex="0">
      <span class="rec-date">${fmtDate(r.date)}</span>
      <span class="rec-room">${esc(r.room)}<small>${esc(r.type)}</small></span>
      <span class="rec-type">${esc(r.inspector)}</span>
      <span class="rec-score ${s <= 80 ? 'low' : ''}">${s}</span>
      <span class="rec-count">${r.deductions.length} 项</span>
    </div>`;
  }

  function focusRooms(list) {
    const byRoom = {};
    (list || []).slice().sort(sortDesc).forEach((r) => {
      if (!byRoom[r.room]) byRoom[r.room] = [];
      byRoom[r.room].push(r);
    });
    const out = [];
    Object.keys(byRoom).forEach((room) => {
      const list = byRoom[room];
      const latest = list[0];
      const prev = list[1];
      const s = scoreOf(latest);
      const p = prev ? scoreOf(prev) : null;
      const delta = p == null ? null : s - p;
      if (s <= 82 || (delta != null && delta <= -5)) {
        out.push({ room, latest, score: s, delta });
      }
    });
    return out.sort((a, b) => a.score - b.score);
  }

  function dashboardPageHTML() {
    const recs = adminRecords();
    const cname = companyName(state.session.company);
    const n = recs.length;
    const roomCount = new Set(recs.map((r) => r.room)).size;
    const avg = n ? Math.round((recs.reduce((s, r) => s + scoreOf(r), 0) / n) * 10) / 10 : 0;
    const focus = focusRooms(recs);
    const latestDate = recs.slice().sort(sortDesc)[0];
    const kpis = `<div class="kpi-grid">
      <div class="kpi accent"><div class="kpi-label">本连队记录</div><div class="kpi-val">${n}<small>条</small></div><div class="kpi-foot">${latestDate ? '最近 ' + fmtDate(latestDate.date) : '还没有记录'}</div></div>
      <div class="kpi"><div class="kpi-label">覆盖寝室</div><div class="kpi-val">${roomCount}<small>间</small></div><div class="kpi-foot">仅统计${esc(cname)}</div></div>
      <div class="kpi"><div class="kpi-label">平均得分</div><div class="kpi-val">${avg}<small>分</small></div><div class="kpi-foot">满分 100 · 按细则扣分</div></div>
      <div class="kpi"><div class="kpi-label">重点关注</div><div class="kpi-val">${focus.length}<small>间</small></div><div class="kpi-foot">≤ 82 分或明显下滑</div></div>
    </div>`;

    const sums = catSums(recs.flatMap((r) => r.deductions || []));
    const cats = RULES.map((c) => ({ name: c.name, full: c.full, sum: sums[c.id] || 0, color: c.tone }));
    const maxCat = Math.max.apply(null, cats.map((c) => c.sum).concat([1]));
    const bars = `<div class="card">
      <div class="section-head"><h2>各模块扣分</h2><span class="hint">全部记录合计</span></div>
      ${cats.map((c) => `<div class="bar-row">
        <span>${c.name}</span>
        <span class="bar-track"><span class="bar-fill" style="display:block;width:${Math.round((c.sum / maxCat) * 100)}%;background:linear-gradient(90deg,${c.color},${c.color}aa)"></span></span>
        <span class="bar-value"><strong>-${c.sum}</strong> 分</span>
      </div>`).join('')}
    </div>`;

    const freq = {};
    recs.forEach((r) => (r.deductions || []).forEach((d) => {
      const rule = RULE_INDEX[d.itemId];
      if (!rule) return;
      if (!freq[d.itemId]) freq[d.itemId] = { count: 0, pts: 0, rule };
      freq[d.itemId].count += 1;
      freq[d.itemId].pts += Number(d.level || 0);
    }));
    const top = Object.keys(freq).map((k) => freq[k]).sort((a, b) => b.count - a.count || b.pts - a.pts).slice(0, 6);
    const topHTML = top.length ? top.map((t, i) => `<div class="rank-row">
      <span class="rank-num">${i + 1}</span>
      <span class="rank-main"><span class="rank-name">${esc(t.rule.name)}</span><span class="rank-sub">${esc(t.rule.categoryName)} · 累计扣 ${t.pts} 分</span></span>
      <span class="rank-count">${t.count} 次</span>
    </div>`).join('') : '<div class="empty">还没有扣分数据</div>';
    const topCard = `<div class="card">
      <div class="section-head"><h2>高频扣分项</h2><span class="hint">出现次数排序</span></div>
      ${topHTML}
    </div>`;

    const recent = recs.slice().sort(sortDesc).slice(0, 6);
    const recentCard = `<div class="card">
      <div class="section-head"><h2>最近检查</h2><a class="hero-link" style="color:var(--olive-soft);border-color:var(--line);font-size:12px" href="#records">查看全部 →</a></div>
      ${recent.length ? recent.map(recRowHTML).join('') : '<div class="empty">还没有检查记录，去「新建检查」开始吧。</div>'}
    </div>`;

    const focusCard = `<div class="card">
      <div class="section-head"><h2>需要重点关注</h2><span class="hint">按得分从低到高</span></div>
      ${focus.length ? focus.map((f) => {
        const deltaText = f.delta == null ? '' : ` · 较上次 ${f.delta > 0 ? '+' : ''}${f.delta} 分`;
        return `<div class="focus-row">
          <div class="focus-room"><strong>${esc(f.room)}</strong><small>${fmtDate(f.latest.date)} ${esc(f.latest.type)} · ${f.latest.deductions.length} 项扣分${deltaText}</small></div>
          <span class="focus-score ${f.score <= 82 ? 'low' : ''}">${f.score}</span>
          <button type="button" class="icon-btn" data-action="inspect-room" data-room="${esc(f.room)}" title="去检查">＋</button>
        </div>`;
      }).join('') : '<div class="empty"><strong>暂时没有重点寝室</strong>各寝室得分都在 82 分以上，保持关注。</div>'}
    </div>`;

    return `<div class="page-head">
      <div><span class="eyebrow">OVERVIEW</span><h1>检查总览</h1><p>把${esc(cname)}的每次检查连起来看：整体水平、高发问题、需要再去看一眼的寝室。</p></div>
      <div class="page-head-actions">
        <span class="scope-pill">${esc(cname)} · 仅本连队</span>
        <a class="btn btn-ghost" href="#records">查看全部记录</a>
        <a class="btn btn-primary" href="#inspect">＋ 新建检查</a>
      </div>
    </div>
    ${kpis}
    <div class="dash-grid">${bars}${topCard}</div>
    <div class="dash-grid-wide">${recentCard}${focusCard}</div>`;
  }

  /* ================= 干部端 · 记录 ================= */
  function filterRecords() {
    const f = state.filters;
    return adminRecords().filter((r) => {
      if (f.room && r.room !== f.room) return false;
      if (f.type && r.type !== f.type) return false;
      const q = f.q.trim().toLowerCase();
      if (q) {
        const hay = [r.room, r.type, r.inspector, r.note, r.date].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(sortDesc);
  }

  function recordsListHTML() {
    const list = filterRecords();
    if (!list.length) return '<div class="empty"><strong>没有符合条件的记录</strong>换个关键词，或者清空筛选条件。</div>';
    return list.map(recRowHTML).join('');
  }

  function recordsPageHTML() {
    const recs = adminRecords();
    const cname = companyName(state.session.company);
    const total = recs.length;
    const hit = filterRecords().length;
    const rooms = Array.from(new Set(recs.map((r) => r.room))).sort();
    const types = Array.from(new Set(recs.map((r) => r.type)));
    return `<div class="page-head">
      <div><span class="eyebrow">RECORDS</span><h1>检查记录</h1><p>${esc(cname)}的检查都留在这里，点开可回看照片、扣分项与检查记录。</p></div>
      <div class="page-head-actions"><span class="scope-pill">${esc(cname)} · 仅本连队</span><a class="btn btn-primary" href="#inspect">＋ 新建检查</a></div>
    </div>
    <div class="card">
      <div class="section-head"><h2>本连队检查</h2><span class="hint" id="recordsCount">共 ${hit} 条${hit !== total ? ` / 总计 ${total} 条` : ''}</span></div>
      <div class="filter-bar">
        <input id="recordsSearch" type="search" placeholder="搜索寝室、检查人、备注" value="${esc(state.filters.q)}" autocomplete="off">
        <select id="recordRoomFilter" aria-label="按寝室筛选">
          <option value="">全部寝室</option>
          ${rooms.map((r) => `<option value="${esc(r)}" ${state.filters.room === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
        </select>
        <select id="recordTypeFilter" aria-label="按类型筛选">
          <option value="">全部类型</option>
          ${types.map((t) => `<option value="${esc(t)}" ${state.filters.type === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
        </select>
      </div>
      <div id="recordsList">${recordsListHTML()}</div>
    </div>`;
  }

  function renderRecordsBody() {
    const list = $('#recordsList');
    if (!list) return;
    list.innerHTML = recordsListHTML();
    const count = $('#recordsCount');
    if (count) {
      const hit = filterRecords().length;
      const total = adminRecords().length;
      count.textContent = `共 ${hit} 条${hit !== total ? ` / 总计 ${total} 条` : ''}`;
    }
  }

  /* ================= 干部端 · 新建检查 ================= */
  function ownExampleRecord() {
    const cid = state.session && state.session.company;
    const own = companyRecords(cid).filter((r) => (r.photos || []).length && (r.deductions || []).length);
    return own.slice().sort(sortDesc)[0] || null;
  }

  function newDraft(room) {
    const now = new Date();
    const iso = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
    const cid = state.session ? state.session.company : '';
    return {
      date: iso,
      time: '上午',
      room: room || '',
      type: '团部抽查',
      inspector: storeGet(PREF_INSPECTOR) || `${companyName(cid)}参训干部`,
      note: '',
      photos: [],
      deductions: [],
      activePhoto: 0,
      selectedDed: -1,
      armItem: null,
      ruleTab: 'ground'
    };
  }

  function ensureDraft() {
    if (!state.inspect) {
      const rooms = companyRooms(state.session ? state.session.company : '');
      state.inspect = newDraft(rooms[0] || '');
    }
    return state.inspect;
  }

  function roomOptions(selected) {
    const rooms = companyRooms(state.session ? state.session.company : '');
    if (selected && rooms.indexOf(selected) === -1) rooms.push(selected);
    if (!rooms.length) return '<option value="">请先在「学生账号」中添加寝室</option>';
    return rooms.map((r) => `<option value="${esc(r)}" ${r === selected ? 'selected' : ''}>${esc(r)}</option>`).join('');
  }

  function inspectPageHTML() {
    const cid = state.session ? state.session.company : '';
    const cname = companyName(cid);
    const ownedRooms = companyRooms(cid);
    if (!ownedRooms.length) {
      return `<div class="page-head">
        <div><span class="eyebrow">NEW INSPECTION</span><h1>新建检查</h1><p>${esc(cname)}的检查只会记录在本连队的寝室上。</p></div>
      </div>
      <div class="card"><div class="empty"><strong>还没有可检查的寝室</strong>先到「学生账号」为学生绑定寝室，再回来新建检查。
        <div style="margin-top:14px"><a class="btn btn-primary btn-sm" href="#students">去学生账号</a></div>
      </div></div>`;
    }
    const d = ensureDraft();
    if (!d.room || ownedRooms.indexOf(d.room) === -1) d.room = ownedRooms[0];
    const example = ownExampleRecord();
    const total = d.deductions.reduce((s, x) => s + Number(x.level || 0), 0);
    const score = Math.max(0, 100 - total);
    const active = d.photos[d.activePhoto];
    const armRule = d.armItem ? RULE_INDEX[d.armItem.itemId] : null;
    const activeCat = RULES.find((c) => c.id === d.ruleTab) || RULES[0];

    let armBar;
    if (d.armItem && armRule) {
      const lv = armRule.levels.find((l) => l.score === d.armItem.score) || armRule.levels[0];
      armBar = `<div class="arm-bar">
        <span>已选：<strong>${esc(armRule.name)} · ${lv.label} -${d.armItem.score}</strong></span>
        <span>· 点击照片中问题位置放置标注</span>
        <button type="button" class="arm-cancel" data-action="cancel-arm">取消</button>
      </div>`;
    } else if (d.photos.length) {
      armBar = '<div class="arm-bar idle">在右侧「内务标准」里点一条问题，再点击照片上的位置即可标注</div>';
    } else {
      armBar = '<div class="arm-bar idle">先添加一张现场照片</div>';
    }

    const stage = active
      ? `<div class="stage-frame">
          <img src="${esc(active.src)}" alt="${esc(active.caption || '现场照片')}" data-action="place-pin" draggable="false">
          ${pinsHTML({ photos: d.photos, deductions: d.deductions }, d.activePhoto, 'select')}
        </div>
        <div class="stage-caption">${esc(active.caption || '照片 ' + (d.activePhoto + 1))} · 第 ${d.activePhoto + 1} / ${d.photos.length} 张${d.armItem ? ' · 点击画面标注问题位置' : ' · 点击画面上的编号标记定位扣分项'}</div>`
      : `<div class="stage-empty"><strong>还没有现场照片</strong>上传检查照片，或从示例照片中选择，然后开始标注问题。</div>`;

    const thumbs = d.photos.length ? `<div class="photo-thumbs" style="margin-top:14px">
      ${d.photos.map((p, i) => {
        const cnt = d.deductions.filter((ded) => Number(ded.photo) === i).length;
        return `<button type="button" class="thumb ${i === d.activePhoto ? 'active' : ''}" data-action="select-photo" data-i="${i}" title="${esc(p.caption || '照片 ' + (i + 1))}">
          <img src="${esc(p.src)}" alt="" loading="lazy">
          ${cnt ? `<span class="thumb-badge" title="这张照片有 ${cnt} 处标注">${cnt}</span>` : ''}
          <span class="thumb-remove" data-action="remove-photo" data-i="${i}" title="移除这张照片">×</span>
        </button>`;
      }).join('')}
      <button type="button" class="thumb-add" data-action="upload-photo" title="上传照片">＋</button>
    </div>` : '';

    const deds = d.deductions.length
      ? d.deductions.map((ded, i) => {
          const rule = RULE_INDEX[ded.itemId];
          if (!rule) return '';
          return `<div class="ded-item">
            <div class="ded-top">
              <span class="cat-mark" style="background:${rule.categoryTone}">${rule.categoryMark}</span>
              <span class="ded-name">${esc(rule.name)}</span>
              <span class="chip-score ${ded.level === 5 ? 'lv5' : ''}">${levelLabel(rule, ded.level)} -${ded.level}</span>
              <span style="margin-left:auto;display:flex;gap:6px">
                <button type="button" class="icon-btn" data-action="focus-ded" data-i="${i}" title="定位到照片">◎</button>
                <button type="button" class="icon-btn" data-action="remove-ded" data-i="${i}" title="删除这条">×</button>
              </span>
            </div>
            <p class="ded-desc">${esc(levelDesc(rule, ded.level))}</p>
            <div class="ded-remark">
              <span class="dot">·</span><span>第 ${Number(ded.photo) + 1} 张照片</span>
              <input class="remark-input" data-remark="${i}" placeholder="补充说明（可选）" value="${esc(ded.remark || '')}">
            </div>
          </div>`;
        }).join('')
      : '<div class="empty"><strong>还没有扣分项</strong>在右侧选择问题后点击照片标注。若本次未发现问题，也可以直接保存满分记录。</div>';

    return `<div class="page-head">
      <div><span class="eyebrow">NEW INSPECTION</span><h1>新建检查</h1><p>${esc(cname)}的检查。先选照片，再点选问题与档次，最后点击照片中的问题位置。分数按细则自动计算。</p></div>
      <div class="page-head-actions"><span class="scope-pill">${esc(cname)} · 仅本连队</span><button type="button" class="btn btn-danger btn-sm" data-action="clear-inspect">清空</button></div>
    </div>
    <div class="inspect-grid">
      <div class="card ins-meta">
        <div class="section-head"><h2>检查信息</h2><button type="button" class="btn btn-ghost btn-sm" data-action="load-example" ${example ? '' : 'disabled title="本连队暂无示例记录"'}>载入示例记录</button></div>
        <div class="form-grid">
          <div class="field"><label>检查日期</label><input type="date" data-field="date" value="${esc(d.date)}"></div>
          <div class="field"><label>时段</label><select data-field="time">${TIMES.map((t) => `<option ${t === d.time ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
          <div class="field"><label>寝室</label><select data-field="room">${roomOptions(d.room)}</select></div>
          <div class="field"><label>检查类型</label><select data-field="type">${TYPES.map((t) => `<option ${t === d.type ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
          <div class="field field-full"><label>检查人</label><input type="text" data-field="inspector" value="${esc(d.inspector)}" placeholder="如：团部检查一组" autocomplete="off"></div>
          <div class="field field-full"><label>检查记录（可选）</label><textarea data-draft="note" placeholder="记录整体情况、表扬亮点或整改要求…">${esc(d.note)}</textarea></div>
        </div>
      </div>

      <div class="card ins-photo">
        <div class="section-head"><h2>现场照片</h2><span class="hint">点击照片放置标注</span></div>
        <div class="photo-toolbar">
          <button type="button" class="btn btn-soft btn-sm" data-action="upload-photo">上传照片</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="sample-photos">从示例照片选择</button>
          <span class="hint" style="margin-left:auto">${d.photos.length} 张</span>
        </div>
        ${armBar}
        <div class="stage-wrap">${stage}</div>
        ${thumbs}
      </div>

      <div class="card ins-picker">
        <div class="picker-head"><span class="eyebrow">RULES</span><h2>内务标准</h2><p>点选一项问题与档次，再点击照片中对应位置</p></div>
        <div class="picker-body">
          <div class="rule-tabs">
            ${RULES.map((cat) => `<button type="button" class="rule-tab ${cat.id === activeCat.id ? 'active' : ''}" data-action="rule-tab" data-cat="${cat.id}"><span class="tab-mark" style="background:${cat.tone}">${cat.mark}</span>${cat.name}</button>`).join('')}
          </div>
          ${activeCat.items.map((item) => `<div class="rule-item">
            <div class="rule-item-name">${esc(item.name)}</div>
            ${item.levels.map((lv) => {
              const on = d.armItem && d.armItem.itemId === item.id && d.armItem.score === lv.score;
              return `<button type="button" class="level-option ${on ? 'active' : ''}" data-action="pick-level" data-item="${item.id}" data-score="${lv.score}"><span class="chip-score ${lv.score === 5 ? 'lv5' : ''}">-${lv.score}</span><span class="lv-text"><span class="lv-key">${lv.label}</span>${esc(lv.desc)}</span></button>`;
            }).join('')}
          </div>`).join('')}
        </div>
        <div class="picker-foot">${d.armItem && armRule ? `已选：${esc(armRule.name)} ${levelLabel(armRule, d.armItem.score)} -${d.armItem.score} · 点击照片放置` : `已标 ${d.deductions.length} 处 · 当前照片 ${d.photos.length ? d.activePhoto + 1 : 0}/${d.photos.length}`}</div>
      </div>

      <div class="card ins-deds">
        <div class="section-head"><h2>已标问题</h2><span class="hint">${d.deductions.length ? `共 ${d.deductions.length} 处 · 合计 -${total} 分` : '还没有标注'}</span></div>
        ${deds}
      </div>
    </div>
    <div class="inspect-actions">
      <span class="action-note">当前得分 <strong class="serif" style="font-size:21px;color:${score < 80 ? 'var(--red)' : 'var(--ink)'}">${score}</strong> 分 · 保存后计入检查记录</span>
      <button type="button" class="btn btn-ghost" data-action="clear-inspect">清空</button>
      <button type="button" class="btn btn-primary" data-action="save-record">保存检查记录</button>
    </div>`;
  }

  /* ================= 干部端 · 学生账号 ================= */
  function studentsListHTML() {
    const cid = state.session ? state.session.company : '';
    const q = state.studentsQuery.trim().toLowerCase();
    const list = companyStudents(cid).filter((s) => {
      if (!q) return true;
      return [s.name, s.room, s.username].join(' ').toLowerCase().indexOf(q) !== -1;
    }).sort((a, b) => String(a.room).localeCompare(String(b.room)) || String(a.name).localeCompare(String(b.name)));
    if (!list.length) {
      return `<div class="empty"><strong>${q ? '没有匹配的学生账号' : '还没有学生账号'}</strong>${q ? '换个关键词试试。' : '点击右上角「新增学生」，为学生绑定寝室并创建登录账号。'}</div>`;
    }
    return list.map((s) => `<div class="student-row">
      <span class="stu-avatar" aria-hidden="true">${esc((s.name || '?').slice(0, 1))}</span>
      <span class="stu-main"><span class="stu-name">${esc(s.name)} <span class="badge ${s.active === false ? 'badge-red' : 'badge-sage'}">${s.active === false ? '已停用' : '启用中'}</span></span><span class="stu-sub">${esc(companyName(s.company))} · ${esc(roomName(s.room))}</span></span>
      <span class="stu-account"><small>登录账号</small><strong>${esc(s.username)}</strong></span>
      <span class="stu-actions">
        <button type="button" class="mini-btn" data-action="edit-student" data-id="${esc(s.id)}">编辑</button>
        <button type="button" class="mini-btn" data-action="toggle-student" data-id="${esc(s.id)}">${s.active === false ? '启用' : '停用'}</button>
        <button type="button" class="mini-btn" data-action="reset-stu-pw" data-id="${esc(s.id)}">重置密码</button>
        <button type="button" class="mini-btn danger" data-action="delete-student" data-id="${esc(s.id)}">删除</button>
      </span>
    </div>`).join('');
  }

  function studentsPageHTML() {
    const cid = state.session ? state.session.company : '';
    const cname = companyName(cid);
    const all = companyStudents(cid);
    const active = all.filter((s) => s.active !== false).length;
    return `<div class="page-head">
      <div><span class="eyebrow">STUDENTS</span><h1>学生账号</h1><p>${esc(cname)}的学生账号。每位学生绑定一个寝室，登录后只能查看自己的寝室；其他连队的学生账号在这里不可见。</p></div>
      <div class="page-head-actions"><button type="button" class="btn btn-primary" data-action="new-student">＋ 新增学生</button></div>
    </div>
    <div class="card">
      <div class="section-head"><h2>本连队学生</h2><span class="hint" id="studentsCount">${all.length} 个账号 · ${active} 个启用中</span></div>
      <div class="filter-bar">
        <input id="studentSearch" type="search" placeholder="搜索姓名、寝室、登录账号" value="${esc(state.studentsQuery)}" autocomplete="off">
      </div>
      <div id="studentsList">${studentsListHTML()}</div>
    </div>`;
  }

  function renderStudentsBody() {
    const list = $('#studentsList');
    if (!list) return;
    list.innerHTML = studentsListHTML();
    const count = $('#studentsCount');
    if (count && state.session) {
      const all = companyStudents(state.session.company);
      const active = all.filter((s) => s.active !== false).length;
      count.textContent = `${all.length} 个账号 · ${active} 个启用中`;
    }
  }

  function saveStudentFromForm() {
    if (!state.session || state.session.type !== 'admin' || !state.modal || state.modal.type !== 'student-form') return;
    const modal = state.modal;
    const name = ($('#stuName') && $('#stuName').value || '').trim();
    const room = ($('#stuRoom') && $('#stuRoom').value || '').trim();
    const username = ($('#stuUsername') && $('#stuUsername').value || '').trim();
    const password = ($('#stuPassword') && $('#stuPassword').value || '').trim();
    const cid = state.session.company;
    const editing = modal.id ? students.find((s) => s.id === modal.id) : null;
    if (!name) { toast('请填写学生姓名'); return; }
    if (!room) { toast('请填写绑定寝室'); return; }
    if (!/^[A-Za-z0-9_]{2,24}$/.test(username)) { toast('登录账号需为 2–24 位字母、数字或下划线'); return; }
    if (students.some((s) => s.username.toLowerCase() === username.toLowerCase() && (!editing || s.id !== editing.id))) {
      toast('该登录账号已存在，请换一个'); return;
    }
    const owner = roomOwner(room, editing ? editing.id : null);
    if (owner && owner !== cid) { toast(`寝室 ${room} 已属于 ${companyName(owner)}`); return; }
    if (modal.id) {
      if (!editing) return;
      editing.name = name;
      editing.room = room;
      editing.username = username;
      if (password) editing.passHash = hashPw(password);
    } else {
      students.push({
        id: 'stu-' + Date.now(),
        name,
        room,
        company: cid,
        username,
        passHash: hashPw(password || DEMO_PASS),
        active: true
      });
    }
    saveData();
    state.modal = null;
    render();
    renderOverlay();
    toast(modal.id ? '学生账号已更新' : '学生账号已创建');
  }

  /* ================= 全师公开 · 优秀寝室 ================= */
  function excellentLatestByRoom() {
    const byRoom = {};
    records.slice().sort(sortDesc).forEach((r) => {
      if (!byRoom[r.room]) byRoom[r.room] = r;
    });
    return Object.keys(byRoom).map((k) => byRoom[k]).filter((r) => scoreOf(r) >= 90);
  }

  function excellentFiltered() {
    const f = state.excellent;
    const q = f.q.trim().toLowerCase();
    return excellentLatestByRoom().filter((r) => {
      const c = companyById(r.company);
      if (f.regiment && (!c || String(c.regiment) !== String(f.regiment))) return false;
      if (f.company && r.company !== f.company) return false;
      if (q) {
        const hay = [r.room, r.company, companyName(r.company), r.type, r.note || ''].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).sort((a, b) => scoreOf(b) - scoreOf(a) || sortDesc(a, b));
  }

  function excellentCardHTML(r) {
    const s = scoreOf(r);
    const first = (r.photos || [])[0];
    return `<article class="excellent-card" data-action="open-record" data-id="${esc(r.id)}" data-readonly="1" role="button" tabindex="0" aria-label="${esc(r.room)} 优秀寝室">
      <div class="ex-photo">${first ? `<img src="${esc(first.src)}" alt="${esc(first.caption || r.room)}" loading="lazy">` : ''}<span class="ex-score">${s}<small>分</small></span></div>
      <div class="ex-body">
        <div class="ex-company">${esc(companyName(r.company))} · ${fmtDate(r.date)} ${esc(r.time)}</div>
        <h3>${esc(r.room)}</h3>
        <p class="ex-meta">${esc(r.type)} · ${r.photos.length} 张照片${r.deductions.length ? ` · ${r.deductions.length} 项扣分` : ' · 满分'}</p>
        <p class="ex-note">${esc(r.note || '检查未填写文字记录')}</p>
        <span class="ex-link">查看检查标注 →</span>
      </div>
    </article>`;
  }

  function excellentListHTML() {
    const list = excellentFiltered();
    if (!list.length) return '<div class="empty"><strong>暂无符合条件的优秀寝室</strong>优秀寝室按每次检查的最新得分统计，90 分及以上进入榜单。</div>';
    return list.map(excellentCardHTML).join('');
  }

  function renderExcellentBody() {
    const list = $('#excellentList');
    if (list) list.innerHTML = excellentListHTML();
    const count = $('#excellentCount');
    if (count) count.textContent = `共 ${excellentFiltered().length} 间优秀寝室`;
  }

  function excellentPageHTML() {
    const f = state.excellent;
    const comps = COMPANIES.filter((c) => !f.regiment || String(c.regiment) === String(f.regiment));
    if (f.company && !comps.some((c) => c.id === f.company)) f.company = '';
    const list = excellentFiltered();
    return `<div class="page-head">
      <div><span class="eyebrow">EXCELLENT DORMS</span><h1 class="gold-foil">优秀寝室</h1><p>全师公开的样板寝室，按每个寝室最新一次检查得分统计（90 分及以上）。可以跨连队、跨团搜索查看，内容只读。</p></div>
      <div class="page-head-actions"><span class="scope-pill">全师 · 只读查看</span></div>
    </div>
    <div class="card">
      <div class="section-head"><h2 class="gold-foil">优秀寝室榜</h2><span class="hint" id="excellentCount">共 ${list.length} 间优秀寝室</span></div>
      <div class="filter-bar">
        <input id="excellentSearch" type="search" placeholder="搜索寝室、连队、检查记录" value="${esc(f.q)}" autocomplete="off">
        <select id="excellentRegiment" aria-label="按团筛选">
          <option value="">全部团</option>
          ${[1, 2, 3, 4].map((r) => `<option value="${r}" ${String(f.regiment) === String(r) ? 'selected' : ''}>${CN_NUM[r]}团</option>`).join('')}
        </select>
        <select id="excellentCompany" aria-label="按连队筛选">
          <option value="">全部连队</option>
          ${comps.map((c) => `<option value="${esc(c.id)}" ${f.company === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
      </div>
      <div id="excellentList" class="excellent-grid">${excellentListHTML()}</div>
    </div>`;
  }

  /* ================= 弹层：检查记录 / 示例照片 / 灯箱 ================= */
  function renderOverlay() {
    const root = $('#modalRoot');
    if (!root) return;
    let html = '';
    if (state.lb) html = lightboxHTML();
    else if (state.modal) html = modalHTML();
    root.innerHTML = html;
    root.hidden = !html;
  }

  function lightboxHTML() {
    const lb = state.lb;
    if (!lb) return '';
    const record = records.find((r) => r.id === lb.recordId);
    if (!record || !record.photos.length) return '';
    const n = record.photos.length;
    const photoIndex = Math.max(0, Math.min(n - 1, Number(lb.photo) || 0));
    const photo = record.photos[photoIndex];
    const deds = record.deductions || [];
    const photoDedCount = deds.filter((d) => Number(d.photo) === photoIndex).length;
    const ded = (lb.ded != null && deds[lb.ded]) ? deds[lb.ded] : null;
    const rule = ded ? RULE_INDEX[ded.itemId] : null;
    const items = deds.length ? deds.map((d, i) => {
      const r = RULE_INDEX[d.itemId];
      if (!r) return '';
      return `<button type="button" class="lb-item ${lb.ded === i ? 'active' : ''}" data-action="lb-item" data-ded="${i}">
        <span class="lb-num">${i + 1}</span>
        <span class="lb-item-main">
          <span class="lb-item-name">${esc(r.name)}<span class="chip-score ${d.level === 5 ? 'lv5' : ''}">${levelLabel(r, d.level)} -${d.level}</span></span>
          <span class="lb-item-desc">${esc(levelDesc(r, d.level))}<span class="lb-photo-idx"> · 第 ${Number(d.photo) + 1} 张</span></span>
        </span>
      </button>`;
    }).join('') : '';
    let detail;
    if (ded && rule) {
      detail = `<div class="lb-detail">
        <strong>${esc(rule.name)} · ${levelLabel(rule, ded.level)} -${ded.level}</strong><br>
        ${esc(levelDesc(rule, ded.level))}<br>
        ${ded.remark ? `检查备注：${esc(ded.remark)}<br>` : ''}
        <span style="color:#e7d3a7">整改建议</span>：${esc(TIPS[ded.itemId] || '按标准逐项整理，下次检查前再核对一遍。')}
      </div>`;
    } else {
      detail = `<div class="lb-empty">${deds.length ? '点击照片上的编号标记，或右侧条目，查看扣分说明与整改建议。' : '本次检查没有扣分项。'}</div>`;
    }
    const noteBlock = record.note ? `<div class="lb-detail"><strong>检查记录</strong><br>${esc(record.note)}</div>` : '';
    const navBtns = n > 1 ? `<button type="button" class="lb-nav lb-prev" data-action="lb-photo" data-dir="-1" aria-label="上一张">‹</button><button type="button" class="lb-nav lb-next" data-action="lb-photo" data-dir="1" aria-label="下一张">›</button>` : '';
    return `<div class="lightbox" role="dialog" aria-modal="true" aria-label="${esc(record.room)} 检查标注">
      <div class="lb-top">
        <div class="lb-title"><strong>${esc(record.room)}</strong>${fmtFullDate(record.date)} ${esc(record.time)} · ${esc(record.type)} · ${scoreOf(record)} 分</div>
        <button type="button" class="lb-close" data-action="close">关闭</button>
      </div>
      <div class="lb-body">
        <div class="lb-stage">
          <div class="lb-frame">
            <img src="${esc(photo.src)}" alt="${esc(photo.caption || '检查照片')}">
            ${pinsHTML(record, photoIndex, 'lb')}
          </div>
          ${navBtns}
        </div>
        <div class="lb-panel">
          <span class="eyebrow">PHOTO ${photoIndex + 1} / ${n}</span>
          <h3>${esc(record.room)} 检查标注</h3>
          <div class="lb-count">${esc(photo.caption || '照片')} · 本张 ${photoDedCount} 处 / 全部 ${deds.length} 处扣分</div>
          <div class="lb-list">${items}</div>
          ${detail}
          ${noteBlock}
        </div>
      </div>
    </div>`;
  }

  function modalHTML() {
    const m = state.modal;
    if (!m) return '';
    if (m.type === 'record') {
      const record = records.find((r) => r.id === m.id);
      if (!record) return '';
      const score = scoreOf(record);
      return `<div class="modal-backdrop" data-action="backdrop">
        <div class="modal record-modal" role="dialog" aria-modal="true" aria-label="${esc(record.room)} 检查记录">
          <button type="button" class="modal-close" data-action="close" aria-label="关闭">×</button>
          <div class="modal-head">
            <span class="eyebrow">RECORD</span>
            <h2>${esc(record.room)} <span class="badge ${gradeOf(score).cls}">${score} 分 · ${gradeOf(score).label}</span></h2>
            <div class="m-sub">${esc(companyName(record.company))} · ${fmtFullDate(record.date)} ${esc(record.time)} · ${esc(record.type)} · ${esc(record.inspector)}${m.readOnly ? ' · 只读查看' : ''}</div>
          </div>
          <div class="modal-body">
            ${record.note ? `<div class="card card-tight" style="box-shadow:none;background:#fbf6ea"><p class="quote-text" style="font-size:13.5px;margin:0">${esc(record.note)}</p></div>` : ''}
            <div class="section-head" style="margin-top:18px"><h2>现场照片</h2><span class="hint">点击照片查看标注</span></div>
            <div class="photo-grid">${record.photos.map((p, i) => photoCardHTML(record, i, 'open')).join('')}</div>
            <div class="section-head" style="margin-top:18px"><h2>扣分明细</h2><span class="hint">共 ${record.deductions.length} 项 · 合计 -${sumDed(record)} 分</span></div>
            ${dedListHTML(record, true)}
            <div class="inspect-actions">
              ${(state.role === 'admin' && !m.readOnly && record.company === state.session.company) ? `<button type="button" class="btn btn-danger btn-sm" data-action="delete-record" data-id="${esc(record.id)}">删除记录</button>` : ''}
              <button type="button" class="btn btn-primary btn-sm" data-action="close">完成</button>
            </div>
          </div>
        </div>
      </div>`;
    }
    if (m.type === 'student-form') {
      const editing = m.id ? students.find((s) => s.id === m.id) : null;
      if (m.id && !editing) return '';
      return `<div class="modal-backdrop" data-action="backdrop">
        <div class="modal modal-sm" role="dialog" aria-modal="true" aria-label="${editing ? '编辑学生账号' : '新增学生账号'}">
          <button type="button" class="modal-close" data-action="close" aria-label="关闭">×</button>
          <div class="modal-head">
            <span class="eyebrow">STUDENT ACCOUNT</span>
            <h2>${editing ? '编辑学生账号' : '新增学生账号'}</h2>
            <div class="m-sub">${esc(companyName(state.session.company))} · 学生登录后只能查看自己绑定的寝室</div>
          </div>
          <div class="modal-body">
            <form class="student-form" data-student-form="1">
              <div class="form-grid">
                <div class="field"><label>姓名</label><input id="stuName" type="text" value="${esc(editing ? editing.name : '')}" placeholder="如：王浩" autocomplete="off"></div>
                <div class="field"><label>绑定寝室</label><input id="stuRoom" type="text" list="roomSuggestions" value="${esc(editing ? editing.room : '')}" placeholder="如：Z5-223" autocomplete="off"><datalist id="roomSuggestions">${allRooms().map((r) => `<option value="${esc(r)}"></option>`).join('')}</datalist></div>
                <div class="field"><label>登录账号</label><input id="stuUsername" type="text" value="${esc(editing ? editing.username : '')}" placeholder="字母/数字，如 wanghao" autocomplete="off"></div>
                <div class="field"><label>${editing ? '新密码（留空则不修改）' : '初始密码'}</label><input id="stuPassword" type="text" value="${editing ? '' : DEMO_PASS}" placeholder="默认 123456" autocomplete="off"></div>
              </div>
              <p class="login-hint" style="margin-top:14px">一个寝室只能归属一个连队；同一连队可以有多位学生。登录账号需全师唯一。</p>
              <div class="inspect-actions" style="margin-top:18px;padding-top:14px">
                <button type="button" class="btn btn-ghost btn-sm" data-action="close">取消</button>
                <button type="submit" class="btn btn-primary btn-sm">保存学生账号</button>
              </div>
            </form>
          </div>
        </div>
      </div>`;
    }
    if (m.type === 'samples') {
      const picked = state.samplePicked || [];
      return `<div class="modal-backdrop" data-action="backdrop">
        <div class="modal modal-lg" role="dialog" aria-modal="true" aria-label="从示例照片中选择">
          <button type="button" class="modal-close" data-action="close" aria-label="关闭">×</button>
          <div class="modal-head">
            <span class="eyebrow">SAMPLES</span>
            <h2>从示例照片中选择</h2>
            <div class="m-sub">来自前期检查照片，选好后加入本次检查。已选 ${picked.length} 张</div>
          </div>
          <div class="sample-grid">
            ${SAMPLE_PHOTOS.map((p) => `<button type="button" class="sample-item ${picked.indexOf(p.src) !== -1 ? 'picked' : ''}" data-action="sample-toggle" data-src="${esc(p.src)}" title="${esc(p.room + ' · ' + p.caption)}">
              <img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy">
            </button>`).join('')}
          </div>
          <div class="inspect-actions" style="margin:0;padding:0 24px 24px;border:0">
            <button type="button" class="btn btn-ghost" data-action="close">取消</button>
            <button type="button" class="btn btn-primary" data-action="sample-confirm" ${picked.length ? '' : 'disabled'}>加入本次检查</button>
          </div>
        </div>
      </div>`;
    }
    return '';
  }

  function closeOverlay() {
    if (state.lb) state.lb = null;
    else state.modal = null;
    renderOverlay();
  }

  /* ================= 照片处理 ================= */
  function fileToDataURL(file, maxSide, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = function () {
        URL.revokeObjectURL(url);
        try {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          const scale = Math.min(1, maxSide / Math.max(w, h));
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (err) { reject(err); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image load failed')); };
      img.src = url;
    });
  }

  async function handleFiles(fileList) {
    const files = Array.prototype.slice.call(fileList || []).filter((f) => f.type.indexOf('image/') === 0);
    if (!files.length) return;
    const d = ensureDraft();
    const remain = 8 - d.photos.length;
    if (remain <= 0) { toast('一次检查最多添加 8 张照片'); return; }
    const list = files.slice(0, remain);
    let ok = 0;
    for (const f of list) {
      try {
        const data = await fileToDataURL(f, 1100, 0.72);
        d.photos.push({ src: data, caption: `检查照片 ${d.photos.length + 1}` });
        d.activePhoto = d.photos.length - 1;
        ok += 1;
      } catch (err) { /* 跳过读取失败的照片 */ }
    }
    if (!ok) { toast('照片读取失败，请换一张试试'); return; }
    render();
    toast(ok > 1 ? `已添加 ${ok} 张照片，可开始标注` : '照片已添加，可开始标注');
  }

  /* ================= 交互动作 ================= */
  function loadExample() {
    const sample = ownExampleRecord();
    if (!sample) { toast('本连队暂无示例记录，可从示例照片中选择'); return; }
    const d = ensureDraft();
    if (d.photos.length || d.deductions.length) {
      if (!confirm('载入示例会覆盖当前未保存的检查内容，确定继续吗？')) return;
    }
    const s = clone(sample);
    const ownedRooms = companyRooms(state.session.company);
    if (ownedRooms.indexOf(s.room) === -1) { toast('本连队暂无可用示例记录'); return; }
    const draft = newDraft(s.room);
    draft.date = s.date;
    draft.time = s.time;
    draft.type = s.type;
    draft.inspector = s.inspector;
    draft.note = s.note;
    draft.photos = s.photos;
    draft.deductions = s.deductions;
    draft.activePhoto = 0;
    draft.ruleTab = 'ground';
    state.inspect = draft;
    render();
    toast(`已载入 ${s.room} 示例记录，可继续修改`);
  }

  function clearDraft() {
    const d = ensureDraft();
    if (d.photos.length || d.deductions.length || d.note) {
      if (!confirm('清空当前检查内容？')) return;
    }
    const rooms = companyRooms(state.session.company);
    state.inspect = newDraft(rooms.length ? d.room : '');
    render();
    toast('已清空当前检查');
  }

  function placePin(e, img) {
    const d = state.inspect;
    if (!d || !d.armItem || !d.photos.length) return;
    const rect = img.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clampPct(((e.clientX - rect.left) / rect.width) * 100);
    const y = clampPct(((e.clientY - rect.top) / rect.height) * 100);
    d.deductions.push({
      itemId: d.armItem.itemId,
      level: d.armItem.score,
      photo: d.activePhoto,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      remark: ''
    });
    d.selectedDed = d.deductions.length - 1;
    render();
    toast('已标注，可继续点击或取消');
  }

  function saveRecord() {
    if (!state.session || state.session.type !== 'admin') { toast('请以连队干部身份登录后再保存'); return; }
    const cid = state.session.company;
    const d = ensureDraft();
    if (!d.date) { toast('请填写检查日期'); return; }
    if (!d.room) { toast('请选择寝室'); return; }
    if (companyRooms(cid).indexOf(d.room) === -1) { toast('只能检查本连队的寝室'); return; }
    if (!d.photos.length) { toast('请先添加至少一张现场照片'); return; }
    const record = {
      id: 'u' + Date.now(),
      date: d.date,
      time: d.time,
      room: d.room,
      company: cid,
      type: d.type,
      inspector: (d.inspector || '').trim() || '参训干部',
      note: (d.note || '').trim(),
      photos: d.photos.map((p) => ({ src: p.src, caption: p.caption })),
      deductions: d.deductions.map((x) => ({
        itemId: x.itemId, level: x.level, photo: x.photo, x: x.x, y: x.y, remark: (x.remark || '').trim()
      })),
      createdAt: Date.now()
    };
    records.push(record);
    saveData();
    state.inspect = null;
    state.lb = null;
    state.modal = null;
    navigate('records');
    toast(`已保存 · ${record.room} ${scoreOf(record)} 分`);
  }

  function deleteRecord(id) {
    const record = records.find((r) => r.id === id);
    if (!record) return;
    if (!state.session || state.session.type !== 'admin' || record.company !== state.session.company) {
      toast('只能删除本连队的检查记录'); return;
    }
    if (!confirm(`删除 ${record.room} ${fmtFullDate(record.date)} 的这条检查记录？`)) return;
    records = records.filter((r) => r.id !== id);
    saveData();
    state.lb = null;
    state.modal = null;
    render();
    toast('记录已删除');
  }

  function resetDemo() {
    if (!confirm('恢复示例数据会清除你在本机新增或修改的检查记录、学生账号，确定继续吗？')) return;
    records = clone(SEED_RECORDS);
    students = clone(SEED_STUDENTS);
    saveData();
    state.inspect = null;
    state.lb = null;
    state.modal = null;
    state.samplePicked = [];
    state.filters = { q: '', room: '', type: '' };
    state.studentsQuery = '';
    state.excellent = { q: '', regiment: '', company: '' };
    if (state.session && state.session.type === 'student') {
      const still = students.find((s) => s.id === state.session.studentId && s.active !== false);
      if (!still) { logout(); return; }
      state.studentRoom = still.room;
    }
    navigate(NAV_DEFAULT[state.role] || 'student');
    toast('已恢复示例数据');
  }

  /* ================= 事件 ================= */
  function onClick(e) {

    const el = e.target.closest && e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;

    if (action === 'backdrop') { if (e.target === el) closeOverlay(); return; }
    if (action === 'close') { closeOverlay(); return; }
    if (action === 'login-tab') {
      state.login.tab = el.dataset.tab === 'student' ? 'student' : 'admin';
      state.login.error = '';
      renderLogin();
      return;
    }
    if (action === 'logout') { logout(); return; }
    if (action === 'new-student') {
      if (!state.session || state.session.type !== 'admin') return;
      state.modal = { type: 'student-form', id: null };
      renderOverlay();
      return;
    }
    if (action === 'edit-student') {
      if (!state.session || state.session.type !== 'admin') return;
      const s = students.find((x) => x.id === el.dataset.id && x.company === state.session.company);
      if (!s) return;
      state.modal = { type: 'student-form', id: s.id };
      renderOverlay();
      return;
    }
    if (action === 'toggle-student') {
      if (!state.session || state.session.type !== 'admin') return;
      const s = students.find((x) => x.id === el.dataset.id && x.company === state.session.company);
      if (!s) return;
      s.active = s.active === false;
      saveData();
      render();
      toast(s.active ? `已启用 ${s.name}` : `已停用 ${s.name}`);
      return;
    }
    if (action === 'reset-stu-pw') {
      if (!state.session || state.session.type !== 'admin') return;
      const s = students.find((x) => x.id === el.dataset.id && x.company === state.session.company);
      if (!s) return;
      if (!confirm(`重置 ${s.name}（${s.username}）的密码为默认密码 ${DEMO_PASS}？`)) return;
      s.passHash = DEMO_PASS_HASH;
      saveData();
      toast('密码已重置为 ' + DEMO_PASS);
      return;
    }
    if (action === 'delete-student') {
      if (!state.session || state.session.type !== 'admin') return;
      const s = students.find((x) => x.id === el.dataset.id && x.company === state.session.company);
      if (!s) return;
      if (!confirm(`删除学生账号 ${s.name}（${s.room}）？删除后该学生无法登录。`)) return;
      students = students.filter((x) => x.id !== s.id);
      saveData();
      render();
      toast('学生账号已删除');
      return;
    }

    if (action === 'open-lb') {
      const id = el.dataset.record;
      const record = records.find((r) => r.id === id);
      if (!record || !record.photos.length) return;
      const ded = el.dataset.ded != null ? Number(el.dataset.ded) : null;
      let photo = Number(el.dataset.photo) || 0;
      if (ded != null && record.deductions[ded]) photo = Number(record.deductions[ded].photo) || 0;
      state.lb = { recordId: id, photo: photo, ded: ded };
      renderOverlay();
      return;
    }
    if (action === 'open-record') {
      const rec = records.find((r) => r.id === el.dataset.id);
      if (!rec) return;
      if (state.session && state.session.type === 'student') {
        if (rec.company !== state.session.company || rec.room !== state.studentRoom) {
          toast('只能查看自己寝室的检查记录'); return;
        }
      }
      state.lb = null;
      state.modal = { type: 'record', id: el.dataset.id, readOnly: el.dataset.readonly === '1' };
      renderOverlay();
      return;
    }
    if (action === 'delete-record') { deleteRecord(el.dataset.id); return; }
    if (action === 'inspect-room') {
      state.lb = null; state.modal = null;
      state.inspect = newDraft(el.dataset.room);
      navigate('inspect');
      return;
    }
    if (action === 'lb-item' || action === 'lb-pin') {
      if (!state.lb) return;
      const dedIndex = Number(el.dataset.ded);
      const record = records.find((r) => r.id === state.lb.recordId);
      if (!record || !record.deductions[dedIndex]) return;
      state.lb.ded = dedIndex;
      state.lb.photo = Number(record.deductions[dedIndex].photo) || 0;
      renderOverlay();
      return;
    }
    if (action === 'lb-photo') {
      if (!state.lb) return;
      const record = records.find((r) => r.id === state.lb.recordId);
      if (!record || !record.photos.length) return;
      const dir = Number(el.dataset.dir) || 1;
      state.lb.photo = (state.lb.photo + dir + record.photos.length) % record.photos.length;
      state.lb.ded = null;
      renderOverlay();
      return;
    }
    if (action === 'faq') {
      const i = Number(el.dataset.i);
      if (state.faqOpen.has(i)) state.faqOpen.delete(i); else state.faqOpen.add(i);
      render();
      return;
    }
    if (action === 'load-example') { loadExample(); return; }
    if (action === 'clear-inspect') { clearDraft(); return; }
    if (action === 'upload-photo') { const input = $('#fileInput'); if (input) input.click(); return; }
    if (action === 'sample-photos') {
      state.samplePicked = [];
      state.modal = { type: 'samples' };
      renderOverlay();
      return;
    }
    if (action === 'sample-toggle') {
      const src = el.dataset.src;
      const idx = state.samplePicked.indexOf(src);
      if (idx === -1) state.samplePicked.push(src); else state.samplePicked.splice(idx, 1);
      renderOverlay();
      return;
    }
    if (action === 'sample-confirm') {
      const d = ensureDraft();
      const picks = SAMPLE_PHOTOS.filter((p) => state.samplePicked.indexOf(p.src) !== -1);
      const room = 8 - d.photos.length;
      if (room <= 0) { toast('一次检查最多添加 8 张照片'); return; }
      const list = picks.slice(0, room);
      list.forEach((p) => d.photos.push({ src: p.src, caption: p.caption }));
      d.activePhoto = Math.max(0, d.photos.length - 1);
      state.samplePicked = [];
      state.modal = null;
      render();
      toast(`已加入 ${list.length} 张示例照片`);
      return;
    }
    if (action === 'select-photo') {
      const d = state.inspect;
      if (!d) return;
      d.activePhoto = Number(el.dataset.i) || 0;
      d.selectedDed = -1;
      render();
      return;
    }
    if (action === 'remove-photo') {
      const d = state.inspect;
      if (!d) return;
      const i = Number(el.dataset.i);
      d.photos.splice(i, 1);
      d.deductions = d.deductions
        .filter((x) => Number(x.photo) !== i)
        .map((x) => Object.assign({}, x, { photo: Number(x.photo) > i ? Number(x.photo) - 1 : Number(x.photo) }));
      d.activePhoto = Math.max(0, Math.min(d.activePhoto, d.photos.length - 1));
      d.selectedDed = -1;
      render();
      return;
    }
    if (action === 'rule-tab') {
      const d = ensureDraft();
      d.ruleTab = el.dataset.cat;
      render();
      return;
    }
    if (action === 'pick-level') {
      const d = ensureDraft();
      if (!d.photos.length) { toast('请先添加一张现场照片'); return; }
      const itemId = el.dataset.item;
      const score = Number(el.dataset.score);
      if (d.armItem && d.armItem.itemId === itemId && d.armItem.score === score) d.armItem = null;
      else d.armItem = { itemId: itemId, score: score };
      render();
      return;
    }
    if (action === 'cancel-arm') {
      const d = state.inspect;
      if (d) { d.armItem = null; render(); }
      return;
    }
    if (action === 'select-ded') {
      const d = state.inspect;
      if (!d) return;
      d.selectedDed = Number(el.dataset.ded);
      render();
      return;
    }
    if (action === 'focus-ded') {
      const d = state.inspect;
      if (!d) return;
      const i = Number(el.dataset.i);
      const ded = d.deductions[i];
      if (!ded) return;
      d.activePhoto = Number(ded.photo) || 0;
      d.selectedDed = i;
      render();
      return;
    }
    if (action === 'remove-ded') {
      const d = state.inspect;
      if (!d) return;
      const i = Number(el.dataset.i);
      d.deductions.splice(i, 1);
      d.selectedDed = -1;
      render();
      return;
    }
    if (action === 'place-pin') {
      const img = e.target.closest && e.target.closest('img[data-action="place-pin"]');
      placePin(e, img || el);
      return;
    }
    if (action === 'save-record') { saveRecord(); return; }
  }

  function onInput(e) {
    const t = e.target;
    if (t.id === 'stdSearch') {
      state.stdQuery = t.value;
      const body = $('#stdBody');
      if (body) body.innerHTML = stdBodyHTML();
      const count = $('#stdCount');
      if (count) {
        const hit = standardsFiltered().reduce((s, c) => s + c.items.length, 0);
        const total = RULES.reduce((s, c) => s + c.items.length, 0);
        count.textContent = state.stdQuery.trim() ? `找到 ${hit} 项` : `共 ${total} 项`;
      }
      return;
    }
    if (t.id === 'recordsSearch') {
      state.filters.q = t.value;
      renderRecordsBody();
      return;
    }
    if (t.id === 'studentSearch') {
      state.studentsQuery = t.value;
      renderStudentsBody();
      return;
    }
    if (t.id === 'excellentSearch') {
      state.excellent.q = t.value;
      renderExcellentBody();
      return;
    }
    const d = state.inspect;
    if (!d) return;
    if (t.dataset && t.dataset.draft) {
      d[t.dataset.draft] = t.value;
      return;
    }
    if (t.dataset && t.dataset.remark != null) {
      const i = Number(t.dataset.remark);
      if (d.deductions[i]) d.deductions[i].remark = t.value;
    }
  }

  function onChange(e) {
    const t = e.target;
    if (t.id === 'loginCompany') {
      state.login.company = t.value;
      state.login.error = '';
      const sts = activeStudents(t.value);
      if (state.login.tab === 'student') {
        state.login.studentId = sts.some((s) => s.id === state.login.studentId) ? state.login.studentId : (sts[0] ? sts[0].id : '');
      }
      renderLogin();
      return;
    }
    if (t.id === 'loginStudent') {
      state.login.studentId = t.value;
      return;
    }
    if (t.id === 'excellentRegiment') {
      state.excellent.regiment = t.value;
      state.excellent.company = '';
      render();
      return;
    }
    if (t.id === 'excellentCompany') {
      state.excellent.company = t.value;
      render();
      return;
    }
    if (t.id === 'fileInput') {
      handleFiles(t.files);
      t.value = '';
      return;
    }
    if (t.id === 'recordRoomFilter') {
      state.filters.room = t.value;
      renderRecordsBody();
      return;
    }
    if (t.id === 'recordTypeFilter') {
      state.filters.type = t.value;
      renderRecordsBody();
      return;
    }
    const d = state.inspect;
    if (d && t.dataset && t.dataset.field) {
      d[t.dataset.field] = t.value;
      if (t.dataset.field === 'inspector') storeSet(PREF_INSPECTOR, t.value);
    }
  }

  function onSubmit(e) {
    const form = e.target;
    if (form && form.dataset && form.dataset.login) {
      e.preventDefault();
      submitLogin(form.dataset.login);
      return;
    }
    if (form && form.dataset && form.dataset.studentForm) {
      e.preventDefault();
      saveStudentFromForm();
    }
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      if (state.lb || state.modal) closeOverlay();
      return;
    }
    if (state.lb && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      const record = records.find((r) => r.id === state.lb.recordId);
      if (!record || !record.photos.length) return;
      const dir = e.key === 'ArrowLeft' ? -1 : 1;
      state.lb.photo = (state.lb.photo + dir + record.photos.length) % record.photos.length;
      state.lb.ded = null;
      renderOverlay();
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('figure.photo-card, .rec-row, .history-row, .faq-q, .excellent-card')) {
      e.preventDefault();
      e.target.click();
    }
  }

  /* ================= 启动 ================= */
  function init() {
    loadData();
    applySession(readSession());
    if (state.session) {
      let route = routeFromHash();
      if (!route || !routeAllowed(state.role, route)) route = NAV_DEFAULT[state.role];
      state.route = route;
      replaceHash(route);
    } else {
      state.route = '';
    }

    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    document.addEventListener('keydown', onKey);
    document.addEventListener('submit', onSubmit);
    window.addEventListener('hashchange', function () {
      if (!state.session) return;
      const next = routeFromHash() || NAV_DEFAULT[state.role];
      let r = next;
      if (!routeAllowed(state.role, r)) r = NAV_DEFAULT[state.role];
      state.route = r;
      if (r !== next) replaceHash(r);
      state.lb = null;
      state.modal = null;
      window.scrollTo(0, 0);
      render();
    });
    const resetBtn = $('#resetBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetDemo);

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
